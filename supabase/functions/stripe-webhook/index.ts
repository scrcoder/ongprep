import "jsr:@supabase/functions-js/edge-runtime.d.ts";

function toHex(bytes: Uint8Array) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function equalHex(left: string, right: string) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}

async function verifyStripeSignature(payload: string, signatureHeader: string, secret: string) {
  const parts = signatureHeader.split(",");
  const timestamp = parts.find((part) => part.startsWith("t="))?.slice(2);
  const signatures = parts.filter((part) => part.startsWith("v1=")).map((part) => part.slice(3));
  if (!timestamp || !/^\d+$/.test(timestamp) || !signatures.length) return false;
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signedPayload = `${timestamp}.${payload}`;
  const digest = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(signedPayload)));
  const expected = toHex(digest);
  return signatures.some((signature) => equalHex(signature, expected));
}

Deno.serve(async (request: Request) => {
  if (request.method !== "POST") {
    return new Response("Method not allowed.", { status: 405 });
  }

  const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!webhookSecret || !stripeSecretKey || !supabaseUrl || !serviceRoleKey) {
    console.error("Stripe webhook is missing one or more required environment settings.");
    return new Response("Webhook is not configured.", { status: 503 });
  }
  const supabaseBaseUrl = supabaseUrl.replace(/\/+$/, "");

  const signature = request.headers.get("stripe-signature");
  const payload = await request.text();
  if (!signature || !(await verifyStripeSignature(payload, signature, webhookSecret))) {
    return new Response("Invalid Stripe signature.", { status: 400 });
  }

  try {
    const event = JSON.parse(payload);
    if (!["checkout.session.completed", "checkout.session.async_payment_succeeded"].includes(event.type)) {
      return Response.json({ received: true });
    }

    const session = event.data?.object;
    if (!session || session.mode !== "payment" || session.payment_status !== "paid") {
      return Response.json({ received: true });
    }

    const userId = session.metadata?.user_id;
    const courseSlug = session.metadata?.course_slug;
    const priceId = session.metadata?.stripe_price_id;
    if (
      typeof userId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(userId) ||
      session.client_reference_id !== userId ||
      typeof courseSlug !== "string" ||
      !/^[a-z0-9-]{3,80}$/.test(courseSlug) ||
      typeof priceId !== "string" ||
      typeof session.id !== "string" ||
      !Number.isInteger(event.created) ||
      event.created <= 0
    ) {
      console.error("Paid Stripe session is missing valid account or course metadata.");
      return new Response("Session metadata is invalid.", { status: 400 });
    }

    const lineItemsUrl = new URL(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(session.id)}/line_items`);
    lineItemsUrl.searchParams.set("limit", "2");
    const lineItemsResponse = await fetch(lineItemsUrl, {
      headers: { Authorization: `Bearer ${stripeSecretKey}` }
    });
    if (!lineItemsResponse.ok) {
      console.error("Could not verify Stripe line items:", await lineItemsResponse.text());
      return new Response("Could not verify the paid course.", { status: 502 });
    }
    const lineItems = await lineItemsResponse.json();
    if (
      lineItems.data?.length !== 1 ||
      lineItems.data[0].quantity !== 1 ||
      typeof lineItems.data[0].amount_total !== "number" ||
      lineItems.data[0].amount_total <= 0 ||
      lineItems.data[0].price?.id !== priceId
    ) {
      console.error("Paid Stripe session line items do not match its course metadata.");
      return new Response("Paid course details do not match.", { status: 400 });
    }

    const courseUrl = new URL(`${supabaseBaseUrl}/rest/v1/courses`);
    courseUrl.searchParams.set("select", "slug");
    courseUrl.searchParams.set("slug", `eq.${courseSlug}`);
    const courseResponse = await fetch(courseUrl, {
      headers: { apikey: serviceRoleKey, Authorization: `Bearer ${serviceRoleKey}` }
    });
    if (!courseResponse.ok) {
      console.error("Could not verify course price:", await courseResponse.text());
      return new Response("Could not verify the course.", { status: 502 });
    }
    const courses = await courseResponse.json();
    if (!courses[0]) {
      console.error("Paid Stripe session references an unknown course.");
      return new Response("Course was not found.", { status: 400 });
    }

    const enrollmentResponse = await fetch(
      `${supabaseBaseUrl}/rest/v1/course_enrollments?on_conflict=user_id,course_slug`,
      {
        method: "POST",
        headers: {
          apikey: serviceRoleKey,
          Authorization: `Bearer ${serviceRoleKey}`,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates,return=minimal"
        },
        body: JSON.stringify({
          user_id: userId,
          course_slug: courseSlug,
          stripe_checkout_session_id: session.id,
          purchased_at: new Date(event.created * 1000).toISOString()
        })
      }
    );
    if (!enrollmentResponse.ok) {
      console.error("Could not save paid course enrollment:", await enrollmentResponse.text());
      return new Response("Could not record the course purchase.", { status: 502 });
    }
    return Response.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook processing failed:", error);
    return new Response("Webhook processing failed.", { status: 500 });
  }
});

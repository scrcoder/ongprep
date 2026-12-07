import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json"
};

function jsonResponse(body: Record<string, unknown>, status: number, origin: string) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Access-Control-Allow-Origin": origin }
  });
}

Deno.serve(async (request: Request) => {
  const siteUrl = Deno.env.get("ONGPREP_SITE_URL");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY");

  if (!siteUrl || !supabaseUrl || !anonKey || !serviceRoleKey || !stripeSecretKey) {
    console.error("Checkout function is missing one or more required environment settings.");
    return new Response(JSON.stringify({ error: "Secure checkout is not configured yet." }), {
      status: 503,
      headers: { ...corsHeaders, "Access-Control-Allow-Origin": siteUrl || "null" }
    });
  }
  const supabaseBaseUrl = supabaseUrl.replace(/\/+$/, "");

  let allowedOrigin: string;
  try {
    const parsedSiteUrl = new URL(siteUrl);
    if (parsedSiteUrl.protocol !== "https:" && parsedSiteUrl.hostname !== "localhost") {
      throw new Error("ONGPREP_SITE_URL must use HTTPS outside local development.");
    }
    allowedOrigin = parsedSiteUrl.origin;
  } catch (error) {
    console.error("ONGPREP_SITE_URL is invalid:", error);
    return new Response(JSON.stringify({ error: "Secure checkout is not configured yet." }), {
      status: 503,
      headers: corsHeaders
    });
  }

  if (request.method === "OPTIONS") {
    return new Response("ok", {
      headers: { ...corsHeaders, "Access-Control-Allow-Origin": allowedOrigin }
    });
  }
  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405, allowedOrigin);
  }
  if (request.headers.get("origin") !== allowedOrigin) {
    return jsonResponse({ error: "Request origin is not allowed." }, 403, allowedOrigin);
  }

  const authorization = request.headers.get("authorization") || "";
  const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);
  if (!tokenMatch) {
    return jsonResponse({ error: "Sign in before starting checkout." }, 401, allowedOrigin);
  }

  try {
    const userResponse = await fetch(`${supabaseBaseUrl}/auth/v1/user`, {
      headers: { apikey: anonKey, Authorization: `Bearer ${tokenMatch[1]}` }
    });
    if (!userResponse.ok) {
      return jsonResponse({ error: "Your session is invalid or expired. Sign in again." }, 401, allowedOrigin);
    }
    const user = await userResponse.json();
    if (typeof user.id !== "string") {
      return jsonResponse({ error: "Your account could not be verified." }, 401, allowedOrigin);
    }

    let body: { courseSlug?: unknown };
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ error: "Checkout request must contain valid JSON." }, 400, allowedOrigin);
    }
    if (typeof body.courseSlug !== "string" || !/^[a-z0-9-]{3,80}$/.test(body.courseSlug)) {
      return jsonResponse({ error: "Choose a valid course." }, 400, allowedOrigin);
    }

    const courseUrl = new URL(`${supabaseBaseUrl}/rest/v1/courses`);
    courseUrl.searchParams.set("select", "slug,stripe_price_id,is_active");
    courseUrl.searchParams.set("slug", `eq.${body.courseSlug}`);
    const courseResponse = await fetch(courseUrl, {
      headers: { apikey: serviceRoleKey, Authorization: `Bearer ${serviceRoleKey}` }
    });
    if (!courseResponse.ok) {
      console.error("Course lookup failed:", await courseResponse.text());
      return jsonResponse({ error: "The course could not be loaded. Please try again later." }, 502, allowedOrigin);
    }
    const courses = await courseResponse.json();
    const course = courses[0];
    if (!course || !course.is_active || !course.stripe_price_id) {
      return jsonResponse({ error: "This course is not available for purchase yet." }, 409, allowedOrigin);
    }

    const enrollmentUrl = new URL(`${supabaseBaseUrl}/rest/v1/course_enrollments`);
    enrollmentUrl.searchParams.set("select", "id");
    enrollmentUrl.searchParams.set("user_id", `eq.${user.id}`);
    enrollmentUrl.searchParams.set("course_slug", `eq.${course.slug}`);
    enrollmentUrl.searchParams.set("limit", "1");
    const enrollmentResponse = await fetch(enrollmentUrl, {
      headers: { apikey: serviceRoleKey, Authorization: `Bearer ${serviceRoleKey}` }
    });
    if (!enrollmentResponse.ok) {
      console.error("Enrollment lookup failed:", await enrollmentResponse.text());
      return jsonResponse({ error: "Your course library could not be checked. Please try again later." }, 502, allowedOrigin);
    }
    if ((await enrollmentResponse.json()).length) {
      return jsonResponse({ error: "This course is already in your library." }, 409, allowedOrigin);
    }

    if (typeof course.stripe_price_id !== "string" || !/^price_[A-Za-z0-9]+$/.test(course.stripe_price_id)) {
      return jsonResponse({ error: "This course does not have a valid Stripe Price configured." }, 409, allowedOrigin);
    }
    const priceResponse = await fetch(
      `https://api.stripe.com/v1/prices/${encodeURIComponent(course.stripe_price_id)}`,
      { headers: { Authorization: `Bearer ${stripeSecretKey}` } }
    );
    const price = await priceResponse.json();
    if (!priceResponse.ok) {
      console.error("Stripe Price lookup failed:", price.error?.message || priceResponse.status);
      return jsonResponse({ error: "The course price could not be verified. Please try again later." }, 502, allowedOrigin);
    }
    if (!price.active || price.type !== "one_time" || typeof price.unit_amount !== "number" || price.unit_amount <= 0) {
      return jsonResponse({ error: "This course needs an active, fixed one-time Stripe Price before it can be sold." }, 409, allowedOrigin);
    }

    const form = new URLSearchParams();
    form.set("mode", "payment");
    form.set("client_reference_id", user.id);
    form.set("line_items[0][price]", course.stripe_price_id);
    form.set("line_items[0][quantity]", "1");
    form.set("success_url", `${siteUrl.replace(/\/$/, "")}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`);
    form.set("cancel_url", `${siteUrl.replace(/\/$/, "")}/?checkout=cancelled`);
    form.set("metadata[user_id]", user.id);
    form.set("metadata[course_slug]", course.slug);
    form.set("metadata[stripe_price_id]", course.stripe_price_id);
    form.set("payment_intent_data[metadata][user_id]", user.id);
    form.set("payment_intent_data[metadata][course_slug]", course.slug);
    if (typeof user.email === "string") form.set("customer_email", user.email);

    const stripeResponse = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripeSecretKey}`,
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: form
    });
    const checkoutSession = await stripeResponse.json();
    if (!stripeResponse.ok || typeof checkoutSession.url !== "string") {
      console.error("Stripe Checkout session creation failed:", checkoutSession.error?.message || stripeResponse.status);
      return jsonResponse({ error: "Stripe could not start checkout. Please try again later." }, 502, allowedOrigin);
    }

    return jsonResponse({ url: checkoutSession.url }, 200, allowedOrigin);
  } catch (error) {
    console.error("Checkout request failed:", error);
    return jsonResponse({ error: "Checkout could not be started. Please try again later." }, 500, allowedOrigin);
  }
});

# ONGPrep

ONGPrep is an independent certification-preparation platform prototype for API, AMPP/NACE, and NCCER learners. The static site is designed for GitHub Pages; Supabase Auth and Stripe Checkout scaffolding is included but requires your project configuration before it can be used.

## Preview locally

Serve this directory over HTTP (for example, with VS Code Live Server). Opening `index.html` directly also allows the demo preview, but Supabase authentication and checkout require a deployed HTTPS origin.

## Current preview

- Searchable catalog with 21 API, AMPP/NACE, and NCCER preparation tracks
- 105 original illustrative questions (five per track) with explanations, randomized answer order, and 10-question practice sessions
- Spaced-review flashcards, topic guides, and a flexible seven-day study plan
- Supabase email/password sign-up, sign-in, password reset, and learner enrollment lookup (once configured)
- Stripe one-time Checkout and signed-webhook enrollment fulfillment scaffolding
- Responsive learner dashboard and GitHub Pages workflow

Question examples and study aids are original educational previews, not official exam questions or complete courses. The listed tracks, descriptions, and question coverage must be verified against current organization requirements and your developed curriculum before sale. Certification names are used for identification only; ONGPrep is not affiliated with or endorsed by API, AMPP, NCCER, or NACE.

## Configure Supabase Auth

1. Create a Supabase project and enable email/password sign-in.
2. Set `supabase-config.js`'s `supabaseUrl` and `supabaseAnonKey` to the project's URL and public anon/publishable key. These browser values are public; **never** put the service-role key or Stripe secret in this file.
3. Set the Supabase Auth Site URL to `https://ongprep.com` and add the deployed domain and local development URL to the redirect allow list.
4. Run `supabase/migrations/20261207000000_create_courses_and_enrollments.sql` in the Supabase SQL Editor. Row-level security lets learners read only their own enrollments; course and enrollment writes are reserved for the trusted Edge Functions.

Until both public settings are supplied, the site deliberately displays a local preview sign-in that does not create an account or collect a password.

## Configure one-time Stripe Checkout

Stripe is the recommended processor for one-time course purchases. Each course needs a Stripe **one-time** Price; recurring Prices are not accepted by the Checkout function.

1. Create a Stripe account and configure one-time Prices in test mode.
2. In `public.courses`, set each course's `stripe_price_id` to its Stripe Price ID and `is_active` to `true` only after its course and price are ready. The seeded courses are inactive.
3. Install and authenticate the Supabase CLI, link the project, and deploy both functions:

   ```text
   supabase login
   supabase link --project-ref YOUR_PROJECT_REF
   supabase functions deploy create-checkout-session
   supabase functions deploy stripe-webhook
   ```

4. Add these secrets through the Supabase dashboard or CLI—never commit or share the values:

   ```text
   supabase secrets set STRIPE_SECRET_KEY=sk_test_... STRIPE_WEBHOOK_SECRET=whsec_... ONGPREP_SITE_URL=https://ongprep.com
   ```

5. In Stripe, register `https://YOUR_PROJECT_REF.supabase.co/functions/v1/stripe-webhook` and subscribe to `checkout.session.completed` and `checkout.session.async_payment_succeeded`. Use the endpoint signing secret for `STRIPE_WEBHOOK_SECRET`.
6. Test sign-up, checkout, webhook delivery, and enrollment in Stripe test mode before enabling live prices or keys.

The browser can only request checkout for a signed-in user and an active course. The checkout function validates the bearer session directly with Supabase Auth (so CORS preflight can remain public), selects the server-configured one-time Price ID, and rejects inactive or zero-value Prices. The webhook verifies Stripe's signature and paid line item before writing an enrollment. Never expose the Supabase service-role key, Stripe secret key, or webhook secret in browser code.

## Configure the custom domain

GitHub Pages is configured to deploy from GitHub Actions by `.github/workflows/pages.yml`. In the hosting repository's **Settings → Pages**, set the custom domain to `ongprep.com` after DNS is ready. At your DNS provider, GitHub Pages currently requires apex A records `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`; add `www` as a CNAME to `scrcoder.github.io`. Remove conflicting records only after checking that they are not serving another site or email service. Enable HTTPS in Pages after DNS verification.

## Not ready for production sale

This repository contains setup scaffolding, not a fully launched learning business. Supabase project credentials, Edge Function secrets/deployment, Stripe products/prices, domain DNS, complete curricula, accessibility/privacy/legal review, and live payment testing are still required. Course progress is not persisted yet. Do not advertise complete courses, guaranteed exam outcomes, or official affiliation.

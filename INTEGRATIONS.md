# Integrations

Copy `.env.example` to `.env.local` and fill in the project values when the
Supabase and Stripe projects are ready. Vite exposes only variables prefixed
with `VITE_` to browser code, so never put a Supabase secret/service-role key
or Stripe secret key in a `VITE_` variable.

- `src/lib/supabase.js` provides the browser Supabase client through
  `getSupabase()`.
- `src/lib/stripe.js` loads Stripe.js through `getStripe()` for payment UI
  rendered in the browser.
- `server/stripe.js` provides the Stripe server SDK through `getStripeServer()`.

The app does not yet create checkout sessions or define plans and prices.
Those operations need a server endpoint (for example, a Vercel Function or a
Supabase Edge Function) and Stripe price IDs. Keep secret-key operations in
that server layer.

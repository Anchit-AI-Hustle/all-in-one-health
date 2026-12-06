# Times Health+ account setup

The public concept remains accessible without signing in. `/times-health/account` supports Indian mobile numbers and four-digit PINs. Both sign-up and sign-in require verified SMS OTP. There is no fake account fallback.

## Production prerequisites

Configure a dedicated or explicitly approved Supabase Auth project with phone sign-up enabled, mandatory SMS phone confirmation, an SMS provider approved for Indian delivery, and production OTP abuse prevention/rate limits. Do not reuse another product's user database without authorization. Set the following server-only Vercel variables: `TH_AUTH_SUPABASE_URL`, `TH_AUTH_SUPABASE_PUBLIC_KEY` (publishable/anon key, not a service role key), and `TH_AUTH_PIN_PEPPER` (random secret with at least 32 characters; retain securely and do not rotate without a migration/recovery strategy). No values belong in source control. SMS delivery can incur fees; confirm the available plan before enabling it.

The API derives a provider password from the mobile number and PIN using a server-only HMAC secret. It verifies an SMS OTP before checking the PIN and issuing short-lived HttpOnly cookies. There is no PIN-only authentication and no browser storage of PINs. A verified phone is not proof of medical identity. Do not connect personal health records until server-side ownership authorization, RLS, session lifecycle, recovery, abuse limits and security/privacy reviews have been completed.

## Acceptance

Without backend configuration, the account UI remains visible but submissions are disabled and the API fails closed. CI exercises navigation and the unavailable state. Before production activation, verify real SMS delivery, sign-up and sign-in, incorrect PIN and OTP, expired/reused OTP, duplicate sign-up, rate limits, session expiry and revocation, origin checks, and cookie security against the actual provider. PIN reset/recovery and native account integration are not yet implemented. Never use test OTPs in production.

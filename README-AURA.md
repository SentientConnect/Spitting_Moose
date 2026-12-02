# Spitting Moose Ranch — AURA owner demo

Source: supplied project.zip (105 files) reconciled with spitting-moose-ranch-aura-complete.zip (109 files). SOURCE-RECONCILIATION.json accounts for every source path. All 19 original public assets retain their exact bytes. Generated TypeScript caches are excluded.

AURA uses the supplied guided intake with the requested greeting, individual questions, contact consent, qualified lead persistence, the exact confirmation email, and optional management notifications. Duplicate leads are deduplicated daily; database delivery claims and stable Resend idempotency keys prevent duplicate confirmations. The original general AI concierge is retained and displayed only when configured.

Required server configuration: ranch-specific Supabase URL/public key, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, RESEND_FROM_EMAIL. Existing settings are retained. Set RANCH_STAFF_EMAIL only to an approved recipient. Credentials are never committed.

Apply the two supplied migrations followed by 20261202172910_aura_lead_delivery.sql to project pciprbcbaekgkzqisfea. The Supabase project must be active. Admin access requires an authenticated profile with staff/admin role. Inquiries include contact details, needs, consent timestamp and confirmation status. Delivery attempts and provider IDs are recorded in communications_log.

Proposed offerings and example prices remain labeled pending ranch confirmation. The Pondside Teepee Retreat accepts interest only, with no reservation or payment. Repeat waitlist registrations update preferences and reuse the confirmation delivery key.

Validation: pnpm install --frozen-lockfile; pnpm exec tsc --noEmit; node --experimental-strip-types --test tests/aura-intake.test.mjs tests/aura-route.test.cjs tests/aura-delivery.test.cjs; pnpm build. Live database persistence, mailbox delivery and staff dashboard access require production verification and are not established by unit tests.

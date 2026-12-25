# Lampyr Architecture (decisions approved 2026-12-24)

## High-level structure
- Next.js App Router for routes, layouts, server components and server actions/API handlers.
- Feature-oriented modules under `src/features/`.
- Prisma as the only database access layer.
- PostgreSQL as the only relational database.
- Server-side domain services for catalog, cart, checkout, payments, orders, inventory and analytics.
- Stripe test mode for payment intents/checkout; webhook endpoint verifies signatures.
- Auth.js (or an approved alternative) for owner authentication.
- Vitest for domain/unit tests; Playwright for end-to-end browser journeys.

## Suggested source layout
```text
src/
  app/
    (store)/
    (auth)/
    admin/
    api/
  components/
    ui/
    layout/
  features/
    catalog/
    cart/
    checkout/
    orders/
    tracking/
    admin/
    analytics/
  lib/
    auth/
    db/
    payments/
    validation/
    security/
  server/
    services/
    repositories/
  types/
prisma/
  schema.prisma
  seed.ts
tests/
  e2e/
  integration/
```

## Architectural rules
- Server components by default; client components only for interactive islands.
- Route handlers/actions call domain services; domain services own business rules.
- Do not trust browser-submitted prices, shipping, discounts, roles or inventory.
- Every owner route and mutation checks server-side owner authorization.
- Payment webhook processing is signature-verified and idempotent.
- Store money as integer cents (e.g. USD 129.99 => 12999), never floating-point.
- Store timestamps in UTC; format to user locale at presentation.
- Use transaction boundaries for order creation and stock reservation/adjustment.
- Do not add Redis, queues or extra infrastructure until justified and approved.

## Approved design decisions (2026-12-24)
- Latest stable Next.js App Router, strict TypeScript, npm.
- Email/password login. Changed 2026-12-24 (owner approval): customers may sign up and see their own orders; new accounts have role NONE, so the dashboard stays owner-only. Orders join an account at checkout while signed in, or by pasting the secret order link; never by email match. No email verification or password reset.
- Better Auth instead of Auth.js (confirm maintenance status before installing in Phase 2).
- Stripe-hosted Checkout, test mode only.
- Guest cart in browser storage (product IDs and quantities only); server re-reads price and stock.
- Stock reserved in the order transaction, released when the 30-minute Checkout session expires.
- Tracking: random 256-bit token, hash stored, expires 90 days after delivery. No email; customer saves the link.
- Cancellation/refund: owner only, before shipping, with confirmation; full test-mode refunds only.
- Separate payment and fulfillment status fields.
- Original demo images in `public/`; no external storage.
- Tax excluded and labelled as such at checkout.
- No product variants.

# Lampyr release checklist (Phase 9, 2026-12-24)

Lampyr is a demo. Deployed 2026-12-24 (owner approval) to https://lampyr-three.vercel.app (Vercel project `lampyr`, region sin1, Stripe test mode, same database as local). Redeploying needs approval.

## Run locally
1. Node 24. Put these names in `.env.local` (never commit it): `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `STRIPE_SECRET_KEY` (test key), `STRIPE_WEBHOOK_SECRET`; for order emails also `SMTP_USER` (Gmail address) and `SMTP_PASSWORD` (Gmail app password). Without these two no email is sent.
2. `npm install`, then `npm run dev` (http://localhost:3000).
3. A new database also needs `npx prisma migrate deploy`, `npm run seed` and `npm run create-owner` (each needs approval).

## Checks
`npm run lint`, `typecheck`, `test`, `build`, `test:e2e`, and `npm audit`. All passed on 2026-12-24 (e2e 49 passed, 11 skipped; 0 vulnerabilities).

## Acceptance criteria (docs/REQUIREMENTS.md)
| # | Criterion | Evidence |
|---|---|---|
| 1-3 | 12 products, search/filter/sort, server-side totals | catalog and checkout e2e |
| 4 | Shipping rules | unit tests |
| 5 | Stripe test payment | checkout e2e, desktop only |
| 6 | Webhook verified and idempotent | signed, tampered, repeated and wrong-amount events |
| 7 | Tracking without database IDs | tracking e2e |
| 8 | Dashboard closed to non-owners | page redirects tested; every action calls `requireOwner` (by review) |
| 9 | Owner management | admin e2e |
| 10 | Journeys on mobile and desktop | e2e; the card step runs on desktop only |
| 11 | Lint, types, tests, build | pass |
| 12 | No real payments or production deployment | non-test Stripe keys are refused |

## Before any public deployment
- [ ] Set every variable on the host; `BETTER_AUTH_URL` must be the public HTTPS address.
- [ ] Put the app behind a proxy that **overwrites** `x-forwarded-for`, and configure Better Auth's trusted proxy settings for that host. Without this, sign-in and order rate limits can be bypassed, or shared by all visitors.
- [ ] Rate limits are held in memory: use a shared store if running more than one instance.
- [x] Stripe test webhook registered for the live address; a real Stripe event marked a test order paid (2026-12-24).
- [ ] Use a separate database for tests; e2e creates and deletes accounts, products and orders.
- [ ] Take a database backup before migrating.
- [ ] Check by hand: screen reader, tablet width, Core Web Vitals (not measured).

## Accepted limits
- Email is used only for the order confirmation: no verification or password reset. One send attempt, no retry. Anyone can type someone else's address at checkout; the order rate limit only slows that down.
- Sign-up reveals whether an email is registered.
- Whoever holds an order link can add that order to their account, if nobody has yet.
- Refunds made in the Stripe dashboard are not synced. Refund from the Lampyr dashboard.
- A payment that arrives for an already-cancelled order is logged, not refunded automatically.
- Abandoned orders release stock when the next order is placed, not on a timer.
- Rate limits slow down stock hoarding but cannot stop a determined attacker.
- No automated test calls owner actions directly as a non-owner.

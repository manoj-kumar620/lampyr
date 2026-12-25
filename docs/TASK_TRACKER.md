# Lampyr Task Tracker

Update this file as implementation proceeds. Status must reflect evidence.

Allowed statuses: `PENDING`, `IN_PROGRESS`, `TESTING`, `FAILED`, `BLOCKED`, `COMPLETED`.

| ID | Phase | Task | Priority | Status | Acceptance evidence / blocker |
|---|---|---|---|---|---|
| LMP-001 | 0 | Inspect repo and approve architecture decisions | P0 | COMPLETED | Owner approved decisions 2026-12-24; see ARCHITECTURE.md |
| LMP-002 | 1 | Initialize Next.js + TypeScript project | P0 | COMPLETED | Dev server starts, production build passes (see log) |
| LMP-003 | 1 | Configure lint, typecheck, tests and CI-ready scripts | P0 | COMPLETED | lint, typecheck, test, build, e2e pass (see log) |
| LMP-004 | 2 | Approve Prisma data model and migration plan | P0 | COMPLETED | Schema approved; 0001_init applied to Neon; migrate status up to date |
| LMP-005 | 2 | Implement owner authentication and authorization | P0 | COMPLETED | Signed-out, non-owner, owner and disabled sign-up e2e tests pass |
| LMP-006 | 3 | Seed 12 fictional lamp products | P1 | COMPLETED | 12 products in Neon; all listed with detail pages in e2e |
| LMP-007 | 3 | Build responsive storefront and product details | P1 | COMPLETED | Catalog e2e passes on desktop and 360px |
| LMP-008 | 4 | Implement cart and server-side totals | P0 | COMPLETED | Price tampering and oversell tests pass |
| LMP-009 | 4 | Implement checkout and shipping rules | P0 | COMPLETED | $9 / free >= $150 / $24 unit tests and checkout journey pass |
| LMP-010 | 5 | Integrate Stripe test payment | P0 | COMPLETED | Test card journey passes in USD; order marked PAID |
| LMP-011 | 5 | Verify Stripe webhooks and idempotency | P0 | COMPLETED | Invalid signature rejected; duplicate event safe (e2e with signed test events) |
| LMP-012 | 6 | Implement order tracking | P1 | COMPLETED | Secure token tracking journey e2e passes on desktop and 360px |
| LMP-013 | 7 | Build owner dashboard and product management | P1 | COMPLETED | Owner-only product CRUD tests pass |
| LMP-014 | 7 | Build inventory and order management | P1 | COMPLETED | Stock, status transition and refund tests pass |
| LMP-015 | 7 | Build sales overview and analytics | P2 | COMPLETED | Report totals reconcile with paid orders |
| LMP-016 | 8 | Accessibility, responsive and motion review | P1 | COMPLETED | Keyboard, reduced-motion, 360px and axe checks pass |
| LMP-017 | 9 | Full QA, security review and release checklist | P0 | COMPLETED | Checks pass; review findings fixed or listed in RELEASE_CHECKLIST.md |

## Update protocol
For every task record:
- date;
- files changed;
- commands/tests executed;
- pass/fail output summary;
- unresolved issues;
- approval received (if applicable).

Never mark `COMPLETED` based on code inspection alone when executable tests are available.

## Log
### 2026-12-24 — LMP-001 to LMP-003
- Approval: owner approved the design decisions and Phase 1 (files, npm packages, Chromium).
- Files: package.json, package-lock.json, tsconfig.json, next/postcss/eslint/vitest/playwright configs, src/app/, tests/, .gitignore, docs/ARCHITECTURE.md, this file.
- Commands: npm run lint (pass), typecheck (pass), test (1/1), build (pass), test:e2e (2/2: desktop, 360px mobile), npm run dev (ready). npm install reported 0 vulnerabilities.
- Open: ESLint 9 is end-of-support; upgrade once eslint-config-next plugins accept ESLint 10. TypeScript held at 6.0 for typescript-eslint. No PostgreSQL available yet (blocks Phase 2 migrations).

### 2026-12-24 — Added Material UI
- Approval: owner asked for it.
- Files: package.json, lockfile, src/app/{layout,page}.tsx, theme.ts, globals.css, tests/e2e/home.spec.ts, CLAUDE.md, docs/ARCHITECTURE.md.

### 2026-12-24 — Removed Material UI
- Owner no longer wants it. Packages, theme.ts and related changes reverted; Tailwind only.

### 2026-12-24 — LMP-004 schema and migration SQL
- Approval: owner approved the schema and package install/validation.
- Files: prisma/schema.prisma, prisma.config.ts, prisma/migrations/0001_init/migration.sql, package.json, lockfile, .gitignore.
- Commands: npx prisma validate (valid); npx prisma migrate diff --from-empty (SQL only, no database); lint, typecheck, test, build, test:e2e (all pass).
- npm audit: 4 high findings (mysql2, effect) resolved by package.json overrides; 0 remaining.
- Not done: migration not applied, client not generated.

### 2026-12-24 — LMP-004 migration applied
- Approval: owner replied "yes, migrate".
- Files: prisma.config.ts (direct connection for migrations).
- Commands: npx prisma migrate dev (applied 0001_init to Neon neondb); migrate status (up to date); prisma generate; lint, typecheck, test, build, test:e2e.

### 2026-12-24 — LMP-005 owner authentication
- Approval: owner replied "yes, build", including temporary test accounts in Neon.
- Files: src/lib/{auth,db}/, src/app/{api/auth,login,admin}/, scripts/create-owner.ts, tests/e2e/{auth.spec,global-setup}.ts, playwright.config.ts, package.json (type module, postinstall, create-owner), tsconfig.json, eslint.config.mjs, prisma/schema.prisma (generator importFileExtension).
- Commands: lint, typecheck, test, build (pass); test:e2e 7 passed, 3 skipped (signed-in cases run on desktop only). Temporary accounts removed.
- Open: owner runs `npm run create-owner`. pg warns that sslmode=require changes meaning in pg 9; use sslmode=verify-full. No independent code review yet.

### 2026-12-24 — LMP-006 and LMP-007 catalog and storefront
- Approval: owner asked to move on to Phase 3 after the request to add 12 products.
- Files: src/features/catalog/, src/app/(store)/, public/products/, scripts/seed.ts, tests/unit/catalog.test.ts, tests/e2e/catalog.spec.ts (replaces the home smoke tests), package.json (seed).
- Commands: npm run seed (12 products; second run unchanged); lint, typecheck, test, build (pass); test:e2e 13 passed, 3 skipped. Home and listing checked by screenshot.
- Deviations: pages query the database directly, so no /api/products routes. Add-to-cart moves to LMP-008.

### 2026-12-24 — LMP-008 and LMP-009 cart and checkout
- Approval: owner asked to move on to Phase 4 (temporary test orders in Neon).
- Files: src/features/{cart,checkout}/, src/app/(store)/{cart,checkout}/, store layout, product page, playwright.config.ts, tests/unit/pricing.test.ts, tests/e2e/checkout.spec.ts.
- Commands: lint, typecheck, test, build (pass); test:e2e 21 passed, 3 skipped. Temporary products and orders removed.
- Open (LMP-010/011): unpaid orders keep their stock reserved until Stripe session expiry releases it. No rate limit on order creation. No independent code review yet.

### 2026-12-24 — LMP-010 and LMP-011 Stripe test payment
- Approval: owner asked to go ahead with Phase 5 (stripe package).
- Files: src/lib/payments/, src/features/checkout/{payment,actions}.ts, src/app/api/webhooks/stripe/, checkout and confirmation pages, playwright.config.ts, tests/e2e/checkout.spec.ts.
- Commands: lint, typecheck, test, build (pass). Full test:e2e: 17 passed, 2 failed (card journey: StripeAuthenticationError, invalid API key), 3 skipped, 4 not run.
- Open: valid test key; then full e2e. Orders whose payment session was never created keep stock until "Pay now" is pressed again.

### 2026-12-24 — Stripe key fixed
- Changes: Checkout sessions now disable adaptive pricing (Stripe was showing INR) and allow card payments only; test fills the framed card form.
- Commands: lint, typecheck, test, build (pass); test:e2e 22 passed, 4 skipped (signed-in and card cases run on desktop only). Temporary data removed.
- Open: webhook delivery from Stripe itself not tried (needs Stripe CLI and STRIPE_WEBHOOK_SECRET). No independent code review.

### 2026-12-24 — LMP-012 order tracking
- Approval: owner asked for Phase 6.
- Files: src/features/tracking/, confirmation page, tests/unit/tracking.test.ts, tests/e2e/checkout.spec.ts.
- Commands: lint, typecheck, test, build (pass); test:e2e 24 passed, 4 skipped. Temporary data removed.
- Deviations: the confirmation link doubles as the tracking link; no /api/orders/track route.
- Open (LMP-014): owner status updates must add status events and set trackingExpiresAt 90 days after delivery.

### 2026-12-24 — LMP-013 to LMP-015 owner dashboard
- Approval: owner asked for Phase 7, including Stripe test refunds and temporary test data.
- Files: src/features/admin/, src/app/admin/, confirmation page, playwright.config.ts, tests/unit/admin.test.ts, tests/e2e/{admin,auth}.spec.ts.
- Commands: lint (0 errors, 1 warning in login page), typecheck, test, build (pass); test:e2e 30 passed, 10 skipped (desktop-only cases). Temporary data removed.
- Deviations: server actions instead of /api/admin routes; product images chosen from existing artwork.
- Open: refunds made in the Stripe dashboard are not synced back. Webhook delivery from Stripe untried. No independent code review.

### 2026-12-24 — LMP-016 accessibility, responsive and motion
- Approval: owner asked to commit (16f5731) and move on to Phase 8. Added dev dependency @axe-core/playwright.
- Changes: skip links, visible focus style, page titles for cart/checkout/sign-in, per-item quantity labels, order summary markup; tests/e2e/{a11y.spec,axe}.ts; axe checks on dashboard and order pages; card test retries the Stripe submit click (it was intermittent).
- Commands: lint, typecheck, test, build, test:e2e (38 passed, 10 skipped); card journey 4 extra runs, all pass.
- Not done: no manual screen reader test. Framer Motion not added; the only motion is a CSS hover effect.

### 2026-12-24 — Storefront redesign (owner request)
- Changes: brand tokens and fonts, logo and favicon, header/footer/mobile menu, homepage sections, product cards, gallery, wishlist, about/contact/FAQ/shipping/privacy/track pages, new illustrations, compare-at price set on 4 demo lamps. See docs/DESIGN_SYSTEM.md.
- Not included: Figma file, photography, customer accounts, real reviews, newsletter or contact delivery.
- Commands: lint, typecheck, test, build, test:e2e. Card journey can be intermittent against Stripe's hosted page; the test waits for the ZIP field and retries the submit click.

### 2026-12-24 — Cart, dashboard, newsletter, contact and login redesign
- Approval: owner request. A temporary owner account was used for screenshots and removed.
- Commands: lint, typecheck, test, build, test:e2e (pass). Pages checked by screenshot.

### 2026-12-24 — Checkout, search, pagination, reviews scroller and dropdowns (owner request)
- Changes: stepped checkout with sticky order summary; shared search field and pagination (shop, admin orders); review scroller with arrows and progress; styled selects (native fallback where unsupported); two more labelled sample reviews.
- Commands: lint, typecheck, test, build, test:e2e (pass). Shop, checkout and home checked by desktop screenshot.

### 2026-12-24 — Order confirmation and dashboard order page redesign (owner request)
- Changes: status banner, horizontal delivery stepper, items with pictures, sticky summary, copy-link button; two-column dashboard order page with history timeline.
- Commands: lint, typecheck, test, build, test:e2e.

### 2026-12-24 — Customer accounts and order dashboard
- Approval: owner approved applying `0002_order_customer` and enabling sign-up.
- Commands: prisma migrate deploy, generate, lint, typecheck, test, build, test:e2e (43 passed, 11 skipped).
- Limits: no email verification or password reset; sign-up can reveal that an email is registered; account page lists the newest 50 orders.

### 2026-12-24 — Owner sign-in messages (owner request)
- Customer accounts on `/login` now get a message instead of a 404; non-owners opening `/admin` are sent to `/login`; added a customer sign-in link.
- Commands: lint, typecheck, test, build, test:e2e.

### 2026-12-24 — LMP-017 Phase 9
- Independent review: no critical, 1 high, 3 medium, 5 low.
- Fixed: order rate limit and abandoned-order release; security headers; `/update-user` disabled; session expiry race; checkout key tied to order details.
- Open: trusted proxy setup depends on the host (M1); low items listed in RELEASE_CHECKLIST.md.
- Commands: lint, typecheck, test, build, test:e2e (49 passed, 11 skipped), npm audit (0).

### 2026-12-24 — Phase 10 deployment to Vercel
- Approval: owner approved a public deployment using the current Neon database, and entered the environment variables. `BETTER_AUTH_URL` was missing and was added by Claude.
- Files: vercel.json, .vercelignore, package.json (Node 24.x).
- Live checks: pages load, security headers present, unsigned webhook rejected, test-card order paid and returned to the site (temporary data removed).
- Webhook: added by the owner, redeployed, verified with a test order that never returned to the site. Local e2e runs write to the live database.

### 2026-12-24 — Order confirmation email (owner request)
- Approval: owner asked to add it (nodemailer, Gmail).
- Sent once, when an order is first marked paid. Pending: owner adds SMTP variables, redeploy, live test.

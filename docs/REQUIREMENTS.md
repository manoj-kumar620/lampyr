# Lampyr Product Requirements

## Product summary
Lampyr is a demo online store selling lamps. Customers browse products, purchase using Stripe test mode, and follow order/delivery progress. The store owner manages the catalog, inventory, orders and sales from a protected dashboard.

## Scope decisions
| Topic | Decision |
|---|---|
| Brand/catalog | Lampyr, 12 fictional lamps |
| Currency | USD |
| Database | PostgreSQL |
| ORM | Prisma |
| Payment | Stripe test mode |
| Tracker | Order and delivery tracking |
| Dashboard | Store owner only |
| Standard shipping | $9 |
| Free standard shipping | Merchandise subtotal >= $150 |
| Express shipping | $24 |

## Customer storefront
- Home page with hero, featured products, categories and brand story.
- Product listing with search, category filtering, sorting and pagination or progressive loading.
- Product detail with images, description, price, options where applicable, availability and add-to-cart.
- Cart supports quantity changes, removal, subtotal and shipping estimate.
- Checkout collects customer/contact and delivery details, validates server-side, calculates totals server-side and creates a pending order.
- Stripe test payment; payment confirmation must be verified server-side (webhook and/or server verification).
- Confirmation page with order reference.
- Customer order lookup/tracking using a secure, unguessable reference/token; do not expose sequential database IDs.
- Order history for authenticated customers if customer accounts are included in approved architecture.

## Owner dashboard
- Protected owner authentication and authorization.
- Overview: order count, gross sales, recent orders and low-stock indicators.
- Product CRUD and publish/unpublish.
- Inventory adjustments with audit trail.
- Order list, filters and order detail.
- Controlled order status updates with valid transition rules.
- Delivery tracking reference and carrier/status updates.
- Basic sales reporting by date range.
- Owner-only server authorization; hiding UI is not authorization.

## Order lifecycle (initial proposal)
`PENDING_PAYMENT -> PAID -> PROCESSING -> SHIPPED -> OUT_FOR_DELIVERY -> DELIVERED`
Exceptional states: `PAYMENT_FAILED`, `CANCELLED`, `REFUNDED`.
Transitions must be validated server-side. Refunds/cancellations require explicit policy and owner confirmation.

## Non-functional requirements
- Responsive from 360px wide to desktop.
- Accessible keyboard and screen-reader behavior; respect prefers-reduced-motion.
- Good Core Web Vitals; optimized images and fonts.
- TypeScript strict mode.
- Server-side validation and authorization.
- No card data stored by Lampyr.
- Secure webhook signature verification and idempotency.
- Useful error, loading, empty and success states.
- Structured logs without secrets or sensitive payment data.

## Acceptance criteria
1. All 12 seeded demo products appear and have detail pages.
2. Search, category filters and sorting work.
3. Cart totals are calculated server-side at checkout.
4. Shipping rules exactly match the decisions above.
5. Stripe test payment can complete using Stripe's official test data.
6. Webhook verification updates payment/order state idempotently.
7. Customer can track an order without knowing an internal database ID.
8. Unauthenticated/non-owner users cannot access dashboard data or mutations.
9. Owner can manage products, stock, orders and delivery tracking.
10. Critical customer journeys pass Playwright tests on mobile and desktop.
11. Lint, typecheck, unit tests and production build pass.
12. No real payment credentials or production deployment are configured.

## Out of scope unless approved
- Real payment processing.
- Multiple staff roles.
- MySQL or dual-database support.
- Multi-vendor marketplace.
- International currencies/tax engines.
- Live carrier integrations; initial tracking may be owner-maintained demo status.
- Production deployment.

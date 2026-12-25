# Lampyr API Design (proposal)

Prefer typed server actions for same-app operations where appropriate; use route handlers for webhooks and externally consumed endpoints. Validate every input at the boundary.

## Customer endpoints/actions
- `GET /api/products`: published catalog, filtering, sorting and pagination.
- `GET /api/products/[slug]`: published product details.
- `POST /api/checkout`: validate cart, re-read prices/stock, calculate USD totals, create pending order and payment session.
- `POST /api/webhooks/stripe`: verify Stripe signature, enforce idempotency and update payment/order state.
- `GET /api/orders/track/[token]`: return minimum necessary tracking data for valid token.
- Optional customer-authenticated order history endpoint after auth design approval.

## Owner endpoints/actions
- `GET /api/admin/overview`
- `GET/POST /api/admin/products`
- `PATCH/DELETE /api/admin/products/[id]`
- `GET /api/admin/orders`
- `GET /api/admin/orders/[id]`
- `PATCH /api/admin/orders/[id]/status`
- `PATCH /api/admin/inventory/[productId]`
- `GET /api/admin/analytics`

## Rules
- Every admin endpoint performs server-side owner authorization.
- Validate with a schema (e.g. Zod) and return safe error messages.
- Use pagination and bounded query sizes.
- Use idempotency for checkout/payment/webhook operations.
- Never accept authoritative total/price/shipping/role values from the client.
- Never expose internal sequential IDs in public tracking URLs.

## Customer accounts
- `/account/register`, `/account/login`, `/account`, `/account/orders/[id]`; sign-up and sign-in go through `/api/auth/*`.
- `addOrderAction(link)` attaches an unclaimed order to the signed-in user. Every account query is scoped by the session's user id.

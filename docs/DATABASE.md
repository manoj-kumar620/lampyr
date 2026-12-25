# Lampyr Database Design (proposal)

Use PostgreSQL only with Prisma. This document is conceptual; the final schema and migrations require user approval.

## Core entities
- `User`: authentication identity, role (`OWNER` initially; optionally `CUSTOMER` after approval).
- `Product`: slug, name, description, priceCents, compareAtPriceCents, sku, category, image references, published flag.
- `Inventory`: productId, quantityAvailable, updatedAt; inventory changes should be auditable.
- `InventoryMovement`: productId, delta, reason, actorId, orderId, createdAt.
- `Cart` / `CartItem`: optional persistent cart; if guest cart is used, browser state is not authoritative for price/stock.
- `Order`: public reference, tracking token hash, customer details, currency `USD`, subtotalCents, shippingCents, taxCents, totalCents, payment status, fulfillment status, timestamps.
- `OrderItem`: immutable product name/SKU/price/quantity snapshots.
- `Payment`: provider, providerPaymentId, amountCents, status, idempotency key; never store PAN/CVC.
- `Shipment`: carrier label, tracking number, status, shippedAt, deliveredAt.
- `OrderStatusEvent`: status, note, actorId, createdAt.
- `WebhookEvent`: provider event ID unique, event type, processedAt; avoid storing sensitive payloads.

## Invariants
- All monetary amounts are integer cents.
- Currency is `USD` for this demo.
- Product price and stock are re-read on the server at checkout.
- Order item price/name snapshots remain unchanged if catalog data changes later.
- Public tracking uses a high-entropy token; store only a hash where feasible.
- Provider event IDs are unique for idempotency.
- Owner mutations are authorized and audited.
- Migrations are never run without explicit user approval.

- `Order.userId` (optional, migration `0002_order_customer`): the customer account that owns the order; set to NULL if the user is deleted.

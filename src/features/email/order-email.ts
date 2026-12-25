import { formatPrice } from "../catalog/params.ts";

type Order = {
  reference: string;
  fullName: string;
  email: string;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  items: { productName: string; quantity: number; unitPriceCents: number }[];
};

// Reserved domains can never receive mail; tests use them.
export const deliverable = (email: string) => !/(\.(test|example|invalid|localhost)|@example\.(com|net|org))$/i.test(email);

const escape = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function orderEmail(order: Order, link: string) {
  const lines = order.items.map((i) => [`${i.quantity} × ${i.productName}`, formatPrice(i.quantity * i.unitPriceCents)]);
  const amounts = [
    ["Subtotal", formatPrice(order.subtotalCents)],
    ["Shipping", order.shippingCents ? formatPrice(order.shippingCents) : "Free"],
    ["Total", formatPrice(order.totalCents)],
  ];
  const note = "Lampyr is a demo store: no real money was taken and nothing will be shipped.";
  const rows = [...lines, ...amounts]
    .map(([name, value]) => `<tr><td style="padding:6px 0">${escape(name)}</td><td style="padding:6px 0;text-align:right">${value}</td></tr>`)
    .join("");

  return {
    subject: `Your Lampyr order ${order.reference}`,
    text: [`Hi ${order.fullName},`, "", `Thank you. We received your payment for order ${order.reference}.`, "", ...[...lines, ...amounts].map(([n, v]) => `${n}: ${v}`), "", `Track your order: ${link}`, "", note].join("\n"),
    html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#24232b">
<div style="background:#17152b;color:#fff;padding:20px 24px;border-radius:16px 16px 0 0;font-size:20px;font-weight:bold;letter-spacing:3px">LAMPYR</div>
<div style="border:1px solid #e8e1ff;border-top:0;padding:24px;border-radius:0 0 16px 16px">
<p>Hi ${escape(order.fullName)},</p>
<p>Thank you. We received your payment for order <strong>${escape(order.reference)}</strong>.</p>
<table style="width:100%;border-collapse:collapse">${rows}</table>
<p style="margin:24px 0"><a href="${escape(link)}" style="background:#5537d9;color:#fff;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:bold">Track your order</a></p>
<p style="font-size:12px;color:#57534e">${note}</p>
</div></div>`,
  };
}

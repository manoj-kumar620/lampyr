export const steps = [
  { status: "PAID", label: "Paid" },
  { status: "PROCESSING", label: "Processing" },
  { status: "SHIPPED", label: "Shipped" },
  { status: "OUT_FOR_DELIVERY", label: "Out for delivery" },
  { status: "DELIVERED", label: "Delivered" },
] as const;

// Index of the step the order has reached, or -1 when there is nothing to track.
export function currentStep(paymentStatus: string, fulfillmentStatus: string) {
  if (paymentStatus !== "PAID" || fulfillmentStatus === "CANCELLED") return -1;
  return Math.max(0, steps.findIndex((s) => s.status === fulfillmentStatus));
}

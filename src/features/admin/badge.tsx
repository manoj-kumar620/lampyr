const tones: Record<string, string> = {
  PAID: "bg-mint", DELIVERED: "bg-mint", PENDING: "bg-[#ffe9b8]", UNFULFILLED: "bg-[#ffe9b8]",
  PROCESSING: "bg-lavender", SHIPPED: "bg-lavender", OUT_FOR_DELIVERY: "bg-lavender",
  FAILED: "bg-coral", REFUNDED: "bg-coral", CANCELLED: "bg-coral",
};

export function Badge({ value, label }: { value: string; label?: string }) {
  return <span className={`inline-block rounded-full px-3 py-0.5 text-xs font-bold whitespace-nowrap text-midnight ${tones[value] ?? "bg-stone-200"}`}>{label ?? value.replaceAll("_", " ")}</span>;
}

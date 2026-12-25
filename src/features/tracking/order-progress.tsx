import { currentStep, steps } from "./progress";

type Props = {
  paymentStatus: string;
  fulfillmentStatus: string;
  events: { status: string; createdAt: Date }[];
  shipment: { carrier: string; trackingNumber: string } | null;
};

const date = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

export function OrderProgress({ paymentStatus, fulfillmentStatus, events, shipment }: Props) {
  const current = currentStep(paymentStatus, fulfillmentStatus);
  if (current < 0) return null;

  return (
    <section className="card flex flex-col gap-5 p-5 md:p-7">
      <h2 className="text-xl font-extrabold text-midnight">Delivery progress</h2>
      <ol className="flex flex-col gap-4 md:flex-row md:gap-2">
        {steps.map((step, i) => {
          const reached = i <= current;
          const event = events.find((e) => e.status === step.status);
          return (
            <li key={step.status} aria-current={i === current ? "step" : undefined} className="flex flex-1 items-center gap-3 md:flex-col md:items-start">
              <span aria-hidden="true" className="flex items-center gap-2 md:w-full">
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold ${reached ? "bg-violet-deep text-white" : "bg-lavender text-midnight"} ${i === current ? "ring-4 ring-lavender" : ""}`}>{reached ? "✓" : i + 1}</span>
                {i < steps.length - 1 && <span className={`hidden h-1 flex-1 rounded-full md:block ${i < current ? "bg-violet-deep" : "bg-lavender"}`} />}
              </span>
              <span className={`text-sm ${reached ? "font-bold text-midnight" : "text-stone-600"}`}>
                {step.label}
                <span className="sr-only">{reached ? " (done)" : " (not yet)"}</span>
                {reached && event && <span className="block font-normal text-stone-600">{date.format(event.createdAt)}</span>}
              </span>
            </li>
          );
        })}
      </ol>
      {shipment && (
        <p className="rounded-2xl bg-lavender p-4 text-midnight">
          {shipment.carrier} tracking number: <strong className="break-all">{shipment.trackingNumber}</strong>
        </p>
      )}
    </section>
  );
}

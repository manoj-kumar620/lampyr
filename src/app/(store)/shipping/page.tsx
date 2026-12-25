import type { Metadata } from "next";
import { InfoPage } from "@/features/site/info-page";

export const metadata: Metadata = { title: "Shipping and returns | Lampyr" };

export default function Shipping() {
  return (
    <InfoPage eyebrow="Delivery" title="Shipping and returns">
      <h2 className="text-xl font-bold">Shipping</h2>
      <p>Standard shipping is $9, and free when your lamps total $150 or more. Express shipping is $24.</p>
      <h2 className="text-xl font-bold">Cancellations and refunds</h2>
      <p>The store can cancel and fully refund an order before it ships. This demo has no returns after shipping, and no real goods are sent.</p>
    </InfoPage>
  );
}

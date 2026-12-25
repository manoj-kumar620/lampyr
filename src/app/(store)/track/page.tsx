import type { Metadata } from "next";
import { TrackForm } from "@/features/site/forms";
import { InfoPage } from "@/features/site/info-page";

export const metadata: Metadata = { title: "Track an order | Lampyr" };

export default function Track() {
  return (
    <InfoPage eyebrow="Delivery" title="Track your order">
      <p>Paste the link you saved from your order confirmation page.</p>
      <TrackForm />
    </InfoPage>
  );
}

import type { Metadata } from "next";
import { InfoPage } from "@/features/site/info-page";

export const metadata: Metadata = { title: "Privacy | Lampyr" };

export default function Privacy() {
  return (
    <InfoPage eyebrow="Policy" title="Privacy">
      <p>This is a demo, so please use made-up details.</p>
      <p>When you place an order, the name, email, phone and address you enter are stored with it. After payment, a confirmation is emailed to that address through Gmail. Your email is passed to Stripe in test mode to show the payment page. Card details go to Stripe only and are never stored by Lampyr.</p>
      <p>If you create an account, we store your name, email and a hashed password, and keep a sign-in cookie with a record of your session, including your IP address and browser.</p>
      <p>Your cart and wishlist stay in your browser. The newsletter and contact forms store nothing.</p>
    </InfoPage>
  );
}

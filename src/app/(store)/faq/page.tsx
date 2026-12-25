import type { Metadata } from "next";
import { InfoPage } from "@/features/site/info-page";

export const metadata: Metadata = { title: "FAQ | Lampyr" };

const questions = [
  ["Is this a real shop?", "No. Lampyr is a demonstration. Payments run in Stripe test mode and nothing ships."],
  ["What does shipping cost?", "Standard is $9 and free when your lamps total $150 or more. Express is $24."],
  ["Do I need an account?", "No. You can check out as a guest and save the link on your confirmation page. With an account, your orders are listed in one place."],
  ["How do I track an order?", "Open your confirmation link, or paste it into the Track an order page."],
  ["Is tax included?", "No tax is calculated in this demo."],
];

export default function Faq() {
  return (
    <InfoPage eyebrow="Good to know" title="Questions and answers">
      {questions.map(([question, answer]) => (
        <details key={question} className="card p-5"><summary className="cursor-pointer font-display font-bold">{question}</summary><p className="mt-2">{answer}</p></details>
      ))}
    </InfoPage>
  );
}

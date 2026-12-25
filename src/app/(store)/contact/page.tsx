import type { Metadata } from "next";
import Link from "next/link";
import { DemoForm } from "@/features/site/forms";

export const metadata: Metadata = { title: "Contact | Lampyr" };

const help = [
  ["Track an order", "Paste the link from your confirmation page.", "/track"],
  ["Shipping and returns", "Costs, delivery options and refunds.", "/shipping"],
  ["Questions and answers", "The quickest answers to common questions.", "/faq"],
];

export default function Contact() {
  return (
    <div className="flex flex-col gap-8">
      <header className="relative overflow-hidden rounded-[2rem] bg-midnight px-6 py-12 text-white md:px-12">
        <div aria-hidden="true" className="float absolute -top-24 -right-10 h-72 w-72 rounded-full bg-violet/50 blur-3xl" />
        <p className="relative text-xs font-bold tracking-[0.18em] text-mint uppercase">Say hello</p>
        <h1 className="relative text-4xl font-extrabold md:text-6xl">Contact us</h1>
        <p className="relative mt-2 max-w-md text-white/80">A question about a lamp or an order? Start here.</p>
      </header>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <ul className="flex flex-col gap-4">
          {help.map(([title, text, href]) => (
            <li key={href}>
              <Link href={href} className="card group flex items-center justify-between gap-4 p-6 hover:shadow-lift motion-safe:transition-all motion-safe:hover:-translate-y-0.5">
                <span><span className="block font-display font-bold text-midnight">{title}</span><span className="text-sm text-stone-600">{text}</span></span>
                <span aria-hidden="true" className="text-xl text-violet-deep">→</span>
              </Link>
            </li>
          ))}
        </ul>
        <section aria-labelledby="message" className="card p-6 md:p-10">
          <h2 id="message" className="text-2xl font-extrabold text-midnight">Send a message</h2>
          <p className="mb-5 text-sm text-stone-600">This is a demo store, so messages are not sent or stored.</p>
          <div className="[&_form]:max-w-none">
            <DemoForm submit="Send message" done="Thanks! This is a demo, so nothing was sent.">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex flex-col gap-1 text-sm font-semibold">Name<input required autoComplete="name" className="field" /></label>
                <label className="flex flex-col gap-1 text-sm font-semibold">Email<input type="email" required autoComplete="email" className="field" /></label>
              </div>
              <label className="flex flex-col gap-1 text-sm font-semibold">Topic<select className="field"><option>A product</option><option>An order</option><option>Something else</option></select></label>
              <label className="flex flex-col gap-1 text-sm font-semibold">Message<textarea required rows={5} className="field" /></label>
            </DemoForm>
          </div>
        </section>
      </div>
    </div>
  );
}

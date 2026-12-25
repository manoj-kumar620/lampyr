"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

// Demo forms: nothing is sent or stored, and they say so.
export function DemoForm({ children, submit, done }: { children: React.ReactNode; submit: string; done: string }) {
  const [sent, setSent] = useState(false);
  return (
    <form method="post" onSubmit={(e) => { e.preventDefault(); e.currentTarget.reset(); setSent(true); }} className="flex w-full max-w-md flex-col gap-3">
      {children}
      <button type="submit" className="btn">{submit}</button>
      <p role="status" className="min-h-6 text-sm font-medium">{sent && done}</p>
    </form>
  );
}

export function TrackForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  return (
    <form
      method="post"
      className="flex w-full max-w-xl flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        const value = String(new FormData(e.currentTarget).get("link"));
        const token = /confirmation\/([\w-]{20,100})/.exec(value)?.[1] ?? /^\s*([\w-]{40,100})\s*$/.exec(value)?.[1];
        if (token) router.push(`/checkout/confirmation/${token}`);
        else setError("That does not look like an order link.");
      }}
    >
      <label className="flex flex-col gap-1 font-medium">Your order link<input name="link" required className="field" /></label>
      <button type="submit" className="btn self-start">Track order</button>
      <p role="alert" className="min-h-6 text-sm text-red-700">{error}</p>
    </form>
  );
}

export function Newsletter() {
  const [sent, setSent] = useState(false);
  return (
    <form method="post" onSubmit={(e) => { e.preventDefault(); e.currentTarget.reset(); setSent(true); }} className="w-full max-w-lg">
      <div className="flex flex-col gap-2 sm:flex-row sm:rounded-full sm:bg-white sm:p-1.5 sm:shadow-card sm:focus-within:ring-2 sm:focus-within:ring-violet-deep">
        <label htmlFor="newsletter-email" className="sr-only">Email address</label>
        <input id="newsletter-email" type="email" required autoComplete="email" placeholder="you@example.com" className="min-h-11 min-w-0 flex-1 rounded-full border border-[#8a8799] bg-white px-5 text-charcoal sm:border-0" />
        <button type="submit" className="btn">Subscribe</button>
      </div>
      <p role="status" className="mt-3 min-h-6 text-sm font-semibold">{sent && "Thanks! This is a demo, so no address was saved."}</p>
    </form>
  );
}

export function CopyLink() {
  const [message, setMessage] = useState("");
  const copy = () =>
    navigator.clipboard.writeText(window.location.href).then(
      () => setMessage("Link copied."),
      () => setMessage("Could not copy. Copy it from the address bar."),
    );
  return (
    <div className="flex flex-col gap-2">
      <button type="button" onClick={copy} className="btn-ghost">Copy order link</button>
      <p role="status" className="text-center text-sm empty:hidden">{message}</p>
    </div>
  );
}

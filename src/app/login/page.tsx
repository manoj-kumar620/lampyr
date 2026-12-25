"use client";

import { createAuthClient } from "better-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/features/site/icons";

const authClient = createAuthClient();

export default function LoginPage() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [reveal, setReveal] = useState(false);

  // Goes through the auth route handler so its rate limit applies.
  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    const { data, error } = await authClient.signIn.email({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    if (error) {
      setError(error.status === 429 ? "Too many attempts. Wait a moment and try again." : "Incorrect email or password.");
      setPending(false);
      return;
    }
    // A customer's password is valid too, so check the role before going to the dashboard.
    // This is only for the message: the dashboard enforces the role on the server.
    if ((data.user as { role?: string }).role !== "OWNER") {
      await authClient.signOut();
      setError("This is not an owner account. Customers can use the customer sign in below.");
      setPending(false);
      return;
    }
    window.location.assign("/admin");
  }

  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-midnight p-12 text-white lg:flex">
        <div aria-hidden="true" className="float absolute -top-24 -left-16 h-96 w-96 rounded-full bg-violet/40 blur-3xl" />
        <Logo className="relative" />
        <Image src="/products/heron-floor-lamp-alt.svg" alt="" width={520} height={520} className="relative mx-auto w-full max-w-md rounded-[2rem]" />
        <p className="relative font-display text-2xl font-bold">Keep the lights on.<br /><span className="text-mint">Run your store from one place.</span></p>
      </div>
      <div className="flex items-center justify-center px-4 py-10">
        <div className="rise card flex w-full max-w-md flex-col gap-6 p-8 md:p-10">
          <Logo className="text-midnight lg:hidden" />
          <div>
            <h1 className="text-3xl font-extrabold text-midnight">Owner sign in</h1>
            <p className="text-sm text-stone-600">Welcome back. This area is for the store owner.</p>
          </div>
          {/* method="post" keeps credentials out of the URL if submitted before hydration. */}
          <form method="post" onSubmit={signIn} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1 text-sm font-semibold">
              Email
              <input name="email" type="email" autoComplete="username" required className="field" />
            </label>
            <div className="flex flex-col gap-1 text-sm font-semibold">
              <label htmlFor="password">Password</label>
              <div className="flex gap-2">
                <input id="password" name="password" type={reveal ? "text" : "password"} autoComplete="current-password" required className="field min-w-0 flex-1" />
                <button type="button" aria-pressed={reveal} onClick={() => setReveal(!reveal)} className="btn-ghost">{reveal ? "Hide" : "Show"}</button>
              </div>
            </div>
            <p role="alert" className="min-h-5 text-sm text-red-700">{error}</p>
            <button type="submit" disabled={pending} className="btn">{pending ? "Signing in…" : "Sign in"}</button>
          </form>
          <p className="border-t border-midnight/10 pt-4 text-center text-sm">
            Shopping with us?{" "}
            <Link href="/account/login" className="font-semibold text-violet-deep underline">Customer sign in</Link>
          </p>
          <Link href="/" className="text-center text-sm font-semibold text-violet-deep hover:underline">← Back to the shop</Link>
        </div>
      </div>
    </main>
  );
}

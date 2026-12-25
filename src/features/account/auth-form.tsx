"use client";

import { createAuthClient } from "better-auth/react";
import Link from "next/link";
import { useState } from "react";

const authClient = createAuthClient();

export function AuthForm({ mode, next }: { mode: "login" | "register"; next: "/account" | "/checkout" }) {
  const register = mode === "register";
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [reveal, setReveal] = useState(false);
  const query = next === "/checkout" ? "?next=checkout" : "";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    setPending(true);
    setError("");
    const { error } = register
      ? await authClient.signUp.email({ email, password, name: String(form.get("name")) })
      : await authClient.signIn.email({ email, password });
    if (error) {
      setError(
        error.status === 429 ? "Too many attempts. Wait a moment and try again."
        : register ? "We could not create that account. If you already have one, sign in."
        : "Incorrect email or password.",
      );
      setPending(false);
      return;
    }
    window.location.assign(next);
  }

  return (
    <div className="rise mx-auto grid w-full max-w-4xl overflow-hidden rounded-[2rem] bg-white shadow-card md:grid-cols-2">
      <div className="relative flex flex-col justify-center gap-4 overflow-hidden bg-midnight p-8 text-white md:p-10">
        <div aria-hidden="true" className="float absolute -top-20 -right-16 h-72 w-72 rounded-full bg-violet/50 blur-3xl" />
        <p className="relative font-display text-3xl font-extrabold">Follow every lamp home.</p>
        <ul className="relative flex flex-col gap-2 text-white/85">
          {["See all your orders in one place", "Track delivery step by step", "Check out and save the order"].map((t) => (
            <li key={t}><span aria-hidden="true" className="text-mint">✓ </span>{t}</li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-5 p-6 md:p-10">
        <div>
          <h1 className="text-3xl font-extrabold text-midnight">{register ? "Create account" : "Sign in"}</h1>
          <p className="text-sm text-stone-600">Demo store: use a made-up email and a password you use nowhere else.</p>
        </div>
        {/* method="post" keeps credentials out of the URL if submitted before hydration. */}
        <form method="post" onSubmit={submit} className="flex flex-col gap-4">
          {register && (
            <label className="flex flex-col gap-1 text-sm font-semibold">Name<input name="name" required maxLength={80} autoComplete="name" className="field" /></label>
          )}
          <label className="flex flex-col gap-1 text-sm font-semibold">Email<input name="email" type="email" required autoComplete="username" className="field" /></label>
          <div className="flex flex-col gap-1 text-sm font-semibold">
            <label htmlFor="password">Password</label>
            <div className="flex gap-2">
              <input id="password" name="password" type={reveal ? "text" : "password"} required minLength={register ? 12 : undefined} maxLength={128} autoComplete={register ? "new-password" : "current-password"} aria-describedby={register ? "password-hint" : undefined} className="field min-w-0 flex-1" />
              <button type="button" aria-pressed={reveal} onClick={() => setReveal(!reveal)} className="btn-ghost">{reveal ? "Hide" : "Show"}</button>
            </div>
            {register && <span id="password-hint" className="font-normal text-stone-600">At least 12 characters. There is no password reset in this demo.</span>}
          </div>
          <p role="alert" className="text-sm text-red-700 empty:hidden">{error}</p>
          <button type="submit" disabled={pending} className="btn">{pending ? "Please wait…" : register ? "Create account" : "Sign in"}</button>
        </form>
        <p className="text-center text-sm">
          {register ? "Already have an account? " : "New here? "}
          <Link href={`/account/${register ? "login" : "register"}${query}`} className="font-semibold text-violet-deep underline">{register ? "Sign in" : "Create an account"}</Link>
        </p>
        {!register && <p className="text-center text-xs text-stone-600">Run the store? <Link href="/login" className="underline">Owner sign in</Link></p>}
      </div>
    </div>
  );
}

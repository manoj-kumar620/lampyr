import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/features/account/auth-form";
import { currentUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Create account | Lampyr", robots: { index: false } };

export default async function Page({ searchParams }: PageProps<"/account/register">) {
  // Only known destinations, never a URL from the query string.
  const next = (await searchParams).next === "checkout" ? "/checkout" : "/account";
  if (await currentUser()) redirect(next);
  return <AuthForm mode="register" next={next} />;
}

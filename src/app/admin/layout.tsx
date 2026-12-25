import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AdminNav } from "@/features/admin/nav";
import { Logo } from "@/features/site/icons";
import { auth } from "@/lib/auth/auth";
import { requireOwner } from "@/lib/auth/require-owner";

export const metadata: Metadata = { title: "Dashboard | Lampyr", robots: { index: false } };

async function signOut() {
  "use server";
  await auth.api.signOut({ headers: await headers() });
  redirect("/login");
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireOwner(); // pages and actions check again; this only protects the menu

  return (
    <div className="min-h-dvh bg-[#f6f4fc] lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <a href="#content" className="sr-only focus:not-sr-only focus:block focus:bg-white focus:px-4 focus:py-2 focus:underline">Skip to content</a>
      <header className="flex flex-wrap items-center justify-between gap-3 bg-midnight p-4 text-white lg:sticky lg:top-0 lg:h-dvh lg:flex-col lg:flex-nowrap lg:items-stretch lg:justify-start lg:gap-8 lg:p-5">
        <Logo />
        <AdminNav />
        <form action={signOut} className="lg:mt-auto"><button type="submit" className="min-h-10 w-full rounded-full border border-white/30 px-4 text-sm font-semibold hover:bg-white/10">Sign out</button></form>
      </header>
      <main id="content" tabIndex={-1} className="flex min-w-0 flex-col gap-6 p-4 md:p-8">{children}</main>
    </div>
  );
}

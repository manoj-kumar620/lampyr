import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth.ts";

export const currentUser = async () => (await auth.api.getSession({ headers: await headers() }))?.user ?? null;

// Call in every customer page and action, then scope each query to this user's id.
export async function requireUser() {
  return (await currentUser()) ?? redirect("/account/login");
}

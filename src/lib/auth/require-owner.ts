import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth.ts";

// Call in every owner page, action and route. A layout check alone is not enough.
export async function requireOwner() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session?.user.role !== "OWNER") redirect("/login");
  return session!.user;
}

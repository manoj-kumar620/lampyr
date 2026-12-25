import type { createPrismaClient } from "../../lib/db/client.ts";
import { hashToken } from "../checkout/service.ts";

type Db = ReturnType<typeof createPrismaClient>;

// Accepts the saved order link or just its last part. Holding the secret link is the proof of ownership,
// so orders are never matched by email address (nobody has verified it).
export async function claimOrder(db: Db, userId: string, link: string) {
  const token = link.trim().split(/[?#]/)[0].replace(/\/+$/, "").split("/").pop() ?? "";
  if (!token || token.length > 200) return false;
  const where = { trackingTokenHash: hashToken(token), OR: [{ trackingExpiresAt: null }, { trackingExpiresAt: { gt: new Date() } }] };
  await db.order.updateMany({ where: { ...where, userId: null }, data: { userId } });
  return Boolean(await db.order.findFirst({ where: { ...where, userId }, select: { id: true } }));
}

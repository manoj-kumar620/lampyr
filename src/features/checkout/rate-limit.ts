const hits = new Map<string, number[]>();

// ponytail: in memory, so per server instance and reset on restart; use a shared store if there is ever more than one.
export function allow(key: string, limit: number, windowMs: number, now = Date.now()) {
  const recent = (hits.get(key) ?? []).filter((at) => now - at < windowMs);
  if (recent.length >= limit) return false;
  if (hits.size > 10_000) hits.clear(); // keeps memory bounded when addresses are faked
  hits.set(key, [...recent, now]);
  return true;
}

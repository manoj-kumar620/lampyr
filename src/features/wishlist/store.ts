"use client";

import { useSyncExternalStore } from "react";

const KEY = "lampyr-wishlist";
const EVENT = "lampyr-wishlist-change";
let lastRaw: string | null = null;
let ids: string[] = [];

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw !== lastRaw) {
      lastRaw = raw;
      const parsed: unknown = JSON.parse(raw ?? "[]");
      ids = Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string").slice(0, 50) : [];
    }
  } catch {
    // storage blocked or corrupt: keep what is in memory
  }
  return ids;
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export const useWishlist = () => useSyncExternalStore<string[] | null>(subscribe, read, () => null);

export function toggleWish(id: string) {
  const current = read();
  ids = current.includes(id) ? current.filter((v) => v !== id) : [...current, id];
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

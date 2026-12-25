"use client";

import { useSyncExternalStore } from "react";
import { itemsSchema, MAX_QUANTITY } from "../checkout/pricing";

export type CartItem = { id: string; quantity: number };

const KEY = "lampyr-cart";
const EVENT = "lampyr-cart-change";
let lastRaw: string | null = null;
let lastItems: CartItem[] = [];

function read(): CartItem[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return lastItems; // storage blocked: keep the cart in memory
  }
  if (raw !== lastRaw) {
    lastRaw = raw;
    try {
      lastItems = itemsSchema.parse(JSON.parse(raw ?? "[]"));
    } catch {
      lastItems = [];
    }
  }
  return lastItems;
}

function write(items: CartItem[]) {
  lastItems = items;
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

// null while rendering on the server, before the browser cart is known.
export const useCart = () => useSyncExternalStore<CartItem[] | null>(subscribe, read, () => null);

export function setQuantity(id: string, quantity: number) {
  const items = read();
  const next = { id, quantity: Math.min(quantity, MAX_QUANTITY) };
  if (quantity < 1) write(items.filter((i) => i.id !== id));
  else write(items.some((i) => i.id === id) ? items.map((i) => (i.id === id ? next : i)) : [...items, next]);
}

export const addToCart = (id: string) => setQuantity(id, (read().find((i) => i.id === id)?.quantity ?? 0) + 1);
export const clearCart = () => write([]);

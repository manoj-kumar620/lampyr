"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MAX_QUANTITY } from "../checkout/pricing";
import { Icon } from "../site/icons";
import { setQuantity, useCart } from "./store";

export function CartLink() {
  const count = useCart()?.reduce((sum, i) => sum + i.quantity, 0) ?? 0;
  return (
    <Link href="/cart" aria-label={`Cart (${count})`} className="icon-btn">
      <Icon name="bag" />
      {/* Drawn with CSS so the number is not read twice; the label already carries it. */}
      {count > 0 && <span key={count} aria-hidden="true" data-count={count} className="pop absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-coral px-1 text-xs font-bold text-midnight after:content-[attr(data-count)]" />}
    </Link>
  );
}

export function QuickAdd({ id, name, stock }: { id: string; name: string; stock: number }) {
  const inCart = useCart()?.find((i) => i.id === id)?.quantity ?? 0;
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 2500);
    return () => clearTimeout(timer);
  }, [added]);

  return (
    <>
      <button
        type="button"
        aria-label={`Quick add ${name}`}
        disabled={inCart >= Math.min(stock, MAX_QUANTITY)}
        onClick={() => {
          setQuantity(id, inCart + 1);
          setAdded(true);
        }}
        className="icon-btn bg-midnight text-white shadow-card hover:!bg-violet-deep disabled:opacity-40"
      >
        <Icon name="plus" />
      </button>
      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
        {added && <span className="rise rounded-full bg-midnight px-5 py-3 text-sm font-medium text-white shadow-lift">{name} added to your cart</span>}
      </div>
    </>
  );
}

export function AddToCart({ id, stock }: { id: string; stock: number }) {
  const router = useRouter();
  const inCart = useCart()?.find((i) => i.id === id)?.quantity ?? 0;
  const [quantity, setChosen] = useState(1);
  const [added, setAdded] = useState(false);
  const room = Math.max(0, Math.min(stock, MAX_QUANTITY) - inCart);
  const add = () => setQuantity(id, inCart + Math.min(quantity, room));

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-sm font-medium">
          Quantity
          <select value={quantity} onChange={(e) => setChosen(Number(e.target.value))} disabled={room === 0} className="field">
            {Array.from({ length: Math.max(1, room) }, (_, i) => <option key={i + 1}>{i + 1}</option>)}
          </select>
        </label>
        <button type="button" disabled={room === 0} onClick={() => { add(); setAdded(true); }} className="btn flex-1">Add to cart</button>
        <button type="button" disabled={stock === 0} onClick={() => { if (room) add(); router.push("/checkout"); }} className="btn-ghost flex-1">Buy now</button>
      </div>
      <p role="status" className="min-h-6 text-sm">{added && <Link href="/cart" className="font-semibold text-violet-deep underline">Added. View cart</Link>}</p>
    </div>
  );
}

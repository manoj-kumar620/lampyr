"use client";

import { useActionState } from "react";
import { addOrderAction } from "./actions";

export function AddOrder() {
  const [message, action, pending] = useActionState(addOrderAction, "");
  return (
    <form action={action} className="flex flex-col gap-2">
      <label className="flex flex-col gap-1 text-sm font-semibold">
        Order link
        <input name="link" required maxLength={500} placeholder="Paste the link you saved" className="field w-full font-normal" />
      </label>
      <button type="submit" disabled={pending} className="btn-ghost">Add order</button>
      <p role="status" className="text-sm empty:hidden">{message}</p>
    </form>
  );
}

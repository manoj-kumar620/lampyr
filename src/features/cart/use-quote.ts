"use client";

import { useEffect, useState } from "react";
import { quoteAction } from "../checkout/actions";
import type { ShippingMethod } from "../checkout/pricing";
import type { CartItem } from "./store";

// Prices always come from the server.
export function useQuote(items: CartItem[] | null, method: ShippingMethod) {
  const [quote, setQuote] = useState<Awaited<ReturnType<typeof quoteAction>> | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!items) return;
    let stale = false;
    quoteAction(items, method).then(
      (result) => !stale && (setQuote(result), setFailed(false)),
      () => !stale && setFailed(true),
    );
    return () => {
      stale = true;
    };
  }, [items, method]);

  return { quote, failed };
}

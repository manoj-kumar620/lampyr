"use client";

import { useState, useTransition } from "react";
import type { Result } from "./actions";

export function ActionForm({ action, submit, children }: { action: (form: FormData) => Promise<Result>; submit: string; children?: React.ReactNode }) {
  const [result, setResult] = useState<Result>({});
  const [pending, start] = useTransition();

  return (
    <form
      method="post"
      className="flex flex-col items-start gap-3"
      onSubmit={(event) => {
        event.preventDefault(); // keeps typed values when the server reports an error
        const data = new FormData(event.currentTarget);
        start(async () => setResult(await action(data)));
      }}
    >
      {children}
      <button type="submit" disabled={pending} className="btn">
        {pending ? "Working…" : submit}
      </button>
      <p role="status" className={result.error ? "text-red-700" : "text-green-800"}>{result.error ?? result.message}</p>
    </form>
  );
}

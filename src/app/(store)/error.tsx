"use client";

export default function StoreError({ reset }: { reset: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3">
      <p>Something went wrong while loading this page.</p>
      <button type="button" onClick={reset} className="btn">Try again</button>
    </div>
  );
}

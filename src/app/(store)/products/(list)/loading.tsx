export default function Loading() {
  return (
    <div role="status" className="grid grid-cols-2 gap-4 md:grid-cols-4">
      <span className="sr-only">Loading lamps…</span>
      {Array.from({ length: 8 }, (_, i) => <div key={i} className="skeleton shimmer aspect-square" />)}
    </div>
  );
}

import Link from "next/link";

type Href = { pathname: string; query: Record<string, string | number> };

export function Pagination({ page, pages, href }: { page: number; pages: number; href: (page: number) => Href }) {
  if (pages <= 1) return null;
  // First, last and the neighbours of the current page; gaps become an ellipsis.
  const shown = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);
  const pill = "inline-flex h-11 min-w-11 items-center justify-center rounded-full px-4 text-sm font-semibold";
  const step = (to: number, text: string) =>
    to >= 1 && to <= pages ? (
      <Link href={href(to)} className={`${pill} border border-midnight/20 bg-white hover:border-violet-deep`}>{text}</Link>
    ) : (
      <span aria-hidden="true" className={`${pill} border border-dashed border-midnight/20 text-stone-600`}>{text}</span>
    );

  return (
    <nav aria-label="Pagination" className="flex flex-col items-center gap-2 py-4">
      <ul className="flex flex-wrap items-center justify-center gap-2">
        <li>{step(page - 1, "← Previous")}</li>
        {shown.map((n, i) => (
          <li key={n} className="flex items-center gap-2">
            {i > 0 && n - shown[i - 1] > 1 && <span aria-hidden="true">…</span>}
            <Link href={href(n)} aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined} className={`${pill} ${n === page ? "bg-violet-deep text-white" : "bg-white hover:bg-lavender"}`}>{n}</Link>
          </li>
        ))}
        <li>{step(page + 1, "Next →")}</li>
      </ul>
      <p className="text-sm text-stone-600">Page {page} of {pages}</p>
    </nav>
  );
}

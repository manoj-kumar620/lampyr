export function InfoPage({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 py-6">
      <header>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="text-4xl font-extrabold text-midnight md:text-5xl">{title}</h1>
      </header>
      {children}
    </div>
  );
}

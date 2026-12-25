import { Footer } from "@/features/site/footer";
import { Header } from "@/features/site/header";

const offer = "Free standard shipping on orders from $150  ✦  New: Lantern, Crescent and Wren wall lights  ✦  Demo store, no real payments  ✦  ";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#content" className="sr-only focus:not-sr-only focus:block focus:bg-white focus:px-4 focus:py-2 focus:underline">Skip to content</a>
      <aside aria-label="Offers" className="overflow-hidden bg-midnight py-2 text-xs font-medium whitespace-nowrap text-white">
        <span className="marquee inline-block">
          <span>{offer}</span>
          <span aria-hidden="true">{offer}</span>
        </span>
      </aside>
      <Header />
      <main id="content" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">{children}</main>
      <Footer />
    </div>
  );
}

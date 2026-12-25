import Image from "next/image";
import Link from "next/link";
import { categories } from "@/features/catalog/params";
import { altImage, Price, ProductGrid } from "@/features/catalog/product-grid";
import { homeProducts } from "@/features/catalog/queries-home";
import { testimonials } from "@/features/catalog/samples";
import { Newsletter } from "@/features/site/forms";
import { Testimonials } from "@/features/site/testimonials";

export const dynamic = "force-dynamic";

const tiles = [
  ["TABLE", "/products/moth-table-lamp.svg", "md:col-span-2 md:row-span-2 bg-[#ffe4e0]"],
  ["FLOOR", "/products/heron-floor-lamp.svg", "bg-[#fdf0d8]"],
  ["PENDANT", "/products/halo-pendant.svg", "bg-[#e8e1ff]"],
  ["WALL", "/products/lantern-wall-light.svg", "md:col-span-2 bg-[#e8e1ff]"],
] as const;

function Heading({ id, eyebrow, title }: { id: string; eyebrow: string; title: string }) {
  return (
    <div className="mb-8">
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id} className="text-3xl font-extrabold text-midnight md:text-4xl">{title}</h2>
    </div>
  );
}

export default async function Home() {
  const { trending, arrivals, best } = await homeProducts();

  return (
    <div className="flex flex-col gap-24">
      <section className="relative grid items-center gap-8 overflow-hidden rounded-[2rem] bg-midnight px-6 py-14 text-white md:grid-cols-2 md:px-14 md:py-20">
        <div aria-hidden="true" className="parallax absolute -top-32 -right-20 h-[30rem] w-[30rem] rounded-full bg-violet/40 blur-3xl" />
        <div aria-hidden="true" className="float absolute bottom-10 left-1/2 h-4 w-4 rounded-full bg-mint" />
        <div aria-hidden="true" className="float absolute top-12 left-10 h-2.5 w-2.5 rounded-full bg-coral [animation-delay:-3s]" />
        <div className="stagger relative flex flex-col items-start gap-6">
          <p className="rounded-full border border-white/25 px-4 py-1 text-xs font-semibold tracking-widest uppercase">The evening collection</p>
          <h1 className="text-4xl leading-[1.05] font-extrabold sm:text-5xl lg:text-7xl">Discover something <em className="text-mint not-italic">extraordinary.</em></h1>
          <p className="max-w-md text-lg text-white/80">Explore a world of thoughtfully shaped light, designed to make everyday moments feel special.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/products" className="btn">Explore collection</Link>
            <Link href="/about" className="btn-ghost">Discover more</Link>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-md">
          <div className="float overflow-hidden rounded-full border-8 border-white/10">
            <Image src="/products/tide-pendant.svg" alt="The Tide pendant lamp, lit" width={600} height={600} preload className="aspect-square w-full" />
          </div>
          <p className="float absolute -bottom-2 left-0 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-midnight shadow-lift [animation-delay:-2s]">Tide pendant · from the collection</p>
        </div>
      </section>

      <section aria-labelledby="categories" className="reveal">
        <Heading id="categories" eyebrow="Find your light" title="Shop by category" />
        <ul className="grid auto-rows-[11rem] grid-cols-2 gap-4 md:grid-cols-4 md:auto-rows-[13rem]">
          {tiles.map(([key, src, span]) => (
            <li key={key} className={`overflow-hidden rounded-3xl ${span}`}>
              <Link href={`/products?category=${key}`} className="group relative block h-full overflow-hidden rounded-3xl">
                <Image src={src} alt="" width={600} height={600} className="h-full w-full object-contain motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-110" />
                <span className="absolute bottom-3 left-3 rounded-full bg-white px-4 py-2 text-sm font-bold text-midnight">{categories[key]} lamps →</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="trending" className="reveal">
        <Heading id="trending" eyebrow="Loved right now" title="Trending now" />
        <ProductGrid products={trending} />
      </section>

      <section aria-labelledby="arrivals" className="reveal">
        <Heading id="arrivals" eyebrow="Just in" title="New arrivals" />
        <ul className="grid gap-6 md:grid-cols-3">
          {arrivals.map((p, i) => (
            <li key={p.id} className={i === 1 ? "md:translate-y-10" : ""}>
              <Link href={`/products/${p.slug}`} className="group flex flex-col gap-3">
                <span className="block overflow-hidden rounded-t-full rounded-b-3xl bg-lavender">
                  <Image src={altImage(p.images[0])} alt="" width={600} height={750} className="aspect-[4/5] w-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105" />
                </span>
                <span className="font-display text-2xl font-bold text-midnight">{p.name}</span>
                <span className="line-clamp-2 text-stone-600">{p.description}</span>
                <Price {...p} />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="best-sellers" aria-labelledby="best" className="reveal scroll-mt-24 rounded-[2rem] bg-lavender px-4 py-10 md:px-10">
        <Heading id="best" eyebrow="Customer favourites" title="Best sellers" />
        <ProductGrid products={best} />
      </section>

      <section aria-labelledby="story" className="reveal grid items-center gap-10 md:grid-cols-2">
        <Image src="/products/ember-table-lamp-alt.svg" alt="" width={700} height={700} className="w-full rounded-[2rem]" />
        <div className="flex flex-col items-start gap-4">
          <p className="eyebrow">Our story</p>
          <h2 id="story" className="text-3xl font-extrabold text-midnight md:text-4xl">Named for the glow-worm</h2>
          <p className="text-lg">Lampyr imagines lighting that behaves like a firefly: small, warm and exactly where you need it. Every piece in this demo collection starts with how an evening should feel.</p>
          <dl className="grid w-full grid-cols-3 gap-3 text-center">
            {[["12", "designs"], ["4", "categories"], ["$9", "shipping"]].map(([value, label]) => (
              <div key={label} className="card flex flex-col-reverse p-4"><dt className="text-sm text-stone-600">{label}</dt><dd className="font-display text-2xl font-extrabold text-violet-deep">{value}</dd></div>
            ))}
          </dl>
          <Link href="/about" className="btn-ghost">Read our story</Link>
        </div>
      </section>

      <section aria-labelledby="promo" className="reveal relative overflow-hidden rounded-[2rem] bg-violet-deep px-6 py-14 text-center text-white">
        <div aria-hidden="true" className="float absolute -top-16 -left-10 h-56 w-56 rounded-full bg-coral/50 blur-2xl" />
        <div aria-hidden="true" className="float absolute -right-10 -bottom-20 h-64 w-64 rounded-full bg-mint/40 blur-2xl [animation-delay:-4s]" />
        <div className="relative flex flex-col items-center gap-4">
          <h2 id="promo" className="text-3xl font-extrabold md:text-5xl">Light it up. Shipping is on us.</h2>
          <p className="text-lg">Free standard shipping when your lamps total $150 or more.</p>
          <Link href="/products" className="btn-ghost">Shop the collection</Link>
        </div>
      </section>

      <section aria-labelledby="voices" className="reveal">
        <Heading id="voices" eyebrow="Sample reviews" title="What an evening sounds like" />
        <Testimonials items={testimonials} />
      </section>

      <section aria-labelledby="news" className="reveal relative flex flex-col items-center gap-4 overflow-hidden rounded-[2rem] bg-mint px-5 py-14 text-center text-midnight">
        <div aria-hidden="true" className="float absolute -top-20 -left-16 h-56 w-56 rounded-full bg-white/60 blur-2xl" />
        <div aria-hidden="true" className="float absolute -right-16 -bottom-24 h-64 w-64 rounded-full bg-violet/25 blur-2xl [animation-delay:-3s]" />
        <p className="eyebrow relative !text-midnight">Newsletter</p>
        <h2 id="news" className="relative text-3xl font-extrabold md:text-4xl">Letters from the dusk</h2>
        <p className="relative max-w-md">New designs and lighting ideas. This is a demo, so nothing is sent or stored.</p>
        <div className="relative flex w-full justify-center"><Newsletter /></div>
      </section>
    </div>
  );
}

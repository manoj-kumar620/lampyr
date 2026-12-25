import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/features/admin/badge";
import { formatPrice } from "@/features/catalog/params";
import { requireOwner } from "@/lib/auth/require-owner";
import { prisma } from "@/lib/db/prisma";

export default async function ProductsAdminPage() {
  await requireOwner();
  const products = await prisma.product.findMany({ orderBy: { name: "asc" } });

  return (
    <>
      <h1 className="text-3xl font-extrabold text-midnight">Products</h1>
      <Link href="/admin/products/new" className="self-start btn">Add product</Link>
      <ul className="card divide-y divide-stone-100 px-4">
        {products.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
            <Image src={p.images[0]} alt="" width={48} height={48} className="rounded-xl" />
            <Link href={`/admin/products/${p.id}`} className="min-w-32 flex-1 font-semibold text-violet-deep underline">{p.name}</Link>
            <span>{formatPrice(p.priceCents)}</span>
            <span>Stock {p.stockQuantity}</span>
            <Badge value={p.published ? "PAID" : "PENDING"} label={p.published ? "Published" : "Draft"} />
          </li>
        ))}
      </ul>
    </>
  );
}

import { notFound } from "next/navigation";
import { adjustStockAction, deleteProductAction, saveProductAction } from "@/features/admin/actions";
import { input, ProductFields } from "@/features/admin/product-fields";
import { ActionForm } from "@/features/admin/ui";
import { requireOwner } from "@/lib/auth/require-owner";
import { prisma } from "@/lib/db/prisma";

export default async function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  await requireOwner();
  const product = await prisma.product.findUnique({
    where: { id: (await params).id },
    include: { movements: { orderBy: { createdAt: "desc" }, take: 20 } },
  });
  if (!product) notFound();

  return (
    <>
      <h1 className="text-3xl font-extrabold text-midnight">{product.name}</h1>
      <div className="card p-5">
        <ActionForm action={saveProductAction.bind(null, product.id)} submit="Save product"><ProductFields product={product} /></ActionForm>
      </div>
      <section className="card flex flex-col gap-3 p-5">
        <h2 className="text-xl font-semibold">Stock: {product.stockQuantity}</h2>
        <ActionForm action={adjustStockAction.bind(null, product.id)} submit="Update stock">
          <label className="flex flex-col gap-1">Change (use - to remove)<input name="delta" type="number" required className={input} /></label>
          <label className="flex flex-col gap-1">
            Reason
            <select name="reason" className={input}><option value="RESTOCK">Restock</option><option value="ADJUSTMENT">Correction</option></select>
          </label>
        </ActionForm>
        <ul className="text-sm">
          {product.movements.map((m) => <li key={m.id}>{m.createdAt.toISOString().slice(0, 16).replace("T", " ")} UTC · {m.delta > 0 ? "+" : ""}{m.delta} · {m.reason.toLowerCase()}</li>)}
        </ul>
      </section>
      <section className="card p-5">
        <h2 className="mb-2 text-xl font-semibold">Delete product</h2>
        <ActionForm action={deleteProductAction.bind(null, product.id)} submit="Delete product">
          <label className="flex gap-2"><input type="checkbox" required />I understand this cannot be undone</label>
        </ActionForm>
      </section>
    </>
  );
}

import { saveProductAction } from "@/features/admin/actions";
import { ProductFields } from "@/features/admin/product-fields";
import { ActionForm } from "@/features/admin/ui";
import { requireOwner } from "@/lib/auth/require-owner";

export default async function NewProductPage() {
  await requireOwner();

  return (
    <>
      <h1 className="text-3xl font-extrabold text-midnight">Add product</h1>
      <div className="card p-5">
        <ActionForm action={saveProductAction.bind(null, null)} submit="Create product"><ProductFields /></ActionForm>
      </div>
    </>
  );
}

import { getAdminCategories } from "@/src/features/categories/queries";
import AdminCategoriesClient from "@/src/features/categories/components/AdminCategoriesClient";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await getAdminCategories();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-stone-900">Categories</h1>
          <p className="text-stone-500 text-sm font-sans mt-1">
            {categories.length} total categories
          </p>
        </div>
      </div>

      <AdminCategoriesClient initialCategories={categories} />
    </div>
  );
}

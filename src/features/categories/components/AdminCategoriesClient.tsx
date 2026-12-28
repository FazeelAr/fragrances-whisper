"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createCategory, deleteCategory } from "@/src/features/categories/actions";
import { Plus, Trash2, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";

interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  _count: { products: number };
}

interface AdminCategoriesClientProps {
  initialCategories: AdminCategory[];
}

export default function AdminCategoriesClient({
  initialCategories,
}: AdminCategoriesClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const form = e.currentTarget;
    const formData = new FormData(form);
    const name = (formData.get("name") as string).trim();
    const slug = name
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .trim();

    startTransition(async () => {
      const res = await createCategory({
        name,
        slug,
        description: (formData.get("description") as string)?.trim() || undefined,
        imageUrl: (formData.get("imageUrl") as string)?.trim() || undefined,
      });

      if (res.success) {
        setSuccess(`Category "${name}" created successfully.`);
        form.reset();
        router.refresh();
      } else {
        setError(res.error || "Failed to create category.");
      }
    });
  };

  const handleDelete = (category: AdminCategory) => {
    setError(null);
    setSuccess(null);

    const msg =
      category._count.products > 0
        ? `Delete "${category.name}" AND its ${category._count.products} associated product(s)? This cannot be undone.`
        : `Are you sure you want to delete "${category.name}"?`;

    if (!window.confirm(msg)) {
      return;
    }

    setDeletingId(category.id);
    startTransition(async () => {
      const res = await deleteCategory(category.id);
      setDeletingId(null);

      if (res.success) {
        setSuccess(
          category._count.products > 0
            ? `Category "${category.name}" and its ${category._count.products} product(s) deleted.`
            : `Category "${category.name}" deleted.`
        );
        router.refresh();
      } else {
        setError(res.error || "Failed to delete category.");
      }
    });
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Create Category Form */}
        <div className="bg-white border border-stone-100 rounded-xl shadow-sm p-6 self-start">
          <h2 className="font-serif text-lg font-medium text-stone-900 border-b border-stone-100 pb-3 mb-4 flex items-center gap-2">
            <Plus className="h-4 w-4 text-amber-600" /> New Category
          </h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label
                className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5"
                htmlFor="name"
              >
                Category Name *
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                className="w-full rounded-md border border-stone-200 px-3 py-2 text-sm text-stone-900 focus:border-amber-500 focus:outline-none"
                placeholder="e.g. Men's"
              />
            </div>
            <div>
              <label
                className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5"
                htmlFor="description"
              >
                Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={3}
                className="w-full rounded-md border border-stone-200 px-3 py-2 text-sm text-stone-900 focus:border-amber-500 focus:outline-none"
                placeholder="Brief description of this category..."
              />
            </div>
            <div>
              <label
                className="block text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1.5"
                htmlFor="imageUrl"
              >
                Image URL
              </label>
              <input
                id="imageUrl"
                name="imageUrl"
                type="url"
                className="w-full rounded-md border border-stone-200 px-3 py-2 text-sm text-stone-900 focus:border-amber-500 focus:outline-none"
                placeholder="https://example.com/image.jpg"
              />
            </div>
            <button
              type="submit"
              disabled={isPending && !deletingId}
              className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-stone-800 transition-colors disabled:opacity-60"
            >
              {isPending && !deletingId && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Category
            </button>
          </form>
        </div>

        {/* Existing Categories List */}
        <div className="bg-white border border-stone-100 rounded-xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-stone-100">
            <h2 className="font-serif text-lg font-medium text-stone-900">
              Existing Categories
            </h2>
          </div>
          {initialCategories.length === 0 ? (
            <div className="px-6 py-10 text-center text-stone-400 text-sm">
              No categories yet.
            </div>
          ) : (
            <ul className="divide-y divide-stone-100">
              {initialCategories.map((category) => (
                <li key={category.id} className="px-6 py-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-stone-900">{category.name}</p>
                      <p className="text-xs text-stone-400 font-mono">{category.slug}</p>
                      <p className="text-xs text-stone-500 mt-0.5">
                        {category._count.products} product(s)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(category)}
                      disabled={deletingId === category.id}
                      className="p-2 rounded-md text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
                      title="Delete category"
                      aria-label={`Delete ${category.name}`}
                    >
                      {deletingId === category.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {category.description && (
                    <p className="text-xs text-stone-500 mt-2 leading-relaxed">
                      {category.description}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

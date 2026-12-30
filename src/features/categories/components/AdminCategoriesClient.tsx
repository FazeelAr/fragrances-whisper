"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/src/features/categories/actions";
import { compressImageFile } from "@/src/lib/compress-image";
import {
  Plus,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Pencil,
  X,
  Check,
  ImageIcon,
} from "lucide-react";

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

function isDisplayableImageSrc(url: string | null | undefined): url is string {
  if (!url) return false;
  return (
    url.startsWith("/") ||
    url.startsWith("data:image/") ||
    url.startsWith("https://") ||
    url.startsWith("http://")
  );
}

export default function AdminCategoriesClient({
  initialCategories,
}: AdminCategoriesClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Create form image state
  const [newImageUrl, setNewImageUrl] = useState<string>("");
  const [newImageUploading, setNewImageUploading] = useState(false);

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editImageUrl, setEditImageUrl] = useState("");
  const [editImageUploading, setEditImageUploading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);

  const startEdit = (category: AdminCategory) => {
    setError(null);
    setSuccess(null);
    setEditingId(category.id);
    setEditName(category.name);
    setEditDescription(category.description || "");
    setEditImageUrl(category.imageUrl || "");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName("");
    setEditDescription("");
    setEditImageUrl("");
  };

  const handleNewFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNewImageUploading(true);
    setError(null);
    try {
      const compressed = await compressImageFile(file);
      setNewImageUrl(compressed);
    } catch {
      setError("Failed to read selected image.");
    } finally {
      setNewImageUploading(false);
      e.target.value = "";
    }
  };

  const handleEditFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditImageUploading(true);
    setError(null);
    try {
      const compressed = await compressImageFile(file);
      setEditImageUrl(compressed);
    } catch {
      setError("Failed to read selected image.");
    } finally {
      setEditImageUploading(false);
      e.target.value = "";
    }
  };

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
        imageUrl: newImageUrl.trim() || undefined,
      });

      if (res.success) {
        setSuccess(`Category "${name}" created successfully.`);
        form.reset();
        setNewImageUrl("");
        router.refresh();
      } else {
        setError(res.error || "Failed to create category.");
      }
    });
  };

  const handleSaveEdit = (category: AdminCategory) => {
    setError(null);
    setSuccess(null);
    setSavingId(category.id);

    startTransition(async () => {
      const res = await updateCategory(category.id, {
        name: editName.trim(),
        description: editDescription.trim() || null,
        imageUrl: editImageUrl.trim() || null,
      });
      setSavingId(null);

      if (res.success) {
        setSuccess(`Category "${editName.trim()}" updated successfully.`);
        setEditingId(null);
        router.refresh();
      } else {
        setError(res.error || "Failed to update category.");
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Create Category Form */}
        <div className="lg:col-span-5 bg-white border border-stone-100 rounded-xl shadow-sm p-6 self-start">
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

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wider">
                Category Display Image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleNewFileChange}
                disabled={newImageUploading}
                className="w-full text-xs text-stone-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100"
              />
              <input
                type="text"
                value={newImageUrl.startsWith("data:") ? "" : newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                className="w-full rounded-md border border-stone-200 px-3 py-2 text-sm text-stone-900 focus:border-amber-500 focus:outline-none"
                placeholder="Or paste image URL / path"
              />
              {isDisplayableImageSrc(newImageUrl) && (
                <div className="relative h-24 w-24 rounded-lg overflow-hidden border border-stone-200 bg-stone-50">
                  <Image
                    src={newImageUrl}
                    alt="Category preview"
                    fill
                    className="object-cover"
                    sizes="96px"
                  />
                  <button
                    type="button"
                    onClick={() => setNewImageUrl("")}
                    className="absolute top-1 right-1 h-5 w-5 rounded-full bg-red-500 text-white flex items-center justify-center"
                    aria-label="Clear image"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={(isPending && !deletingId && !savingId) || newImageUploading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-stone-800 transition-colors disabled:opacity-60"
            >
              {isPending && !deletingId && !savingId && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Create Category
            </button>
          </form>
        </div>

        {/* Existing Categories List */}
        <div className="lg:col-span-7 bg-white border border-stone-100 rounded-xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-stone-100">
            <h2 className="font-serif text-lg font-medium text-stone-900">
              Existing Categories
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Changes to category images update immediately on the homepage and category pages.
            </p>
          </div>
          {initialCategories.length === 0 ? (
            <div className="px-6 py-10 text-center text-stone-400 text-sm">
              No categories yet.
            </div>
          ) : (
            <ul className="divide-y divide-stone-100">
              {initialCategories.map((category) => {
                const isEditing = editingId === category.id;

                return (
                  <li key={category.id} className="px-6 py-4">
                    {isEditing ? (
                      <div className="space-y-4">
                        <div className="flex items-start gap-4">
                          <div className="relative h-20 w-20 shrink-0 rounded-lg overflow-hidden border border-stone-200 bg-stone-50 flex items-center justify-center">
                            {isDisplayableImageSrc(editImageUrl) ? (
                              <Image
                                src={editImageUrl}
                                alt={editName || category.name}
                                fill
                                className="object-cover"
                                sizes="80px"
                              />
                            ) : (
                              <ImageIcon className="h-6 w-6 text-stone-300" />
                            )}
                          </div>
                          <div className="flex-1 space-y-2.5">
                            <div>
                              <label className="block text-[11px] font-semibold text-stone-500 uppercase tracking-wider mb-1">
                                Name
                              </label>
                              <input
                                type="text"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                className="w-full rounded-md border border-stone-200 px-3 py-1.5 text-sm text-stone-900 focus:border-amber-500 focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-stone-500 uppercase tracking-wider mb-1">
                                Description
                              </label>
                              <textarea
                                rows={2}
                                value={editDescription}
                                onChange={(e) => setEditDescription(e.target.value)}
                                className="w-full rounded-md border border-stone-200 px-3 py-1.5 text-sm text-stone-900 focus:border-amber-500 focus:outline-none"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="block text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                                Change Display Image
                              </label>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleEditFileChange}
                                disabled={editImageUploading}
                                className="w-full text-xs text-stone-500 file:mr-3 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100"
                              />
                              <input
                                type="text"
                                value={
                                  editImageUrl.startsWith("data:") ? "" : editImageUrl
                                }
                                onChange={(e) => setEditImageUrl(e.target.value)}
                                placeholder="Or paste image URL / path"
                                className="w-full rounded-md border border-stone-200 px-3 py-1.5 text-xs text-stone-900 focus:border-amber-500 focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={cancelEdit}
                            className="inline-flex items-center gap-1 rounded-md border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-50"
                          >
                            <X className="h-3.5 w-3.5" /> Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(category)}
                            disabled={
                              savingId === category.id ||
                              editImageUploading ||
                              editName.trim().length < 2
                            }
                            className="inline-flex items-center gap-1 rounded-md bg-stone-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-stone-800 disabled:opacity-60"
                          >
                            {savingId === category.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Check className="h-3.5 w-3.5" />
                            )}
                            Save Changes
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="relative h-14 w-14 shrink-0 rounded-lg overflow-hidden border border-stone-200 bg-stone-50 flex items-center justify-center">
                            {isDisplayableImageSrc(category.imageUrl) ? (
                              <Image
                                src={category.imageUrl}
                                alt={category.name}
                                fill
                                className="object-cover"
                                sizes="56px"
                              />
                            ) : (
                              <ImageIcon className="h-5 w-5 text-stone-300" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-stone-900 truncate">
                              {category.name}
                            </p>
                            <p className="text-xs text-stone-400 font-mono truncate">
                              {category.slug}
                            </p>
                            <p className="text-xs text-stone-500 mt-0.5">
                              {category._count.products} product(s)
                            </p>
                            {category.description && (
                              <p className="text-xs text-stone-500 mt-1 line-clamp-1">
                                {category.description}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEdit(category)}
                            className="p-2 rounded-md text-stone-500 hover:bg-stone-100 hover:text-stone-900 transition-colors"
                            title="Edit category & image"
                            aria-label={`Edit ${category.name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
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
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

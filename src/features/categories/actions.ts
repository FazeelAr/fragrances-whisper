"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { db } from "@/src/lib/db";
import { requireAdmin } from "@/src/features/auth/guards";
import { uploadCategoryImage } from "@/src/lib/cloudinary";
import {
  categorySchema,
  updateCategorySchema,
  type CategoryInput,
  type UpdateCategoryInput,
} from "./schema";

function revalidateCategories() {
  revalidateTag("categories", "max");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/products");
  revalidatePath("/products");
  revalidatePath("/");
}

export async function createCategory(data: CategoryInput) {
  try {
    await requireAdmin();
    const parsed = categorySchema.safeParse(data);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0].message };
    }

    const { name, slug, description, imageUrl } = parsed.data;

    const existing = await db.category.findUnique({ where: { slug } });
    if (existing) {
      return { success: false, error: "A category with this slug already exists." };
    }

    let finalImageUrl: string | null = imageUrl || null;
    if (finalImageUrl && finalImageUrl.startsWith("data:image/")) {
      const uploaded = await uploadCategoryImage(finalImageUrl, slug);
      finalImageUrl = uploaded.url;
    }

    const category = await db.category.create({
      data: { name, slug, description: description || null, imageUrl: finalImageUrl },
    });

    revalidateCategories();
    return { success: true, data: category };
  } catch (e: any) {
    if (e.message?.includes("Unauthorized")) return { success: false, error: e.message };
    console.error("createCategory error:", e);
    return { success: false, error: "Failed to create category." };
  }
}

export async function updateCategory(id: string, data: UpdateCategoryInput) {
  try {
    await requireAdmin();
    const parsed = updateCategorySchema.safeParse(data);
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0].message };
    }

    const existing = await db.category.findUnique({ where: { id } });
    if (!existing) {
      return { success: false, error: "Category not found." };
    }

    let finalImageUrl: string | null | undefined = undefined;
    if (parsed.data.imageUrl !== undefined) {
      if (parsed.data.imageUrl && parsed.data.imageUrl.startsWith("data:image/")) {
        const uploaded = await uploadCategoryImage(
          parsed.data.imageUrl,
          parsed.data.slug || existing.slug
        );
        finalImageUrl = uploaded.url;
      } else {
        finalImageUrl = parsed.data.imageUrl || null;
      }
    }

    const category = await db.category.update({
      where: { id },
      data: {
        ...(parsed.data.name !== undefined && { name: parsed.data.name }),
        ...(parsed.data.slug !== undefined && { slug: parsed.data.slug }),
        ...(parsed.data.description !== undefined && {
          description: parsed.data.description || null,
        }),
        ...(finalImageUrl !== undefined && { imageUrl: finalImageUrl }),
      },
    });

    revalidateCategories();
    revalidatePath(`/categories/${category.slug}`);
    return { success: true, data: category };
  } catch (e: any) {
    if (e.message?.includes("Unauthorized")) return { success: false, error: e.message };
    console.error("updateCategory error:", e);
    return { success: false, error: "Failed to update category." };
  }
}

export async function deleteCategory(id: string) {
  try {
    await requireAdmin();

    // Cascade delete handles associated products, images, and cart items
    await db.category.delete({ where: { id } });

    revalidateCategories();
    return { success: true };
  } catch (e: any) {
    if (e.message?.includes("Unauthorized")) return { success: false, error: e.message };
    console.error("deleteCategory error:", e);
    return { success: false, error: "Failed to delete category." };
  }
}

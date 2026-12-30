import { db } from "@/src/lib/db";
import { cache } from "react";
import { unstable_cache } from "next/cache";

export const getCategories = cache(
  unstable_cache(
    async () => {
      try {
        return await db.category.findMany({
          orderBy: { name: "asc" },
          include: { _count: { select: { products: true } } },
        });
      } catch (error) {
        console.error("getCategories database fetch error:", error);
        return [];
      }
    },
    ["storefront-categories"],
    { revalidate: 3600, tags: ["categories"] }
  )
);

const getCachedCategoryBySlug = unstable_cache(
  async (slug: string) => {
    const category = await db.category.findUnique({
      where: { slug },
      include: {
        products: {
          where: { isPublished: true },
          include: { images: { where: { isPrimary: true }, take: 1 } },
        },
      },
    });
    if (!category) return null;
    return {
      ...category,
      products: category.products.map((p) => ({
        ...p,
        price: p.price.toString(),
        compareAtPrice: p.compareAtPrice != null ? p.compareAtPrice.toString() : null,
      })),
    };
  },
  ["storefront-category-by-slug"],
  { revalidate: 300, tags: ["categories", "products"] }
);

export const getCategoryBySlug = cache(async (slug: string) => {
  return getCachedCategoryBySlug(slug);
});

export async function getAdminCategories() {
  return db.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
}

export const getCategoryById = cache(async (id: string) => {
  return db.category.findUnique({ where: { id } });
});

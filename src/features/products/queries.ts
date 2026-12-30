import { db } from "@/src/lib/db";
import { type ProductFilter } from "./schema";
import { Prisma } from "@prisma/client";
import { cache } from "react";
import { unstable_cache } from "next/cache";

const PAGE_SIZE = 12;

function serializeProduct<T extends { price: any; compareAtPrice?: any }>(product: T) {
  return {
    ...product,
    price: product.price.toString(),
    compareAtPrice: product.compareAtPrice != null ? product.compareAtPrice.toString() : null,
  };
}

const getCachedProducts = unstable_cache(
  async (filtersKey: string) => {
    const filters: ProductFilter = JSON.parse(filtersKey);
    const { categorySlug, gender, minPrice, maxPrice, inStockOnly, search, sort, page } = filters;

    const where: Prisma.ProductWhereInput = {
      isPublished: true,
      ...(gender && { gender }),
      ...(minPrice !== undefined && { price: { gte: new Prisma.Decimal(minPrice) } }),
      ...(maxPrice !== undefined && { price: { lte: new Prisma.Decimal(maxPrice) } }),
      ...(inStockOnly && { stock: { gt: 0 } }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
          { brand: { contains: search, mode: "insensitive" } },
        ],
      }),
      ...(categorySlug && { category: { slug: categorySlug } }),
    };

    const orderBy: Prisma.ProductOrderByWithRelationInput =
      sort === "price_asc" ? { price: "asc" }
      : sort === "price_desc" ? { price: "desc" }
      : sort === "featured" || sort === "best_seller" ? { isFeatured: "desc" }
      : { createdAt: "desc" };

    const currentPage = page ?? 1;

    // Run sequentially on a single pooled connection instead of grabbing 2 at once
    const products = await db.product.findMany({
      where,
      orderBy,
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        images: { where: { isPrimary: true }, take: 1 },
        category: { select: { name: true, slug: true } },
      },
    });
    const total = await db.product.count({ where });

    return {
      products: products.map(serializeProduct),
      total,
      page: currentPage,
      pageSize: PAGE_SIZE,
      totalPages: Math.ceil(total / PAGE_SIZE),
    };
  },
  ["storefront-products"],
  { revalidate: 300, tags: ["products"] }
);

export async function getProducts(filters: ProductFilter = { page: 1 }) {
  return getCachedProducts(JSON.stringify(filters));
}

const getCachedFeaturedProducts = unstable_cache(
  async (limit: number) => {
    const rows = await db.product.findMany({
      where: { isPublished: true, isFeatured: true },
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        images: { where: { isPrimary: true }, take: 1 },
        category: { select: { name: true, slug: true } },
      },
    });
    return rows.map(serializeProduct);
  },
  ["storefront-featured-products"],
  { revalidate: 300, tags: ["products"] }
);

export async function getFeaturedProducts(limit = 8) {
  return getCachedFeaturedProducts(limit);
}

const getCachedHomepageData = unstable_cache(
  async () => {
    const featured = await db.product.findMany({
      where: { isPublished: true },
      include: { images: true },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 10,
    });
    const thirtyMl = await db.product.findMany({
      where: { isPublished: true, volumeMl: 30 },
      include: { images: true },
      orderBy: { createdAt: "desc" },
      take: 8,
    });
    const categories = await db.category.findMany({
      select: { slug: true, name: true, imageUrl: true },
    });

    return {
      featured: featured.map(serializeProduct),
      thirtyMl: thirtyMl.map(serializeProduct),
      categories,
    };
  },
  ["storefront-homepage"],
  { revalidate: 300, tags: ["products", "categories"] }
);

export async function getHomepageData() {
  return getCachedHomepageData();
}

const getCachedProductBySlug = unstable_cache(
  async (slug: string) => {
    const product = await db.product.findUnique({
      where: { slug, isPublished: true },
      include: {
        images: { orderBy: { position: "asc" } },
        category: { select: { id: true, name: true, slug: true } },
      },
    });
    return product ? serializeProduct(product) : null;
  },
  ["storefront-product-by-slug"],
  { revalidate: 300, tags: ["products"] }
);

export const getProductBySlug = cache(async (slug: string) => {
  return getCachedProductBySlug(slug);
});

const getCachedRelatedProducts = unstable_cache(
  async (productId: string, categoryId: string, limit: number) => {
    const rows = await db.product.findMany({
      where: { isPublished: true, categoryId, id: { not: productId } },
      take: limit,
      include: { images: { where: { isPrimary: true }, take: 1 } },
    });
    return rows.map(serializeProduct);
  },
  ["storefront-related-products"],
  { revalidate: 300, tags: ["products"] }
);

export const getRelatedProducts = cache(async (productId: string, categoryId: string, limit = 4) => {
  return getCachedRelatedProducts(productId, categoryId, limit);
});

// Admin-only queries (never cached — always live DB state)
export async function getAdminProducts(search?: string, categoryId?: string) {
  const where: Prisma.ProductWhereInput = {
    ...(search && {
      OR: [
        { name: { contains: search, mode: "insensitive" } },
        { sku: { contains: search, mode: "insensitive" } },
      ],
    }),
    ...(categoryId && { categoryId }),
  };

  return db.product.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      category: { select: { name: true, slug: true } },
      images: { where: { isPrimary: true }, take: 1 },
    },
  });
}

export async function getAdminProductById(id: string) {
  return db.product.findUnique({
    where: { id },
    include: {
      images: { orderBy: { position: "asc" } },
      category: { select: { id: true, name: true, slug: true } },
    },
  });
}

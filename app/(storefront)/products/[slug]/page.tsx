import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getProductBySlug, getRelatedProducts } from "@/src/features/products/queries";
import Price from "@/src/components/shared/Price";
import ProductInteractive from "@/src/features/products/components/ProductInteractive";
import { Sparkles, Truck, ShieldCheck, RefreshCw } from "lucide-react";
import { Metadata } from "next";
import { STORE_NAME } from "@/src/lib/constants";

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const product = await getProductBySlug(resolvedParams.slug);
  if (!product) return {};

  const primaryImage = product.images.find((img) => img.isPrimary) || product.images[0];

  return {
    title: `${product.name} | ${STORE_NAME}`,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: primaryImage ? [{ url: primaryImage.url }] : [],
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const resolvedParams = await params;
  const product = await getProductBySlug(resolvedParams.slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(product.id, product.categoryId, 4);

  const rawNotes =
    typeof product.fragranceNotes === "object" && product.fragranceNotes !== null
      ? (product.fragranceNotes as Record<string, string>)
      : {};

  const notes = {
    top: rawNotes.top || "Unknown",
    middle: rawNotes.middle || "Unknown",
    base: rawNotes.base || "Unknown",
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs font-sans text-[#8B7B6B] mb-8 uppercase tracking-[0.14em]">
        <Link href="/" className="hover:text-[#A88046] transition-colors">Home</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-[#A88046] transition-colors">Products</Link>
        <span>/</span>
        <span className="text-[#3A3028] font-medium truncate max-w-[220px]">
          {product.name}
        </span>
      </nav>

      {/* Main interactive display (with Scent Profile swapped into right column) */}
      <ProductInteractive
        product={{
          id: product.id,
          name: product.name,
          brand: product.brand,
          price: product.price.toString(),
          compareAtPrice: product.compareAtPrice?.toString() || null,
          stock: product.stock,
          volumeMl: product.volumeMl,
          gender: product.gender,
        }}
        images={product.images}
        notes={notes}
      />

      {/* About the Fragrance + Shipping & Guarantee bullets (swapped here per uploaded annotation) */}
      <div className="mt-16 grid grid-cols-1 lg:grid-cols-3 gap-10 border-t border-[#E8DDD0] pt-12">
        {/* Description */}
        <div className="lg:col-span-2 space-y-5">
          <h2 className="text-2xl font-serif text-[#1A1613] border-b border-[#E8DDD0] pb-3">
            About the Fragrance
          </h2>
          <p className="text-[#4A3F35] font-sans leading-relaxed text-base whitespace-pre-line">
            {product.description}
          </p>
        </div>

        {/* Brand Promises (moved down & text updated per Image 2 & Image 3) */}
        <div className="lg:col-span-1 bg-[#FDFBF8] rounded-2xl p-6 border border-[#E8DDD0] space-y-5 self-start">
          <h3 className="text-lg font-serif text-[#1A1613] border-b border-[#E8DDD0] pb-3">
            Why Shop With Us
          </h3>
          <div className="space-y-4 text-sm text-[#4A3F35] font-sans">
            <div className="flex items-start gap-3">
              <Truck className="h-5 w-5 text-[#B88B4A] flex-shrink-0 mt-0.5" />
              <span>Fast Shipping across Pakistan</span>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-[#B88B4A] flex-shrink-0 mt-0.5" />
              <span>100% Original notes &amp; premium packaging guaranteed</span>
            </div>
            <div className="flex items-start gap-3">
              <RefreshCw className="h-5 w-5 text-[#B88B4A] flex-shrink-0 mt-0.5" />
              <span>Safe secure payments with local wallets, cards &amp; bank transfers</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related products */}
      {relatedProducts.length > 0 && (
        <div className="mt-20 border-t border-[#E8DDD0] pt-14">
          <div className="flex items-center gap-2 mb-8">
            <Sparkles className="h-5 w-5 text-[#B88B4A]" />
            <h2 className="text-2xl font-serif text-[#1A1613]">You May Also Like</h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((p) => {
              const pImg = p.images.find((img) => img.isPrimary) || p.images[0];
              return (
                <div
                  key={p.id}
                  className="group relative flex flex-col bg-[#FDFBF8] rounded-2xl border border-[#E8DDD0] overflow-hidden hover:shadow-lg transition-all"
                >
                  <div className="relative aspect-square w-full bg-[#F4ECE1] overflow-hidden">
                    {pImg ? (
                      <Image
                        src={pImg.url}
                        alt={pImg.altText || p.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        sizes="(max-width: 640px) 50vw, 25vw"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[#8B7B6B] text-xs">
                        No Image
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-3.5 sm:p-4">
                    <span className="text-[10px] text-[#8B7B6B] uppercase tracking-[0.14em] mb-1">
                      {p.brand || STORE_NAME}
                    </span>
                    <h3 className="text-base font-serif text-[#1A1613] mb-2">
                      <Link href={`/products/${p.slug}`} className="hover:text-[#A88046] transition-colors">
                        <span aria-hidden="true" className="absolute inset-0" />
                        {p.name}
                      </Link>
                    </h3>
                    <div className="mt-auto flex items-center justify-between">
                      <Price
                        amount={p.price.toString()}
                        compareAtPrice={p.compareAtPrice?.toString()}
                        size="sm"
                      />
                      <span className="text-xs text-[#8B7B6B] font-medium">
                        {p.volumeMl}ml
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

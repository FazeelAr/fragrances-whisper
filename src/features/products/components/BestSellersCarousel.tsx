"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Heart, Check, Loader2 } from "lucide-react";
import { formatPrice } from "@/src/lib/utils";
import { addToCart } from "@/src/features/cart/actions";

export interface CarouselProduct {
  id: string;
  name: string;
  slug: string;
  price: string;
  compareAtPrice: string | null;
  volumeMl: number;
  stock: number;
  images: { id: string; url: string; altText: string | null; isPrimary: boolean }[];
}

interface BestSellersCarouselProps {
  products: CarouselProduct[];
}

function ProductCard({ product }: { product: CarouselProduct }) {
  const [wishlisted, setWishlisted] = useState(false);
  const [added, setAdded] = useState(false);
  const [isPending, startTransition] = useTransition();

  const primaryImage =
    product.images.find((img) => img.isPrimary) || product.images[0];

  const handleAdd = () => {
    if (product.stock === 0) return;
    startTransition(async () => {
      const res = await addToCart(product.id, 1);
      if (res.success) {
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
      }
    });
  };

  return (
    <div className="shrink-0 w-[210px] sm:w-[232px] lg:w-[calc(20%-13px)] lg:min-w-[205px] snap-start flex flex-col rounded-xl bg-[#FDFBF8] border border-[#EAE0D4] p-3 transition-shadow hover:shadow-lg hover:shadow-[#1A1613]/5">
      {/* Image Box */}
      <div className="relative aspect-[4/4.3] w-full rounded-lg bg-[#F4ECE1] overflow-hidden mb-3">
        <Link href={`/products/${product.slug}`} className="relative block h-full w-full">
          {primaryImage ? (
            <Image
              src={primaryImage.url}
              alt={primaryImage.altText || product.name}
              fill
              className="object-cover transition-transform duration-500 hover:scale-105"
              sizes="(max-width: 640px) 220px, 240px"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-[#8B7B6B]">
              No Image
            </div>
          )}
        </Link>

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={() => setWishlisted((w) => !w)}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-2 right-2 h-7 w-7 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-[#3A3028] hover:text-rose-500 transition-colors shadow-sm"
        >
          <Heart className={`h-3.5 w-3.5 ${wishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
        </button>
      </div>

      {/* Text & Price */}
      <div className="text-center flex flex-col flex-1 px-1">
        <Link
          href={`/products/${product.slug}`}
          className="font-serif text-[15px] font-semibold text-[#1A1613] hover:text-[#A88046] transition-colors line-clamp-1 mb-1"
        >
          {product.name}
        </Link>

        <div className="flex items-baseline justify-center gap-1.5 mb-3">
          <span className="text-xs font-bold text-[#1A1613]">
            {formatPrice(product.price)}
          </span>
          {product.compareAtPrice && (
            <span className="text-[11px] text-[#9C8D7E] line-through">
              {formatPrice(product.compareAtPrice)}
            </span>
          )}
        </div>

        {/* Add to Cart Pill Button */}
        <button
          type="button"
          onClick={handleAdd}
          disabled={isPending || product.stock === 0}
          className={`mt-auto w-full rounded-full py-2 px-4 text-xs font-semibold transition-all inline-flex items-center justify-center gap-1.5 ${
            product.stock === 0
              ? "bg-[#E8DDD0] text-[#8B7B6B] cursor-not-allowed"
              : added
              ? "bg-emerald-700 text-white"
              : "bg-[#1A1613] text-[#FAF5EF] hover:bg-[#2F2822]"
          }`}
        >
          {isPending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : added ? (
            <>
              <Check className="h-3.5 w-3.5" /> Added
            </>
          ) : product.stock === 0 ? (
            "Out of Stock"
          ) : (
            "Add to Cart"
          )}
        </button>
      </div>
    </div>
  );
}

export default function BestSellersCarousel({ products }: BestSellersCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const amount = Math.max(scrollRef.current.clientWidth * 0.7, 260);
    scrollRef.current.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });
  };

  if (products.length === 0) {
    return (
      <div className="text-center py-12 rounded-xl bg-[#FDFBF8] border border-[#E8DDD0]">
        <p className="font-serif text-lg text-[#5C4E41]">
          Our best sellers will appear here soon.
        </p>
      </div>
    );
  }

  return (
    <div className="relative group">
      {/* Left Arrow */}
      <button
        type="button"
        onClick={() => scroll("left")}
        aria-label="Scroll left"
        className="hidden sm:flex absolute -left-4 top-1/2 -translate-y-1/2 z-10 h-9 w-9 items-center justify-center rounded-full bg-[#1A1613] text-[#FAF5EF] shadow-lg hover:bg-[#3A3028] transition-colors"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {/* Scrollable Track */}
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory py-1 px-0.5"
      >
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {/* Right Arrow */}
      <button
        type="button"
        onClick={() => scroll("right")}
        aria-label="Scroll right"
        className="hidden sm:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10 h-9 w-9 items-center justify-center rounded-full bg-[#1A1613] text-[#FAF5EF] shadow-lg hover:bg-[#3A3028] transition-colors"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}

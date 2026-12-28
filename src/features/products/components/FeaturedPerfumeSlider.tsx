"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ArrowRight, Sparkles } from "lucide-react";
import { formatPrice } from "@/src/lib/utils";

export interface SliderProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: string;
  compareAtPrice: string | null;
  volumeMl: number;
  gender: string;
  fragranceNotes: any;
  images: { id: string; url: string; altText: string | null; isPrimary: boolean }[];
}

interface FeaturedPerfumeSliderProps {
  products: SliderProduct[];
}

export default function FeaturedPerfumeSlider({
  products,
}: FeaturedPerfumeSliderProps) {
  const slides = products.slice(0, 4);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (slides.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [slides.length, paused]);

  if (slides.length === 0) return null;

  const prev = () =>
    setCurrent((c) => (c - 1 + slides.length) % slides.length);
  const next = () => setCurrent((c) => (c + 1) % slides.length);

  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-[#E8DDD0] bg-[#FDFBF8] shadow-sm"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Slides Track */}
      <div
        className="flex transition-transform duration-700 ease-out"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {slides.map((product) => {
          const primaryImage =
            product.images.find((img) => img.isPrimary) || product.images[0];
          const genderLabel =
            product.gender === "MALE"
              ? "Men's"
              : product.gender === "FEMALE"
              ? "Women's"
              : "Unisex";
          const notesList =
            typeof product.fragranceNotes === "object" &&
            product.fragranceNotes !== null
              ? Object.values(product.fragranceNotes).filter(Boolean).join(" · ")
              : "";

          return (
            <div
              key={product.id}
              className="w-full shrink-0 grid grid-cols-1 md:grid-cols-12 items-center"
            >
              {/* Image Side */}
              <div className="relative md:col-span-5 aspect-[16/10] md:aspect-auto md:h-[310px] bg-[#F4ECE1] overflow-hidden">
                {primaryImage ? (
                  <Image
                    src={primaryImage.url}
                    alt={primaryImage.altText || product.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 45vw"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#8B7B6B] text-sm">
                    No Image
                  </div>
                )}
              </div>

              {/* Content Side */}
              <div className="md:col-span-7 p-5 sm:p-8 lg:p-10 flex flex-col justify-center">
                <div className="inline-flex items-center gap-2 self-start rounded-full bg-[#F4ECE1] border border-[#E8DDD0] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8E6932] mb-4">
                  <Sparkles className="h-3 w-3" />
                  <span>
                    {genderLabel} · {product.volumeMl}ml
                  </span>
                </div>

                <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#1A1613] mb-3 leading-tight">
                  {product.name}
                </h3>

                <p className="text-sm sm:text-base text-[#5C4E41] font-sans leading-relaxed line-clamp-2 mb-3">
                  {product.description}
                </p>

                {notesList && (
                  <p className="text-xs text-[#8B7B6B] font-sans mb-5 line-clamp-1">
                    <span className="font-semibold text-[#5C4E41]">Notes:</span>{" "}
                    {notesList}
                  </p>
                )}

                <div className="flex items-baseline gap-3 mb-6">
                  <span className="text-2xl font-bold text-[#1A1613]">
                    {formatPrice(product.price)}
                  </span>
                  {product.compareAtPrice && (
                    <span className="text-sm text-[#9C8D7E] line-through">
                      {formatPrice(product.compareAtPrice)}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href={`/products/${product.slug}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#1A1613] px-7 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF5EF] hover:bg-[#2F2822] transition-colors shadow-md"
                  >
                    Shop This Scent <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/products"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#DFCEB6] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#3A3028] hover:bg-[#F4ECE1] transition-colors"
                  >
                    View All
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Prev / Next Controls */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="Previous perfume"
            className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-[#1A1613]/80 text-[#FAF5EF] flex items-center justify-center hover:bg-[#1A1613] transition-colors shadow-md"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next perfume"
            className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-[#1A1613]/80 text-[#FAF5EF] flex items-center justify-center hover:bg-[#1A1613] transition-colors shadow-md"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {/* Indicator Dots */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 md:left-auto md:right-8 md:translate-x-0 flex items-center gap-2">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setCurrent(idx)}
                aria-label={`Show slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all ${
                  idx === current
                    ? "w-6 bg-[#1A1613]"
                    : "w-2 bg-[#C9B7A1] hover:bg-[#8E6932]"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

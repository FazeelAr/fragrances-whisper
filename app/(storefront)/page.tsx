import Link from "next/link";
import Image from "next/image";
import { getHomepageData } from "@/src/features/products/queries";
import BestSellersCarousel, {
  type CarouselProduct,
} from "@/src/features/products/components/BestSellersCarousel";
import FeaturedPerfumeSlider, {
  type SliderProduct,
} from "@/src/features/products/components/FeaturedPerfumeSlider";
import { THIRTY_ML_NOTE } from "@/src/lib/constants";
import {
  ArrowRight,
  Gem,
  Truck,
  ShieldCheck,
  Headphones,
  Info,
  Droplets,
} from "lucide-react";

export const revalidate = 300;

export default async function Homepage() {
  let allProductsData: any[] = [];
  let thirtyMlProductsData: any[] = [];
  let dbCategories: any[] = [];

  try {
    const data = await getHomepageData();
    allProductsData = data.featured;
    thirtyMlProductsData = data.thirtyMl;
    dbCategories = data.categories;
  } catch (error) {
    console.error("Homepage database fetch error:", error);
  }

  const categoryImageBySlug = new Map(
    dbCategories.map((c) => [c.slug, c.imageUrl as string | null])
  );

  const serializeProduct = (product: any): CarouselProduct => ({
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: product.price.toString(),
    compareAtPrice: product.compareAtPrice?.toString() ?? null,
    volumeMl: product.volumeMl,
    stock: product.stock,
    images: product.images,
  });

  const bestSellers = allProductsData.map(serializeProduct);
  const thirtyMlProducts = thirtyMlProductsData.map(serializeProduct);
  const sliderProducts: SliderProduct[] = allProductsData.slice(0, 4).map((p: any) => ({
    ...serializeProduct(p),
    description: p.description,
    gender: p.gender,
    fragranceNotes: p.fragranceNotes,
  }));

  const collectionCards = [
    {
      title: "Men's",
      subtitle: "Fragrances",
      href: "/products?gender=MALE",
      image: categoryImageBySlug.get("mens") || "/images/col-mens.jpg",
    },
    {
      title: "Women's",
      subtitle: "Fragrances",
      href: "/products?gender=FEMALE",
      image: categoryImageBySlug.get("womens") || "/images/col-womens.jpg",
    },
    {
      title: "Unisex",
      subtitle: "Fragrances",
      href: "/products?gender=UNISEX",
      image: categoryImageBySlug.get("unisex") || "/images/col-unisex.jpg",
    },
    {
      title: "Premium",
      subtitle: "Collection",
      href: "/products?sort=featured",
      image: "/images/col-premium.jpg",
    },
    {
      title: "Gift Sets",
      subtitle: "/ Tester Box",
      href: "/categories/gift-sets-tester-box",
      image:
        categoryImageBySlug.get("gift-sets-tester-box") ||
        "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=600",
    },
  ];

  const trustItems = [
    { icon: Gem, line1: "Premium Quality", line2: "Guaranteed" },
    { icon: Truck, line1: "Free Delivery", line2: "All Over Pakistan" },
    { icon: ShieldCheck, line1: "7 Days", line2: "Money-Back Warranty" },
    { icon: Headphones, line1: "Dedicated Support", line2: "" },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-[#FAF5EF]">
      {/* Hero Banner (compact width & height) */}
      <section className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6">
        <div className="relative w-full overflow-hidden rounded-2xl border border-[#E8DDD0] bg-[#E9DCCE] shadow-sm min-h-[250px] sm:min-h-[290px] lg:min-h-[340px] flex items-center">
          <Image
            src="/images/hero-banner.jpg"
            alt="Fragrances Whisper signature perfume bottle on champagne silk with burgundy roses"
            fill
            priority
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover object-left"
          />
          {/* Gentle right-side vignette so overlaid text is always crisp */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#F0E4D7]/40 to-[#EFE2D3]/90" />

          <div className="relative z-10 w-full px-5 sm:px-8 lg:px-12 py-8 sm:py-10">
            <div className="ml-auto max-w-md lg:max-w-lg text-center">
              <div className="flex items-center justify-center gap-2.5 mb-1.5">
                <span className="hidden sm:block h-px w-8 bg-[#5C4E41]/60" />
                <p className="text-[10px] sm:text-[11px] font-medium tracking-[0.26em] uppercase text-[#2A231E]">
                  Where Every Fragrance
                </p>
                <span className="hidden sm:block h-px w-8 bg-[#5C4E41]/60" />
              </div>

              <h1 className="font-script text-4xl sm:text-5xl lg:text-[62px] leading-[1.08] text-[#14110E] mb-2.5 drop-shadow-[0_1px_1px_rgba(255,255,255,0.4)]">
                Whispers a Story
              </h1>

              <p className="mx-auto max-w-sm text-xs sm:text-sm text-[#2A231E] font-serif leading-relaxed mb-5">
                Discover our luxurious collection of signature scents crafted for every mood, every moment.
              </p>

              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1A1613] px-6 py-2.5 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#FAF5EF] hover:bg-[#2F2822] transition-all shadow-md"
              >
                Shop Now <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Auto-Sliding Spotlight Perfume Slider (directly after Hero) */}
      {sliderProducts.length > 0 && (
        <section className="py-6 sm:py-8 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <FeaturedPerfumeSlider products={sliderProducts} />
          </div>
        </section>
      )}

      {/* Trust Strip */}
      <section className="w-full bg-[#FDFBF8] border-y border-[#E8DDD0]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-0 lg:divide-x lg:divide-[#E8DDD0]">
            {trustItems.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="flex items-center justify-center gap-3 px-4"
                >
                  <Icon className="h-6 w-6 text-[#1A1613] stroke-[1.5] shrink-0" />
                  <div className="text-left leading-tight">
                    <p className="text-xs sm:text-[13px] font-medium text-[#1A1613]">
                      {item.line1}
                    </p>
                    {item.line2 && (
                      <p className="text-xs sm:text-[13px] text-[#5C4E41]">
                        {item.line2}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Our Collections (5 Cards) */}
      <section id="collections" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center justify-center gap-4 mb-8">
            <span className="h-px w-12 sm:w-20 bg-[#C9B7A1]" />
            <h2 className="font-serif text-xl sm:text-2xl font-medium tracking-[0.2em] uppercase text-[#1A1613]">
              Our Collections
            </h2>
            <span className="h-px w-12 sm:w-20 bg-[#C9B7A1]" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
            {collectionCards.map((card) => (
              <Link
                key={card.title}
                href={card.href}
                className="group relative aspect-[1/1.05] overflow-hidden rounded-xl bg-[#1A1613] shadow-sm hover:shadow-xl transition-all"
              >
                <Image
                  src={card.image}
                  alt={`${card.title} ${card.subtitle}`.trim()}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#14110E]/85 via-[#14110E]/15 to-transparent" />
                <div className="absolute bottom-3.5 left-3.5 right-3.5 text-[#FAF5EF]">
                  <p className="font-serif text-base sm:text-lg leading-tight font-medium">
                    {card.title}
                  </p>
                  <p className="font-serif text-sm sm:text-[15px] leading-tight inline-flex items-center gap-1.5 text-[#EAE1D5] group-hover:text-[#D6B47C] transition-colors">
                    {card.subtitle || "Explore"}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Best Sellers Carousel */}
      <section className="py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center justify-center gap-4 mb-8">
            <span className="h-px w-12 sm:w-20 bg-[#C9B7A1]" />
            <h2 className="font-serif text-xl sm:text-2xl font-medium tracking-[0.2em] uppercase text-[#1A1613]">
              Best Sellers
            </h2>
            <span className="h-px w-12 sm:w-20 bg-[#C9B7A1]" />
          </div>

          <BestSellersCarousel products={bestSellers} />
        </div>
      </section>

      {/* Separate 30ml Section */}
      <section
        id="thirty-ml"
        className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 bg-[#F4ECE1]/60 border-y border-[#E8DDD0] mt-8"
      >
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col items-center text-center mb-8">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8E6932] mb-2">
              <Droplets className="h-3.5 w-3.5" />
              Travel &amp; Everyday Edition
            </span>

            <div className="flex items-center justify-center gap-4 mb-4">
              <span className="h-px w-10 sm:w-16 bg-[#C9B7A1]" />
              <h2 className="font-serif text-xl sm:text-2xl font-medium tracking-[0.2em] uppercase text-[#1A1613]">
                30ml Collection
              </h2>
              <span className="h-px w-10 sm:w-16 bg-[#C9B7A1]" />
            </div>

            {/* Required 30ml bottle consistency note */}
            <div className="max-w-2xl rounded-xl border border-[#DFCEB6] bg-[#FDFBF8] px-4 py-3 text-xs sm:text-sm text-[#4A3F35] flex items-center gap-2.5 shadow-xs">
              <Info className="h-4 w-4 text-[#B88B4A] shrink-0" />
              <span>{THIRTY_ML_NOTE}</span>
            </div>
          </div>

          {thirtyMlProducts.length > 0 ? (
            <BestSellersCarousel products={thirtyMlProducts} />
          ) : (
            <div className="rounded-2xl border border-dashed border-[#D5C5B2] bg-[#FDFBF8] p-8 sm:p-10 text-center max-w-2xl mx-auto">
              <Droplets className="h-8 w-8 text-[#B88B4A] mx-auto mb-3" />
              <p className="font-serif text-xl text-[#1A1613] mb-2">
                30ml Editions Coming Soon
              </p>
              <p className="text-sm text-[#5C4E41] font-sans mb-6">
                All scents in our upcoming 30ml range will be bottled in the same uniform 30ml bottle design and shape. Browse our full collection in the meantime.
              </p>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-full bg-[#1A1613] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF5EF] hover:bg-[#2F2822] transition-colors"
              >
                Explore All Fragrances <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Bottom Dark Promo Banner (separated from footer, no duplicate logo) */}
      <section className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 my-12">
        <div className="relative w-full overflow-hidden rounded-2xl bg-[#14110E] shadow-lg">
          <Image
            src="/images/col-unisex.jpg"
            alt="Luxury dark gold fragrance backdrop"
            fill
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover object-right opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#14110E] via-[#14110E]/85 to-[#1D150D]/70" />
          <div className="relative z-10 px-6 sm:px-10 lg:px-14 py-10 sm:py-12 flex flex-col sm:flex-row items-center justify-between gap-6">
            <p className="font-script text-4xl sm:text-5xl text-[#F2E7D5] text-center sm:text-left tracking-wide">
              Luxury in Every Spray
            </p>

            <Link
              href="/products"
              className="shrink-0 inline-flex items-center gap-2 rounded-md border border-[#C49B5F]/70 bg-[#14110E]/60 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF5EF] hover:bg-[#C49B5F] hover:text-[#14110E] transition-all"
            >
              Shop the Collection <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/src/lib/utils";
import {
  ShoppingBag,
  Heart,
  Loader2,
  Check,
  Compass,
  PenLine,
  X,
  ArrowRight,
  Trash2,
} from "lucide-react";
import { addToCart } from "@/src/features/cart/actions";
import { createPortal } from "react-dom";

interface ProductImage {
  id: string;
  url: string;
  altText: string | null;
  isPrimary: boolean;
}

interface FragranceNotes {
  top: string;
  middle: string;
  base: string;
}

interface ProductInteractiveProps {
  product: {
    id: string;
    name: string;
    brand: string | null;
    price: string;
    compareAtPrice: string | null;
    stock: number;
    volumeMl: number;
    gender: string;
  };
  images: ProductImage[];
  notes: FragranceNotes;
}

export default function ProductInteractive({
  product,
  images,
  notes,
}: ProductInteractiveProps) {
  const router = useRouter();
  const [selectedImage, setSelectedImage] = useState<ProductImage | null>(
    images.find((img) => img.isPrimary) || images[0] || null
  );
  const [quantity, setQuantity] = useState(1);
  const [cartError, setCartError] = useState<string | null>(null);
  const [addedToCart, setAddedToCart] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [isBuyingNow, startBuyingNow] = useTransition();
  const [wishlisted, setWishlisted] = useState(false);

  // Customization modal state
  const [isCustomizeModalOpen, setIsCustomizeModalOpen] = useState(false);
  const [customEnabled, setCustomEnabled] = useState(false);
  const [customDetails, setCustomDetails] = useState("");
  const [draftCustomText, setDraftCustomText] = useState("");

  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const isBusy = isPending || isBuyingNow;

  const handleAddToCart = () => {
    setCartError(null);
    setAddedToCart(false);
    startTransition(async () => {
      const result = await addToCart(
        product.id,
        quantity,
        customEnabled && customDetails.trim() ? customDetails.trim() : undefined
      );
      if (result.success) {
        setAddedToCart(true);
        setTimeout(() => setAddedToCart(false), 3000);
      } else {
        setCartError(result.error || "Failed to add to cart.");
      }
    });
  };

  const handleShopNow = () => {
    setCartError(null);
    startBuyingNow(async () => {
      const result = await addToCart(
        product.id,
        quantity,
        customEnabled && customDetails.trim() ? customDetails.trim() : undefined
      );
      if (result.success) {
        router.push("/checkout");
      } else {
        setCartError(result.error || "Failed to proceed to checkout.");
      }
    });
  };

  const handleCheckboxChange = (checked: boolean) => {
    if (checked) {
      setDraftCustomText(customDetails);
      setIsCustomizeModalOpen(true);
    } else {
      setCustomEnabled(false);
      setCustomDetails("");
      setDraftCustomText("");
    }
  };

  const handleSaveCustomization = () => {
    const trimmed = draftCustomText.trim();
    if (trimmed) {
      setCustomDetails(trimmed);
      setCustomEnabled(true);
    } else {
      setCustomDetails("");
      setCustomEnabled(false);
    }
    setIsCustomizeModalOpen(false);
  };

  const handleCancelCustomization = () => {
    setIsCustomizeModalOpen(false);
    if (!customDetails.trim()) {
      setCustomEnabled(false);
    }
  };

  const customizeModal = (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#14110E]/60 backdrop-blur-sm"
        onClick={handleCancelCustomization}
      />

      {/* Modal Box */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="customize-modal-title"
        className="relative w-full max-w-md rounded-2xl bg-[#FDFBF8] border border-[#E8DDD0] p-6 shadow-2xl animate-modal-in"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E8DDD0] pb-4 mb-5">
          <div>
            <h3
              id="customize-modal-title"
              className="text-xl font-serif text-[#1A1613] flex items-center gap-2"
            >
              <PenLine className="h-4 w-4 text-[#B88B4A]" />
              Customize Your Perfume
            </h3>
            <p className="text-xs text-[#7D7063] mt-1 font-sans">
              Add a custom name, engraving, or special gift message for{" "}
              <span className="font-medium text-[#3A3028]">{product.name}</span>.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCancelCustomization}
            className="p-1.5 text-[#7D7063] hover:text-[#1A1613] transition-colors"
            aria-label="Close customization dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="customization-details"
              className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#5C4E41] mb-2"
            >
              Customization Details
            </label>
            <textarea
              id="customization-details"
              rows={4}
              maxLength={500}
              value={draftCustomText}
              onChange={(e) => setDraftCustomText(e.target.value)}
              placeholder='e.g., Label Name: "Aisha", Gift Note: "Happy Anniversary!"'
              className="w-full rounded-xl border border-[#DFCEB6] bg-white px-4 py-3 text-sm text-[#1A1613] placeholder-[#A99C8E] focus:border-[#B88B4A] focus:ring-2 focus:ring-[#B88B4A]/20 focus:outline-none resize-none"
              autoFocus
            />
            <div className="mt-1.5 flex justify-between text-[11px] text-[#8B7B6B]">
              <span>Include name, date, occasion, or note</span>
              <span>{draftCustomText.length}/500</span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleCancelCustomization}
              className="rounded-full border border-[#DFCEB6] px-5 py-2.5 text-sm font-medium text-[#5C4E41] hover:bg-[#F4ECE1] transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveCustomization}
              className="rounded-full bg-[#1A1613] px-6 py-2.5 text-sm font-semibold text-[#FAF5EF] hover:bg-[#2F2822] transition-colors shadow-md"
            >
              Save Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
      {/* Product Gallery */}
      <div className="space-y-4">
        <div className="relative aspect-square w-full rounded-2xl bg-[#F4ECE1] overflow-hidden border border-[#E8DDD0]">
          {selectedImage ? (
            <Image
              src={selectedImage.url}
              alt={selectedImage.altText || product.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[#8B7B6B]">
              No Image
            </div>
          )}
        </div>

        {images.length > 1 && (
          <div className="grid grid-cols-4 gap-3">
            {images.map((img) => (
              <button
                key={img.id}
                onClick={() => setSelectedImage(img)}
                className={`relative aspect-square rounded-xl overflow-hidden bg-[#F4ECE1] border-2 transition-all ${
                  selectedImage?.id === img.id
                    ? "border-[#B88B4A] ring-1 ring-[#B88B4A]"
                    : "border-[#E8DDD0] hover:border-[#C49B5F]"
                }`}
              >
                <Image
                  src={img.url}
                  alt={img.altText || product.name}
                  fill
                  className="object-cover"
                  sizes="12vw"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product Actions & Info */}
      <div className="flex flex-col">
        <span className="text-xs font-semibold tracking-[0.18em] text-[#8B7B6B] uppercase mb-2">
          {product.brand || "Fragrances Whisper"}
        </span>
        <h1 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#1A1613] mb-4">
          {product.name}
        </h1>

        {/* Badges */}
        <div className="flex flex-wrap items-center gap-2.5 mb-6">
          <span className="inline-flex items-center rounded-full bg-[#F4ECE1] border border-[#E8DDD0] px-3 py-0.5 text-xs font-medium text-[#3A3028]">
            {product.volumeMl}ml
          </span>
          <span className="inline-flex items-center rounded-full bg-[#F4ECE1] border border-[#E8DDD0] px-3 py-0.5 text-xs font-medium text-[#3A3028]">
            {product.gender === "MALE"
              ? "Men"
              : product.gender === "FEMALE"
              ? "Women"
              : "Unisex"}
          </span>
          {isOutOfStock ? (
            <span className="inline-flex items-center rounded-full bg-red-50 border border-red-200 px-3 py-0.5 text-xs font-semibold text-red-700">
              Out of stock
            </span>
          ) : isLowStock ? (
            <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-3 py-0.5 text-xs font-semibold text-amber-800">
              Only {product.stock} left in stock
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-3 py-0.5 text-xs font-semibold text-emerald-700">
              In stock
            </span>
          )}
        </div>

        {/* Pricing */}
        <div className="flex items-baseline gap-4 mb-6">
          <span className="text-3xl font-bold text-[#1A1613]">
            {formatPrice(product.price)}
          </span>
          {product.compareAtPrice && (
            <span className="text-lg text-[#9C8D7E] line-through">
              {formatPrice(product.compareAtPrice)}
            </span>
          )}
        </div>

        {/* Customization Option */}
        {!isOutOfStock && (
          <div className="mb-6 rounded-xl border border-[#E8DDD0] bg-[#FDFBF8] p-4">
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={customEnabled}
                onChange={(e) => handleCheckboxChange(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-[#C9B7A1] accent-[#1A1613] cursor-pointer"
              />
              <div className="flex-1">
                <span className="text-sm font-semibold text-[#1A1613] flex items-center gap-1.5">
                  <PenLine className="h-3.5 w-3.5 text-[#B88B4A]" />
                  Add Customization (Name / Engraving / Gift Note)
                </span>
                <p className="text-xs text-[#7D7063] mt-0.5">
                  Check this box to enter your personalization details in a popup.
                </p>
              </div>
            </label>

            {customEnabled && customDetails && (
              <div className="mt-3 ml-7 rounded-lg bg-[#FAF5EF] border border-[#E8DDD0] px-3 py-2.5 flex items-start justify-between gap-3">
                <p className="text-xs text-[#3A3028] leading-relaxed break-words">
                  <span className="font-semibold text-[#8E6932]">Details: </span>
                  {customDetails}
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setDraftCustomText(customDetails);
                      setIsCustomizeModalOpen(true);
                    }}
                    className="text-xs font-semibold text-[#8E6932] hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomEnabled(false);
                      setCustomDetails("");
                    }}
                    className="text-[#9C8D7E] hover:text-red-600 transition-colors"
                    aria-label="Remove customization"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Quantity, Add to Cart, Shop Now */}
        {!isOutOfStock && (
          <div className="space-y-4 mb-8">
            <div className="flex items-center gap-4">
              <span className="text-sm text-[#5C4E41] font-sans">Quantity:</span>
              <div className="flex items-center rounded-full border border-[#DFCEB6] bg-[#FDFBF8]">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-1.5 text-[#3A3028] hover:bg-[#F4ECE1] rounded-l-full disabled:opacity-40 transition-colors"
                >
                  -
                </button>
                <span className="px-4 py-1 text-sm font-semibold text-[#1A1613] min-w-[2.5rem] text-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  className="px-3.5 py-1.5 text-[#3A3028] hover:bg-[#F4ECE1] rounded-r-full disabled:opacity-40 transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            {cartError && (
              <p className="text-sm text-red-600 font-sans">{cartError}</p>
            )}

            <div className="space-y-3">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={isBusy}
                  className={`flex-1 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold text-[#FAF5EF] transition-all shadow-md ${
                    addedToCart
                      ? "bg-emerald-700 hover:bg-emerald-700"
                      : "bg-[#1A1613] hover:bg-[#2E2722]"
                  } disabled:opacity-70`}
                >
                  {isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Adding...
                    </>
                  ) : addedToCart ? (
                    <>
                      <Check className="h-4 w-4" /> Added to Cart!
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" /> Add to Cart
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setWishlisted((w) => !w)}
                  aria-label="Toggle wishlist"
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-full border transition-colors ${
                    wishlisted
                      ? "border-rose-300 bg-rose-50 text-rose-500"
                      : "border-[#DFCEB6] bg-[#FDFBF8] text-[#7D7063] hover:text-rose-500 hover:border-rose-200"
                  }`}
                >
                  <Heart className={`h-5 w-5 ${wishlisted ? "fill-current" : ""}`} />
                </button>
              </div>

              {/* Shop Now -> Checkout button (per uploaded annotation) */}
              <button
                type="button"
                onClick={handleShopNow}
                disabled={isBusy}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#1A1613] bg-transparent px-6 py-3 text-sm font-semibold text-[#1A1613] hover:bg-[#1A1613] hover:text-[#FAF5EF] transition-all disabled:opacity-60"
              >
                {isBuyingNow ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Taking you to Checkout...
                  </>
                ) : (
                  <>
                    Shop Now <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Scent Profile (exchanged into this top-right spot per uploaded annotation) */}
        <div className="border-t border-[#E8DDD0] pt-6">
          <div className="rounded-2xl bg-[#FDFBF8] p-5 border border-[#E8DDD0]">
            <h3 className="text-lg font-serif text-[#1A1613] border-b border-[#E8DDD0] pb-2.5 mb-4 flex items-center gap-2">
              <Compass className="h-4 w-4 text-[#B88B4A]" />
              Scent Profile
            </h3>
            <div className="space-y-4 font-sans">
              <div>
                <span className="text-[11px] font-semibold text-[#8E6932] uppercase tracking-[0.14em] block mb-1">
                  Top Notes
                </span>
                <p className="text-[#3A3028] font-medium text-sm">{notes.top}</p>
              </div>
              <div>
                <span className="text-[11px] font-semibold text-[#8E6932] uppercase tracking-[0.14em] block mb-1">
                  Middle Notes (Heart)
                </span>
                <p className="text-[#3A3028] font-medium text-sm">{notes.middle}</p>
              </div>
              <div>
                <span className="text-[11px] font-semibold text-[#8E6932] uppercase tracking-[0.14em] block mb-1">
                  Base Notes
                </span>
                <p className="text-[#3A3028] font-medium text-sm">{notes.base}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Customization Modal Portal */}
      {isCustomizeModalOpen &&
        typeof document !== "undefined" &&
        createPortal(customizeModal, document.body)}
    </div>
  );
}

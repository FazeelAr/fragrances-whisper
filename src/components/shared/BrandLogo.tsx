import Image from "next/image";

interface BrandLogoProps {
  variant?: "dark" | "light";
  compact?: boolean;
  className?: string;
}

export default function BrandLogo({
  variant = "dark",
  compact = false,
  className = "",
}: BrandLogoProps) {
  const isLight = variant === "light";

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div
        className={`shrink-0 ${
          isLight ? "rounded-xl bg-[#F0EDE6] p-1 shadow-sm" : ""
        }`}
      >
        <Image
          src="/favicon.png"
          alt="Fragrances Whisper"
          width={compact ? 40 : 46}
          height={compact ? 40 : 46}
          className={`rounded-lg object-cover ${
            compact ? "h-9 w-9" : "h-10 w-10 sm:h-11 sm:w-11"
          }`}
          priority
        />
      </div>

      {!compact && (
        <div
          className={`flex flex-col leading-[1.08] ${
            isLight ? "text-[#FAF5EF]" : "text-[#2F2622]"
          }`}
        >
          <span className="font-serif text-[14px] sm:text-[15px] font-bold tracking-[0.16em] uppercase whitespace-nowrap">
            Fragrances
          </span>
          <span
            className={`font-serif text-[10px] sm:text-[11px] font-medium tracking-[0.28em] uppercase whitespace-nowrap ${
              isLight ? "text-[#D6B47C]" : "text-[#B08A48]"
            }`}
          >
            Whisper
          </span>
        </div>
      )}
    </div>
  );
}

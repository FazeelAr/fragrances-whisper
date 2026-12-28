"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { COLLECTION_LINKS, GIFT_SET_LINKS } from "@/src/lib/constants";

export default function CollectionsDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1 text-[13.5px] font-medium text-[#2A231E] hover:text-[#A88046] transition-colors py-2"
        aria-expanded={open}
      >
        <span>Our Collections</span>
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute left-0 top-full pt-1 w-56 z-50">
          <div className="rounded-xl bg-[#FDFBF8] border border-[#E8DDD0] shadow-xl shadow-[#1A1613]/10 py-2.5 overflow-hidden">
            {COLLECTION_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="block px-4 py-2 text-sm text-[#2A231E] hover:bg-[#F4ECE1] hover:text-[#8E6932] transition-colors font-sans"
              >
                {item.label}
              </Link>
            ))}

            <div className="my-2 border-t border-[#E8DDD0]" />

            <span className="block px-4 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8B7B6B]">
              Gift Sets
            </span>
            {GIFT_SET_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setOpen(false)}
                className="block px-4 py-2 text-sm text-[#2A231E] hover:bg-[#F4ECE1] hover:text-[#8E6932] transition-colors font-sans"
              >
                {item.label}
              </Link>
            ))}

            <div className="my-2 border-t border-[#E8DDD0]" />
            <Link
              href="/#thirty-ml"
              onClick={() => setOpen(false)}
              className="block px-4 py-2 text-sm font-medium text-[#8E6932] hover:bg-[#F4ECE1] transition-colors font-sans"
            >
              30ml Collection
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

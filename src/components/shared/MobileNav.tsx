"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, LogIn, LayoutDashboard, Gift, Droplets } from "lucide-react";
import { COLLECTION_LINKS, GIFT_SET_LINKS } from "@/src/lib/constants";
import BrandLogo from "./BrandLogo";
import { createPortal } from "react-dom";

interface MobileNavProps {
  isLoggedIn?: boolean;
  isAdmin?: boolean;
}

export default function MobileNav({ isLoggedIn, isAdmin }: MobileNavProps) {
  const [isOpen, setIsOpen] = useState(false);

  const drawerContent = (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#14110E]/55 backdrop-blur-sm"
        onClick={() => setIsOpen(false)}
      />

      {/* Slide-in Panel */}
      <div className="relative flex w-full max-w-xs flex-col h-full bg-[#FAF5EF] border-r border-[#E8DDD0] p-6 shadow-2xl animate-slide-in overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#E8DDD0] pb-4 mb-6">
          <Link href="/" onClick={() => setIsOpen(false)}>
            <BrandLogo variant="dark" compact={false} />
          </Link>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 text-[#5C4E41] hover:text-[#1A1613] transition-colors"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex flex-col gap-y-3">
          <Link
            href="/products"
            onClick={() => setIsOpen(false)}
            className="text-base font-serif font-semibold text-[#1A1613] hover:text-[#A88046] transition-colors"
          >
            Shop All Products
          </Link>

          <div className="h-px bg-[#E8DDD0] my-2" />

          <span className="text-[11px] font-semibold text-[#8B7B6B] uppercase tracking-[0.16em] block mb-1">
            Collections
          </span>
          {COLLECTION_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsOpen(false)}
              className="text-sm font-medium text-[#3A3028] hover:text-[#A88046] transition-colors py-0.5"
            >
              {item.label}
            </Link>
          ))}

          <Link
            href="/#thirty-ml"
            onClick={() => setIsOpen(false)}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#8E6932] hover:text-[#6B4E23] transition-colors py-0.5"
          >
            <Droplets className="h-3.5 w-3.5" />
            30ml Collection
          </Link>

          <div className="h-px bg-[#E8DDD0] my-2" />

          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#8B7B6B] uppercase tracking-[0.16em] mb-1">
            <Gift className="h-3.5 w-3.5 text-[#B88B4A]" />
            Gift Sets
          </span>
          {GIFT_SET_LINKS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setIsOpen(false)}
              className="text-sm font-medium text-[#3A3028] hover:text-[#A88046] transition-colors py-0.5"
            >
              {item.label}
            </Link>
          ))}

          <div className="h-px bg-[#E8DDD0] my-2" />

          <Link
            href="/#about"
            onClick={() => setIsOpen(false)}
            className="text-sm font-medium text-[#5C4E41] hover:text-[#A88046] transition-colors"
          >
            About Us
          </Link>
          <Link
            href="/#contact"
            onClick={() => setIsOpen(false)}
            className="text-sm font-medium text-[#5C4E41] hover:text-[#A88046] transition-colors"
          >
            Contact
          </Link>

          <div className="h-px bg-[#E8DDD0] my-2" />

          {isLoggedIn ? (
            isAdmin ? (
              <Link
                href="/admin"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2 text-sm font-semibold text-[#8E6932] hover:text-[#6B4E23] transition-colors"
              >
                <LayoutDashboard className="h-4 w-4" />
                Admin Dashboard
              </Link>
            ) : null
          ) : (
            <Link
              href="/login?next=/admin"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2 text-sm font-medium text-[#3A3028] hover:text-[#A88046] transition-colors"
            >
              <LogIn className="h-4 w-4" />
              Admin Login
            </Link>
          )}
        </nav>
      </div>
    </div>
  );

  return (
    <div className="md:hidden">
      <button
        onClick={() => setIsOpen(true)}
        className="p-2 -ml-2 text-[#1A1613] hover:text-[#A88046] transition-colors"
        aria-label="Open menu"
      >
        <Menu className="h-6 w-6" />
      </button>

      {isOpen && typeof document !== "undefined" && createPortal(drawerContent, document.body)}
    </div>
  );
}

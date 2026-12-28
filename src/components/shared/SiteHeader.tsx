import Link from "next/link";
import { auth } from "@/src/lib/auth";
import { Search, User, LayoutDashboard } from "lucide-react";
import MobileNav from "./MobileNav";
import CartIcon from "./CartIcon";
import AnnouncementBar from "./AnnouncementBar";
import BrandLogo from "./BrandLogo";
import CollectionsDropdown from "./CollectionsDropdown";

export default async function SiteHeader() {
  const session = await auth();
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Announcement Bar */}
      <AnnouncementBar />

      {/* Main Navigation Bar */}
      <div className="border-b border-[#E8DDD0] bg-[#FAF5EF]/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-[70px] items-center justify-between gap-4">
            {/* Logo & Mobile Menu Trigger */}
            <div className="flex lg:flex-1 items-center gap-2">
              <MobileNav isLoggedIn={!!session} isAdmin={isAdmin} />
              <Link href="/" className="hover:opacity-90 transition-opacity">
                <BrandLogo variant="dark" />
              </Link>
            </div>

            {/* Center Navigation Links */}
            <nav className="hidden md:flex items-center gap-x-7">
              <Link
                href="/"
                className="text-[13.5px] font-medium text-[#1A1613] border-b-2 border-[#B88B4A] py-1 hover:text-[#A88046] transition-colors"
              >
                Home
              </Link>
              <Link
                href="/products"
                className="text-[13.5px] font-medium text-[#2A231E] hover:text-[#A88046] transition-colors"
              >
                Shop
              </Link>
              <CollectionsDropdown />
              <Link
                href="/#about"
                className="text-[13.5px] font-medium text-[#2A231E] hover:text-[#A88046] transition-colors"
              >
                About Us
              </Link>
              <Link
                href="/#contact"
                className="text-[13.5px] font-medium text-[#2A231E] hover:text-[#A88046] transition-colors"
              >
                Contact
              </Link>
            </nav>

            {/* Right Action Icons */}
            <div className="flex flex-1 items-center justify-end gap-x-3 sm:gap-x-4">
              <Link
                href="/products"
                className="p-1.5 text-[#2A231E] hover:text-[#A88046] transition-colors"
                aria-label="Search fragrances"
                title="Search"
              >
                <Search className="h-5 w-5 stroke-[1.6]" />
              </Link>

              {session ? (
                isAdmin ? (
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#F4ECE1] text-[#6B4E23] border border-[#DFCEB6] hover:bg-[#EBDFCE] transition-colors"
                    title="Admin Dashboard"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Admin</span>
                  </Link>
                ) : (
                  <Link
                    href="/products"
                    className="p-1.5 text-[#2A231E] hover:text-[#A88046] transition-colors"
                    title="Account"
                  >
                    <User className="h-5 w-5 stroke-[1.6]" />
                  </Link>
                )
              ) : (
                <Link
                  href="/login?next=/admin"
                  className="p-1.5 text-[#2A231E] hover:text-[#A88046] transition-colors"
                  title="Admin Login"
                  aria-label="Login"
                >
                  <User className="h-5 w-5 stroke-[1.6]" />
                </Link>
              )}

              {/* Cart Icon with badge */}
              <CartIcon />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

import Link from "next/link";
import { STORE_NAME, COLLECTION_LINKS, GIFT_SET_LINKS, WHATSAPP_NUMBER, WHATSAPP_DISPLAY, SUPPORT_EMAIL } from "@/src/lib/constants";
import BrandLogo from "./BrandLogo";

export default function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer id="contact" className="bg-[#14110E] text-[#D8CEC2] border-t border-[#2B241E]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="flex flex-col gap-4">
            <Link href="/">
              <BrandLogo variant="light" />
            </Link>
            <p className="text-sm text-[#A99C8E] font-sans leading-relaxed">
              Where every fragrance whispers a story. Luxury men&apos;s, women&apos;s, and unisex scents crafted for every mood and every moment.
            </p>
          </div>

          {/* Collections Column */}
          <div>
            <h3 className="text-xs font-semibold text-[#FAF5EF] uppercase tracking-[0.18em] mb-4">
              Our Collections
            </h3>
            <ul className="space-y-2.5 text-sm text-[#A99C8E]">
              <li>
                <Link href="/products" className="hover:text-[#D6B47C] transition-colors">
                  Shop All
                </Link>
              </li>
              {COLLECTION_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-[#D6B47C] transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
              {GIFT_SET_LINKS.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="hover:text-[#D6B47C] transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/#thirty-ml" className="hover:text-[#D6B47C] transition-colors">
                  30ml Collection
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care Column */}
          <div>
            <h3 className="text-xs font-semibold text-[#FAF5EF] uppercase tracking-[0.18em] mb-4">
              Customer Support
            </h3>
            <ul className="space-y-2.5 text-sm text-[#A99C8E]">
              <li>Free Delivery All Over Pakistan</li>
              <li>7 Days Money-Back Warranty</li>
              <li>Delivery within 3–5 business days</li>
              <li>
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#D6B47C] transition-colors"
                >
                  WhatsApp Chat: {WHATSAPP_DISPLAY}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="hover:text-[#D6B47C] transition-colors"
                >
                  Email: {SUPPORT_EMAIL}
                </a>
              </li>
            </ul>
          </div>

          {/* About Column */}
          <div id="about">
            <h3 className="text-xs font-semibold text-[#FAF5EF] uppercase tracking-[0.18em] mb-4">
              About Us
            </h3>
            <p className="text-sm text-[#A99C8E] leading-relaxed">
              Based in Pakistan, {STORE_NAME} brings together refined men&apos;s, women&apos;s, and unisex fragrances made with 100% original notes and premium packaging.
            </p>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="mt-12 border-t border-[#2B241E] pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-[#7D7063]">
          <p>© {currentYear} {STORE_NAME}. All rights reserved.</p>
          <div className="flex gap-5">
            <span className="hover:text-[#D8CEC2] transition-colors">Privacy Policy</span>
            <span className="hover:text-[#D8CEC2] transition-colors">Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

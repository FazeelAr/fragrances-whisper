import { getCartItemCount } from "@/src/features/cart/queries";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";

export default async function CartIcon() {
  const itemCount = await getCartItemCount();

  return (
    <Link
      href="/cart"
      className="relative group -m-1 flex items-center p-1.5 text-[#2A231E] hover:text-[#A88046] transition-colors"
    >
      <ShoppingCart className="h-5 w-5 stroke-[1.6] flex-shrink-0" />
      <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] px-1 flex items-center justify-center rounded-full bg-[#1A1613] text-[10px] font-semibold text-[#FAF5EF]">
        {itemCount > 9 ? "9+" : itemCount}
      </span>
      <span className="sr-only">Cart ({itemCount})</span>
    </Link>
  );
}

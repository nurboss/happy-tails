"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCartStore } from "@/stores/cart-store";
import { Button } from "@/components/ui/button";

export function CartButton() {
  const totalItems = useCartStore((s) => s.totalItems());

  return (
    <Button variant="ghost" size="icon" className="relative" asChild>
      <Link href="/checkout" aria-label={`Cart, ${totalItems} items`}>
        <ShoppingBag className="size-4" />
        {totalItems > 0 && (
          <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
            {totalItems > 9 ? "9+" : totalItems}
          </span>
        )}
      </Link>
    </Button>
  );
}

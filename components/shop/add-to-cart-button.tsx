"use client";

import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import { useCartStore } from "@/stores/cart-store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AddToCartButtonProps = {
  productId: string;
  slug: string;
  name: string;
  price: number;
  imageUrl: string | null;
  stock: number;
  className?: string;
};

export function AddToCartButton({
  productId,
  slug,
  name,
  price,
  imageUrl,
  stock,
  className,
}: AddToCartButtonProps) {
  const addItem = useCartStore((s) => s.addItem);
  const [added, setAdded] = useState(false);

  if (stock <= 0) {
    return (
      <Button disabled className={className}>
        Out of stock
      </Button>
    );
  }

  return (
    <Button
      className={cn("gap-2", className)}
      onClick={() => {
        addItem({ productId, slug, name, price, imageUrl, stock });
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
      }}
    >
      <ShoppingCart className="size-4" />
      {added ? "Added to cart" : "Add to cart"}
    </Button>
  );
}

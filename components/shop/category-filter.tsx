"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import type { ProductCategory } from "@/src/generated/prisma/enums";
import { CATEGORY_LABELS, PRODUCT_CATEGORIES } from "@/lib/products";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CategoryFilter() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = searchParams.get("category");

  function hrefFor(category?: ProductCategory) {
    if (!category) return pathname;
    return `${pathname}?category=${category}`;
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant={!active ? "default" : "outline"}
        size="sm"
        asChild
      >
        <Link href={hrefFor()}>All</Link>
      </Button>
      {PRODUCT_CATEGORIES.map((category) => (
        <Button
          key={category}
          variant={active === category ? "default" : "outline"}
          size="sm"
          className={cn(active === category && "pointer-events-none")}
          asChild
        >
          <Link href={hrefFor(category)}>{CATEGORY_LABELS[category]}</Link>
        </Button>
      ))}
    </div>
  );
}

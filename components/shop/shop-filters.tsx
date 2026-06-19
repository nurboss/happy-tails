"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { ProductCategory } from "@/src/generated/prisma/enums";
import {
  CATEGORY_LABELS,
  PRODUCT_CATEGORIES,
  PRODUCT_SORT_OPTIONS,
  SORT_LABELS,
  isProductCategory,
  isProductSort,
  type ProductSort,
} from "@/lib/products";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

type ShopFiltersProps = {
  resultCount: number;
};

function buildShopHref(
  pathname: string,
  current: URLSearchParams,
  updates: Record<string, string | null | undefined>
) {
  const params = new URLSearchParams(current.toString());

  for (const [key, value] of Object.entries(updates)) {
    if (value === null || value === undefined || value === "") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
  }

  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}

export function ShopFilters({ resultCount }: ShopFiltersProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const activeCategory = searchParams.get("category");
  const activeSort = searchParams.get("sort");
  const activeQuery = searchParams.get("q") ?? "";
  const inStockOnly = searchParams.get("stock") === "in";

  const [searchInput, setSearchInput] = useState(activeQuery);

  useEffect(() => {
    setSearchInput(activeQuery);
  }, [activeQuery]);

  const pushParams = useCallback(
    (updates: Record<string, string | null | undefined>) => {
      const href = buildShopHref(pathname, searchParams, updates);
      startTransition(() => router.push(href));
    },
    [pathname, router, searchParams]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput.trim() === activeQuery.trim()) return;
      pushParams({ q: searchInput.trim() || null });
    }, 350);

    return () => clearTimeout(timer);
  }, [searchInput, activeQuery, pushParams]);

  const sortValue = activeSort && isProductSort(activeSort) ? activeSort : "name_asc";
  const hasActiveFilters =
    Boolean(activeCategory) ||
    Boolean(activeQuery.trim()) ||
    inStockOnly ||
    sortValue !== "name_asc";

  function categoryHref(category?: ProductCategory) {
    return buildShopHref(pathname, searchParams, {
      category: category ?? null,
    });
  }

  function clearAllFilters() {
    startTransition(() => router.push(pathname));
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border/60 bg-card p-4 shadow-xs">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search products…"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              className="h-10 pl-9"
              aria-label="Search products"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Select
              value={sortValue}
              onValueChange={(value: ProductSort) => pushParams({ sort: value === "name_asc" ? null : value })}
            >
              <SelectTrigger size="sm" className="h-10 min-w-[170px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent align="end">
                {PRODUCT_SORT_OPTIONS.map((option) => (
                  <SelectItem key={option} value={option}>
                    {SORT_LABELS[option]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex h-10 items-center gap-2 rounded-md border border-input px-3">
              <Checkbox
                id="in-stock-only"
                checked={inStockOnly}
                onCheckedChange={(checked) =>
                  pushParams({ stock: checked === true ? "in" : null })
                }
              />
              <Label
                htmlFor="in-stock-only"
                className="cursor-pointer text-sm font-normal whitespace-nowrap"
              >
                In stock only
              </Label>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 border-t border-border/60 pt-4">
          <SlidersHorizontal className="size-4 shrink-0 text-muted-foreground" />
          <div className="flex flex-1 gap-2 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <Button
              variant={!activeCategory ? "default" : "outline"}
              size="sm"
              className="shrink-0 rounded-full"
              asChild
            >
              <Link href={categoryHref()}>All</Link>
            </Button>
            {PRODUCT_CATEGORIES.map((category) => (
              <Button
                key={category}
                variant={activeCategory === category ? "default" : "outline"}
                size="sm"
                className={cn(
                  "shrink-0 rounded-full",
                  activeCategory === category && "pointer-events-none"
                )}
                asChild
              >
                <Link href={categoryHref(category)}>{CATEGORY_LABELS[category]}</Link>
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {resultCount} {resultCount === 1 ? "product" : "products"}
          {activeCategory && isProductCategory(activeCategory)
            ? ` in ${CATEGORY_LABELS[activeCategory]}`
            : ""}
        </p>

        {hasActiveFilters ? (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 gap-1.5 text-muted-foreground"
            onClick={clearAllFilters}
          >
            <X className="size-3.5" />
            Clear filters
          </Button>
        ) : null}
      </div>
    </div>
  );
}

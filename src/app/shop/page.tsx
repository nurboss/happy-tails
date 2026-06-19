import { Suspense } from "react";
import { ShoppingBag } from "lucide-react";
import type { Metadata } from "next";
import type { Prisma } from "@/src/generated/prisma/client";
import { ProductCard } from "@/components/shop/product-card";
import { ShopFilters } from "@/components/shop/shop-filters";
import { BRAND } from "@/lib/brand";
import prisma from "@/lib/prisma";
import {
  CATEGORY_LABELS,
  isProductCategory,
  isProductSort,
  serializeProduct,
} from "@/lib/products";

export const metadata: Metadata = {
  title: "Shop",
  description: `Browse pet food, treats, supplements, and grooming products at ${BRAND.name}, Chattogram.`,
};

type ShopPageProps = {
  searchParams: Promise<{
    category?: string;
    sort?: string;
    q?: string;
    stock?: string;
  }>;
};

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const { category, sort, q, stock } = await searchParams;

  const categoryFilter =
    category && isProductCategory(category) ? category : undefined;
  const sortFilter = sort && isProductSort(sort) ? sort : "name_asc";
  const searchQuery = q?.trim();
  const inStockOnly = stock === "in";

  const where: Prisma.ProductWhereInput = {
    isActive: true,
    ...(categoryFilter ? { category: categoryFilter } : {}),
    ...(searchQuery
      ? { name: { contains: searchQuery, mode: "insensitive" } }
      : {}),
    ...(inStockOnly ? { inventory: { quantity: { gt: 0 } } } : {}),
  };

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    sortFilter === "price_asc"
      ? { price: "asc" }
      : sortFilter === "price_desc"
        ? { price: "desc" }
        : { name: "asc" };

  const products = await prisma.product
    .findMany({
      where,
      include: {
        inventory: { select: { quantity: true } },
        images: { orderBy: { sortOrder: "asc" } },
      },
      orderBy,
    })
    .catch(() => []);

  const serialized = products.map(serializeProduct);
  const title = categoryFilter
    ? CATEGORY_LABELS[categoryFilter]
    : "All products";

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <p className="text-sm font-medium text-accent">Pet retail store</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          Shop {title.toLowerCase()}
        </h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Premium dog & cat food, treats, prescription diets, supplements, and
          grooming accessories — delivery or in-store pickup at our Chattogram branches.
        </p>
      </div>

      <Suspense fallback={<div className="mb-8 h-32 animate-pulse rounded-xl bg-muted/40" />}>
        <ShopFilters resultCount={serialized.length} />
      </Suspense>

      {serialized.length === 0 ? (
        <div className="mt-12 rounded-xl border border-dashed border-border p-12 text-center">
          <ShoppingBag className="mx-auto mb-3 size-10 text-muted-foreground" />
          <p className="text-muted-foreground">No products match your filters.</p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {serialized.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

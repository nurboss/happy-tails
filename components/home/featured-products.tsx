import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { ProductCard } from "@/components/shop/product-card";
import { Button } from "@/components/ui/button";
import type { ShopProduct } from "@/lib/products";

type FeaturedProductsProps = {
  products: ShopProduct[];
};

export function FeaturedProducts({ products }: FeaturedProductsProps) {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Featured products</h2>
            <p className="mt-2 text-muted-foreground">
              Top picks from our retail store — available for pickup or delivery.
            </p>
          </div>
          <Button variant="outline" className="gap-2" asChild>
            <Link href="/shop">
              View all
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>

        {products.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-10 text-center">
            <ShoppingBag className="mx-auto mb-3 size-8 text-muted-foreground" />
            <p className="text-muted-foreground">New products arriving soon.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

import Link from "next/link";
import { ArrowUpRight, Package } from "lucide-react";
import { AddToCartButton } from "@/components/shop/add-to-cart-button";
import { BrandImage } from "@/components/brand-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/lib/brand";
import { CATEGORY_LABELS, formatPrice, type ShopProduct } from "@/lib/products";
import { cn } from "@/lib/utils";

type ProductCardProps = {
  product: ShopProduct;
  className?: string;
};

export function ProductCard({ product, className }: ProductCardProps) {
  const outOfStock = product.stock <= 0;
  const lowStock = !outOfStock && product.stock <= 5;
  const price = Number(product.price);

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-border/60 bg-card shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-md",
        className
      )}
    >
      <Link
        href={`/shop/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-muted/20"
      >
        <BrandImage
          src={product.imageUrl ?? BRAND.assets.cover}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className={cn(
            "object-cover transition-transform duration-500 group-hover:scale-105",
            outOfStock && "opacity-60"
          )}
        />

        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/35 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        <Badge
          variant="secondary"
          className="absolute left-3 top-3 border-0 bg-background/85 text-[11px] font-medium shadow-sm backdrop-blur-sm"
        >
          {CATEGORY_LABELS[product.category]}
        </Badge>

        {outOfStock ? (
          <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-[2px]">
            <Badge variant="destructive" className="px-3 py-1 text-xs shadow-sm">
              Out of stock
            </Badge>
          </div>
        ) : lowStock ? (
          <Badge className="absolute right-3 top-3 border-0 bg-amber-500/90 text-[11px] text-white shadow-sm">
            Only {product.stock} left
          </Badge>
        ) : null}

        <span className="absolute right-3 bottom-3 inline-flex size-8 items-center justify-center rounded-full bg-background/90 text-foreground opacity-0 shadow-sm backdrop-blur-sm transition-all duration-300 group-hover:opacity-100">
          <ArrowUpRight className="size-4" />
          <span className="sr-only">View {product.name}</span>
        </span>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="space-y-1">
          <Link
            href={`/shop/${product.slug}`}
            className="line-clamp-2 text-sm font-semibold leading-snug text-foreground transition-colors hover:text-primary"
          >
            {product.name}
          </Link>
          {product.description ? (
            <p className="line-clamp-1 text-xs leading-relaxed text-muted-foreground">
              {product.description}
            </p>
          ) : null}
        </div>

        <div className="mt-auto space-y-2">
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-base font-bold tracking-tight text-foreground">
                {formatPrice(product.price)}
              </p>
              {!outOfStock && (
                <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Package className="size-3" />
                  {product.stock} in stock
                </p>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              className="shrink-0 text-muted-foreground hover:text-primary"
              asChild
            >
              <Link href={`/shop/${product.slug}`} aria-label={`View ${product.name}`}>
                <ArrowUpRight className="size-4" />
              </Link>
            </Button>
          </div>

          <AddToCartButton
            productId={product.id}
            slug={product.slug}
            name={product.name}
            price={price}
            imageUrl={product.imageUrl}
            stock={product.stock}
            className="h-8 w-full text-xs"
          />
        </div>
      </div>
    </article>
  );
}

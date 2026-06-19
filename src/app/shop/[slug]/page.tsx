import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AddToCartButton } from "@/components/shop/add-to-cart-button";
import { ProductGallery } from "@/components/shop/product-gallery";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/lib/brand";
import prisma from "@/lib/prisma";
import { CATEGORY_LABELS, formatPrice, serializeProduct } from "@/lib/products";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug, isActive: true },
    select: { name: true, description: true },
  });

  if (!product) return { title: "Product not found" };

  return {
    title: product.name,
    description: product.description ?? `Buy ${product.name} at ${BRAND.name}`,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug, isActive: true },
    include: {
      inventory: { select: { quantity: true } },
      images: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!product) notFound();

  const serialized = serializeProduct(product);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <Button variant="ghost" size="sm" className="mb-6 gap-2" asChild>
        <Link href="/shop">
          <ArrowLeft className="size-4" />
          Back to shop
        </Link>
      </Button>

      <div className="grid gap-10 lg:grid-cols-2">
        <ProductGallery images={serialized.images} alt={serialized.name} />

        <div className="space-y-6">
          <div>
            <Badge variant="secondary">{CATEGORY_LABELS[serialized.category]}</Badge>
            <h1 className="mt-3 text-3xl font-bold tracking-tight">{serialized.name}</h1>
            <p className="mt-2 text-2xl font-semibold text-primary">
              {formatPrice(serialized.price)}
            </p>
          </div>

          {serialized.description && (
            <p className="text-muted-foreground">{serialized.description}</p>
          )}

          <p className="text-sm text-muted-foreground">
            {serialized.stock > 0
              ? `${serialized.stock} available — in-store pickup or delivery`
              : "Currently out of stock"}
          </p>

          <div className="flex flex-wrap gap-3">
            <AddToCartButton
              productId={serialized.id}
              slug={serialized.slug}
              name={serialized.name}
              price={Number(serialized.price)}
              imageUrl={serialized.imageUrl}
              stock={serialized.stock}
            />
            <Button variant="outline" asChild>
              <Link href="/checkout">Go to checkout</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

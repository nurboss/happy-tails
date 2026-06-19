import { NextResponse } from "next/server";
import { InventoryPool } from "@/src/generated/prisma/enums";
import { getCurrentUser } from "@/lib/auth/session";
import {
  primaryImageUrl,
  serializeProductImages,
  syncProductImages,
  type ProductImageInput,
} from "@/lib/product-images";
import prisma from "@/lib/prisma";
import { productFormSchema } from "@/lib/validations/product";

function resolveImages(data: {
  images?: ProductImageInput[];
  imageUrl?: string;
}): ProductImageInput[] {
  if (data.images?.length) return data.images;
  if (data.imageUrl) return [{ url: data.imageUrl }];
  return [];
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const products = await prisma.product.findMany({
    include: {
      inventory: { select: { quantity: true, sku: true } },
      images: { orderBy: { sortOrder: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    products: products.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      description: p.description,
      category: p.category,
      costPrice: p.costPrice.toString(),
      price: p.price.toString(),
      imageUrl: p.imageUrl,
      images: serializeProductImages(p.images),
      isActive: p.isActive,
      quantity: p.inventory.quantity,
      sku: p.inventory.sku,
      inventoryId: p.inventoryId,
    })),
  });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = productFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const images = resolveImages(data);
  const sku = `RET-${data.slug.toUpperCase().replace(/-/g, "_").slice(0, 20)}`;

  try {
    const product = await prisma.$transaction(async (tx) => {
      const inventory = await tx.inventory.create({
        data: {
          pool: InventoryPool.RETAIL,
          name: data.name,
          sku,
          quantity: data.quantity,
          lowStockThreshold: 10,
        },
      });

      const created = await tx.product.create({
        data: {
          name: data.name,
          slug: data.slug,
          description: data.description,
          category: data.category,
          costPrice: data.costPrice.toFixed(2),
          price: data.price.toFixed(2),
          imageUrl: primaryImageUrl(images),
          isActive: data.isActive ?? true,
          inventoryId: inventory.id,
        },
        include: { inventory: true, images: true },
      });

      if (images.length > 0) {
        await syncProductImages(tx, created.id, images);
      }

      return created;
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("Create product failed:", error);
    return NextResponse.json(
      { error: "Failed to create product. Slug or SKU may already exist." },
      { status: 409 }
    );
  }
}

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import {
  primaryImageUrl,
  syncProductImages,
  type ProductImageInput,
} from "@/lib/product-images";
import prisma from "@/lib/prisma";
import { productFormSchema } from "@/lib/validations/product";

type RouteContext = { params: Promise<{ id: string }> };

function resolveImages(data: {
  images?: ProductImageInput[];
  imageUrl?: string;
}): ProductImageInput[] | undefined {
  if (data.images !== undefined) return data.images;
  if (data.imageUrl !== undefined) {
    return data.imageUrl ? [{ url: data.imageUrl }] : [];
  }
  return undefined;
}

export async function PATCH(request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = productFormSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }

  const data = parsed.data;
  const images = resolveImages(data);
  const existing = await prisma.product.findUnique({
    where: { id },
    include: { inventory: true, images: { orderBy: { sortOrder: "asc" } } },
  });

  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const product = await prisma.$transaction(async (tx) => {
    if (data.name !== undefined) {
      await tx.inventory.update({
        where: { id: existing.inventoryId },
        data: { name: data.name },
      });
    }

    let imageUrl = data.imageUrl;
    if (images !== undefined) {
      imageUrl = await syncProductImages(tx, id, images, existing.images);
    }

    return tx.product.update({
      where: { id },
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        category: data.category,
        costPrice: data.costPrice !== undefined ? data.costPrice.toFixed(2) : undefined,
        price: data.price !== undefined ? data.price.toFixed(2) : undefined,
        imageUrl: imageUrl ?? (images !== undefined ? primaryImageUrl(images) : undefined),
        isActive: data.isActive,
      },
      include: { inventory: true, images: { orderBy: { sortOrder: "asc" } } },
    });
  });

  return NextResponse.json({ product });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;

  await prisma.product.update({
    where: { id },
    data: { isActive: false },
  });

  return NextResponse.json({ ok: true });
}

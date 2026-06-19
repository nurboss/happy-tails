import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import prisma from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const items = await prisma.inventory.findMany({
    orderBy: [{ pool: "asc" }, { name: "asc" }],
    include: {
      product: {
        select: { id: true, slug: true, category: true, isActive: true },
      },
    },
  });

  return NextResponse.json({
    items: items.map((item) => ({
      id: item.id,
      pool: item.pool,
      name: item.name,
      sku: item.sku,
      quantity: item.quantity,
      lowStockThreshold: item.lowStockThreshold,
      unit: item.unit,
      costPrice: item.costPrice?.toString() ?? null,
      sellPrice: item.sellPrice?.toString() ?? null,
      product: item.product
        ? {
            id: item.product.id,
            slug: item.product.slug,
            category: item.product.category,
            isActive: item.product.isActive,
          }
        : null,
    })),
  });
}

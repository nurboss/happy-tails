import { NextResponse } from "next/server";
import { InventoryPool, InventoryTransactionReason } from "@/src/generated/prisma/enums";
import { getCurrentUser } from "@/lib/auth/session";
import prisma from "@/lib/prisma";
import { inventoryFormSchema } from "@/lib/validations/inventory";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const items = await prisma.inventory.findMany({
    where: { pool: "CLINICAL" },
    orderBy: [{ name: "asc" }],
    include: { product: { select: { id: true, slug: true } } },
  });

  return NextResponse.json({
    items: items.map((item) => ({
      id: item.id,
      pool: item.pool,
      name: item.name,
      sku: item.sku,
      description: item.description,
      quantity: item.quantity,
      lowStockThreshold: item.lowStockThreshold,
      unit: item.unit,
      costPrice: item.costPrice?.toString() ?? null,
      sellPrice: item.sellPrice?.toString() ?? null,
      hasProduct: !!item.product,
      productSlug: item.product?.slug ?? null,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    })),
  });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = inventoryFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = parsed.data;

  try {
    const item = await prisma.$transaction(async (tx) => {
      const created = await tx.inventory.create({
        data: {
          pool: InventoryPool.CLINICAL,
          name: data.name,
          sku: data.sku,
          description: data.description,
          quantity: data.quantity,
          lowStockThreshold: data.lowStockThreshold ?? 10,
          unit: data.unit ?? "unit",
          costPrice: data.costPrice?.toFixed(2),
          sellPrice: data.sellPrice?.toFixed(2),
        },
      });

      if (data.quantity > 0) {
        await tx.inventoryTransaction.create({
          data: {
            inventoryId: created.id,
            delta: data.quantity,
            reason: InventoryTransactionReason.RESTOCK,
          },
        });
      }

      return created;
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create item. SKU may already exist." },
      { status: 409 }
    );
  }
}

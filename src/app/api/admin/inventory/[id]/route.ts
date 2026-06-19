import { NextResponse } from "next/server";
import { InventoryTransactionReason } from "@/src/generated/prisma/enums";
import { getCurrentUser } from "@/lib/auth/session";
import prisma from "@/lib/prisma";
import { inventoryPatchSchema } from "@/lib/validations/inventory";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = inventoryPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }

  const existing = await prisma.inventory.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const data = parsed.data;
  const { quantityDelta, adjustReason, ...fields } = data;

  try {
    const item = await prisma.$transaction(async (tx) => {
      let newQuantity = existing.quantity;

      if (quantityDelta !== undefined && quantityDelta !== 0) {
        newQuantity = existing.quantity + quantityDelta;
        if (newQuantity < 0) {
          throw new Error("INSUFFICIENT_STOCK");
        }
        await tx.inventoryTransaction.create({
          data: {
            inventoryId: id,
            delta: quantityDelta,
            reason:
              adjustReason === "ADJUSTMENT"
                ? InventoryTransactionReason.ADJUSTMENT
                : InventoryTransactionReason.RESTOCK,
          },
        });
      } else if (fields.quantity !== undefined) {
        newQuantity = fields.quantity;
      }

      return tx.inventory.update({
        where: { id },
        data: {
          pool: fields.pool,
          name: fields.name,
          sku: fields.sku,
          description: fields.description,
          lowStockThreshold: fields.lowStockThreshold,
          unit: fields.unit,
          quantity: newQuantity,
          costPrice:
            fields.costPrice !== undefined ? fields.costPrice.toFixed(2) : undefined,
          sellPrice:
            fields.sellPrice !== undefined ? fields.sellPrice.toFixed(2) : undefined,
        },
      });
    });

    return NextResponse.json({ item });
  } catch (error) {
    if (error instanceof Error && error.message === "INSUFFICIENT_STOCK") {
      return NextResponse.json({ error: "Quantity cannot go below zero" }, { status: 400 });
    }
    return NextResponse.json({ error: "Update failed. SKU may already exist." }, { status: 409 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;

  const existing = await prisma.inventory.findUnique({
    where: { id },
    include: {
      product: { select: { id: true } },
      _count: { select: { prescriptionItems: true } },
    },
  });

  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (existing.product) {
    return NextResponse.json(
      { error: "Cannot delete inventory linked to a shop product. Remove the product first." },
      { status: 409 }
    );
  }

  if (existing._count.prescriptionItems > 0) {
    return NextResponse.json(
      { error: "Cannot delete inventory used in prescriptions." },
      { status: 409 }
    );
  }

  await prisma.inventory.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

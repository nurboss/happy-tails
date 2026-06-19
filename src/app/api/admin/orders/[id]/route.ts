import { NextResponse } from "next/server";
import {
  InventoryTransactionReason,
  OrderStatus,
} from "@/src/generated/prisma/enums";
import { getCurrentUser } from "@/lib/auth/session";
import prisma from "@/lib/prisma";
import { orderPatchSchema } from "@/lib/validations/order";


type RouteContext = { params: Promise<{ id: string }> };

async function fetchOrder(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: {
      customer: { select: { id: true, name: true, email: true, phone: true } },
      orderItems: {
        include: {
          product: {
            select: { id: true, name: true, slug: true, inventoryId: true },
          },
          inventory: {
            select: { id: true, name: true, sku: true },
          },
        },
      },
    },
  });
}

function serializeOrder(order: NonNullable<Awaited<ReturnType<typeof fetchOrder>>>) {
  if (!order) return null;
  return {
    id: order.id,
    status: order.status,
    total: order.total.toString(),
    paymentMethod: order.paymentMethod,
    shippingName: order.shippingName,
    shippingPhone: order.shippingPhone,
    shippingAddress: order.shippingAddress,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    customer: order.customer,
    items: order.orderItems.map((item) => ({
      id: item.id,
      productId: item.productId,
      inventoryId: item.inventoryId ?? item.product?.inventoryId ?? null,
      productName: item.itemName || item.product?.name || item.inventory?.name || "Item",
      productSlug: item.product?.slug ?? null,
      quantity: item.quantity,
      unitPrice: item.unitPrice.toString(),
    })),
  };
}

export async function GET(_request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const order = await fetchOrder(id);
  if (!order) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ order: serializeOrder(order) });
}

export async function PATCH(request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = orderPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }

  const existing = await fetchOrder(id);
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const data = parsed.data;
  const inventoryItems = existing.orderItems.map((item) => ({
    inventoryId: item.inventoryId ?? item.product?.inventoryId,
    quantity: item.quantity,
  })).filter((item): item is { inventoryId: string; quantity: number } => !!item.inventoryId);

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const previousStatus = existing.status;
      const nextStatus = data.status as OrderStatus;

      if (nextStatus === OrderStatus.CANCELLED && previousStatus !== OrderStatus.CANCELLED) {
        for (const item of inventoryItems) {
          await tx.inventory.update({
            where: { id: item.inventoryId },
            data: { quantity: { increment: item.quantity } },
          });
          await tx.inventoryTransaction.create({
            data: {
              inventoryId: item.inventoryId,
              delta: item.quantity,
              reason: InventoryTransactionReason.RESTOCK,
              referenceId: id,
            },
          });
        }
      }

      if (previousStatus === OrderStatus.CANCELLED && nextStatus !== OrderStatus.CANCELLED) {
        for (const item of inventoryItems) {
          const inventory = await tx.inventory.findUnique({
            where: { id: item.inventoryId },
            select: { quantity: true },
          });
          if (!inventory || inventory.quantity < item.quantity) {
            throw new Error("INSUFFICIENT_STOCK");
          }
          await tx.inventory.update({
            where: { id: item.inventoryId },
            data: { quantity: { decrement: item.quantity } },
          });
          await tx.inventoryTransaction.create({
            data: {
              inventoryId: item.inventoryId,
              delta: -item.quantity,
              reason: InventoryTransactionReason.RETAIL_SALE,
              referenceId: id,
            },
          });
        }
      }

      return tx.order.update({
        where: { id },
        data: {
          status: nextStatus,
          shippingName: data.shippingName,
          shippingPhone: data.shippingPhone,
          shippingAddress: data.shippingAddress,
        },
        include: {
          customer: { select: { id: true, name: true, email: true, phone: true } },
          orderItems: {
            include: {
              product: {
                select: { id: true, name: true, slug: true, inventoryId: true },
              },
              inventory: {
                select: { id: true, name: true, sku: true },
              },
            },
          },
        },
      });
    });

    return NextResponse.json({ order: serializeOrder(updated) });
  } catch (error) {
    if (error instanceof Error && error.message === "INSUFFICIENT_STOCK") {
      return NextResponse.json(
        { error: "Insufficient stock to reactivate this order." },
        { status: 409 }
      );
    }
    throw error;
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const existing = await fetchOrder(id);
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (existing.status !== OrderStatus.CANCELLED) {
    return NextResponse.json(
      { error: "Only cancelled orders can be deleted. Cancel the order first." },
      { status: 409 }
    );
  }

  await prisma.order.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import prisma from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const orders = await prisma.order.findMany({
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
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({
    orders: orders.map((order) => ({
      id: order.id,
      status: order.status,
      channel: order.channel,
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
        inventoryId: item.inventoryId,
        productName: item.itemName || item.product?.name || item.inventory?.name || "Item",
        productSlug: item.product?.slug ?? null,
        itemType: item.inventoryId ? "medicine" : "product",
        quantity: item.quantity,
        unitPrice: item.unitPrice.toString(),
      })),
    })),
  });
}

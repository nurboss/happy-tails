import { NextResponse } from "next/server";
import {
  InventoryTransactionReason,
  OrderStatus,
} from "@/src/generated/prisma/enums";
import prisma from "@/lib/prisma";
import { orderRequestSchema } from "@/lib/validations/checkout";

const GUEST_PASSWORD_HASH = "$2b$10$guest.checkout.placeholder.hash.not.for.login";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = orderRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid order data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { name, email, phone, address, paymentMethod, items } = parsed.data;
    const productIds = items.map((i) => i.productId);

    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
      include: { inventory: true },
    });

    if (products.length !== items.length) {
      return NextResponse.json(
        { error: "One or more products are unavailable." },
        { status: 400 }
      );
    }

    const productMap = new Map(products.map((p) => [p.id, p]));
    let total = 0;

    for (const item of items) {
      const product = productMap.get(item.productId);
      if (!product) {
        return NextResponse.json(
          { error: "Product not found." },
          { status: 400 }
        );
      }
      if (product.inventory.quantity < item.quantity) {
        return NextResponse.json(
          {
            error: `Insufficient stock for "${product.name}". Only ${product.inventory.quantity} available.`,
          },
          { status: 409 }
        );
      }
      total += Number(product.price) * item.quantity;
    }

    const order = await prisma.$transaction(async (tx) => {
      const customer = await tx.user.upsert({
        where: { email: email.toLowerCase() },
        update: { name, phone },
        create: {
          email: email.toLowerCase(),
          name,
          phone,
          passwordHash: GUEST_PASSWORD_HASH,
          role: "CUSTOMER",
        },
      });

      const created = await tx.order.create({
        data: {
          customerId: customer.id,
          status: OrderStatus.PENDING,
          total: total.toFixed(2),
          paymentMethod,
          shippingName: name,
          shippingPhone: phone,
          shippingAddress: address,
          orderItems: {
            create: items.map((item) => {
              const product = productMap.get(item.productId)!;
              return {
                productId: item.productId,
                itemName: product.name,
                quantity: item.quantity,
                unitPrice: product.price,
              };
            }),
          },
        },
        select: { id: true },
      });

      for (const item of items) {
        const product = productMap.get(item.productId)!;
        const updated = await tx.inventory.update({
          where: { id: product.inventoryId },
          data: { quantity: { decrement: item.quantity } },
        });

        await tx.inventoryTransaction.create({
          data: {
            inventoryId: product.inventoryId,
            delta: -item.quantity,
            reason: InventoryTransactionReason.RETAIL_SALE,
            referenceId: created.id,
          },
        });

        if (updated.quantity < 0) {
          throw new Error("STOCK_UNDERFLOW");
        }
      }

      return created;
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "STOCK_UNDERFLOW") {
      return NextResponse.json(
        { error: "Insufficient stock. Please refresh and try again." },
        { status: 409 }
      );
    }
    console.error("Order creation failed:", error);
    return NextResponse.json(
      { error: "Failed to place order. Please try again." },
      { status: 500 }
    );
  }
}

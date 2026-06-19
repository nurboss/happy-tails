import { NextResponse } from "next/server";
import {
  InventoryTransactionReason,
  OrderChannel,
  OrderStatus,
} from "@/src/generated/prisma/enums";
import { getCurrentUser } from "@/lib/auth/session";
import prisma from "@/lib/prisma";
import { posSaleSchema } from "@/lib/validations/pos-sale";

const GUEST_PASSWORD_HASH = "$2b$10$guest.checkout.placeholder.hash.not.for.login";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || !["SALES", "ADMIN"].includes(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = posSaleSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid sale data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { customerName, customerPhone, paymentMethod, items } = parsed.data;

    const productIds = items.filter((i) => i.productId).map((i) => i.productId!);
    const inventoryIds = items.filter((i) => i.inventoryId).map((i) => i.inventoryId!);

    const [products, medicines] = await Promise.all([
      productIds.length
        ? prisma.product.findMany({
            where: { id: { in: productIds }, isActive: true },
            include: { inventory: true },
          })
        : [],
      inventoryIds.length
        ? prisma.inventory.findMany({
            where: {
              id: { in: inventoryIds },
              pool: "CLINICAL",
              sellPrice: { not: null },
            },
          })
        : [],
    ]);

    const productMap = new Map(products.map((p) => [p.id, p]));
    const medicineMap = new Map(medicines.map((m) => [m.id, m]));

    let total = 0;
    const lineItems: {
      productId?: string;
      inventoryId?: string;
      itemName: string;
      quantity: number;
      unitPrice: string;
      stockInventoryId: string;
    }[] = [];

    for (const item of items) {
      if (item.productId) {
        const product = productMap.get(item.productId);
        if (!product) {
          return NextResponse.json({ error: "Product unavailable." }, { status: 400 });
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
        lineItems.push({
          productId: product.id,
          itemName: product.name,
          quantity: item.quantity,
          unitPrice: product.price.toString(),
          stockInventoryId: product.inventoryId,
        });
      } else if (item.inventoryId) {
        const medicine = medicineMap.get(item.inventoryId);
        if (!medicine || !medicine.sellPrice) {
          return NextResponse.json({ error: "Medicine unavailable." }, { status: 400 });
        }
        if (medicine.quantity < item.quantity) {
          return NextResponse.json(
            {
              error: `Insufficient stock for "${medicine.name}". Only ${medicine.quantity} available.`,
            },
            { status: 409 }
          );
        }
        total += Number(medicine.sellPrice) * item.quantity;
        lineItems.push({
          inventoryId: medicine.id,
          itemName: medicine.name,
          quantity: item.quantity,
          unitPrice: medicine.sellPrice.toString(),
          stockInventoryId: medicine.id,
        });
      }
    }

    const order = await prisma.$transaction(async (tx) => {
      const walkInEmail = `walkin+${customerPhone.replace(/\D/g, "")}@happytails.local`;

      const customer = await tx.user.upsert({
        where: { email: walkInEmail },
        update: { name: customerName, phone: customerPhone },
        create: {
          email: walkInEmail,
          name: customerName,
          phone: customerPhone,
          passwordHash: GUEST_PASSWORD_HASH,
          role: "CUSTOMER",
        },
      });

      const created = await tx.order.create({
        data: {
          customerId: customer.id,
          status: OrderStatus.CONFIRMED,
          channel: OrderChannel.IN_STORE,
          total: total.toFixed(2),
          paymentMethod,
          shippingName: customerName,
          shippingPhone: customerPhone,
          shippingAddress: "In-store pickup — Happy Tails",
          orderItems: {
            create: lineItems.map((line) => ({
              productId: line.productId,
              inventoryId: line.inventoryId,
              itemName: line.itemName,
              quantity: line.quantity,
              unitPrice: line.unitPrice,
            })),
          },
        },
        select: { id: true, total: true },
      });

      for (const line of lineItems) {
        const updated = await tx.inventory.update({
          where: { id: line.stockInventoryId },
          data: { quantity: { decrement: line.quantity } },
        });

        await tx.inventoryTransaction.create({
          data: {
            inventoryId: line.stockInventoryId,
            delta: -line.quantity,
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
    console.error("POS sale failed:", error);
    return NextResponse.json({ error: "Failed to record sale." }, { status: 500 });
  }
}

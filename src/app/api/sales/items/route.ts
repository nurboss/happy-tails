import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import prisma from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || !["SALES", "ADMIN"].includes(user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [products, medicines] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true, inventory: { quantity: { gt: 0 } } },
      include: { inventory: { select: { quantity: true } } },
      orderBy: { name: "asc" },
    }),
    prisma.inventory.findMany({
      where: {
        pool: "CLINICAL",
        quantity: { gt: 0 },
        sellPrice: { not: null },
      },
      orderBy: { name: "asc" },
    }),
  ]);

  return NextResponse.json({
    products: products.map((p) => ({
      id: p.id,
      type: "product" as const,
      name: p.name,
      sellPrice: p.price.toString(),
      costPrice: p.costPrice.toString(),
      stock: p.inventory.quantity,
      category: p.category,
    })),
    medicines: medicines.map((m) => ({
      id: m.id,
      type: "medicine" as const,
      name: m.name,
      sku: m.sku,
      sellPrice: m.sellPrice!.toString(),
      costPrice: m.costPrice?.toString() ?? null,
      stock: m.quantity,
      unit: m.unit,
    })),
  });
}

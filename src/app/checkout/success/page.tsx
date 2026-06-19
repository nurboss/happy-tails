import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Home, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import prisma from "@/lib/prisma";
import { formatPrice } from "@/lib/products";

export const metadata: Metadata = {
  title: "Order Confirmed",
};

type PageProps = {
  searchParams: Promise<{ id?: string }>;
};

export default async function CheckoutSuccessPage({ searchParams }: PageProps) {
  const { id } = await searchParams;
  if (!id) notFound();

  const order = await prisma.order.findUnique({
    where: { id },
    select: {
      id: true,
      total: true,
      status: true,
      paymentMethod: true,
      shippingName: true,
      shippingAddress: true,
      orderItems: {
        select: {
          quantity: true,
          unitPrice: true,
          itemName: true,
          product: { select: { name: true } },
        },
      },
    },
  });

  if (!order) notFound();

  const paymentLabel =
    order.paymentMethod === "CASH_ON_DELIVERY"
      ? "Cash on delivery"
      : "Mobile wallet";

  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
      <div className="rounded-2xl border border-border/60 bg-card p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-accent/15 text-accent">
          <CheckCircle2 className="size-8" />
        </div>
        <h1 className="text-2xl font-bold">Order placed!</h1>
        <p className="mt-2 text-muted-foreground">
          Thank you, {order.shippingName}. Your order is{" "}
          <span className="font-medium text-foreground">
            {order.status.toLowerCase()}
          </span>
          .
        </p>

        <dl className="mt-8 space-y-3 rounded-xl bg-muted/40 p-5 text-left text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Total</dt>
            <dd className="font-medium">{formatPrice(order.total.toString())}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Payment</dt>
            <dd className="font-medium">{paymentLabel}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Deliver to</dt>
            <dd className="max-w-[60%] text-right">{order.shippingAddress}</dd>
          </div>
          <div>
            <dt className="mb-2 text-muted-foreground">Items</dt>
            <dd className="space-y-1">
              {order.orderItems.map((item, index) => (
                <p key={index}>
                  {(item.itemName || item.product?.name || "Item")} × {item.quantity} —{" "}
                  {formatPrice(Number(item.unitPrice) * item.quantity)}
                </p>
              ))}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Reference</dt>
            <dd className="font-mono text-xs">{order.id.slice(0, 8).toUpperCase()}</dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button variant="outline" className="gap-2" asChild>
            <Link href="/">
              <Home className="size-4" />
              Home
            </Link>
          </Button>
          <Button className="gap-2" asChild>
            <Link href="/shop">
              <ShoppingBag className="size-4" />
              Continue shopping
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

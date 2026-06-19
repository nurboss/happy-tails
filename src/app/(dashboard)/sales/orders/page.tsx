import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import prisma from "@/lib/prisma";
import { formatPrice } from "@/lib/products";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type SalesOrdersPageProps = {
  searchParams: Promise<{ q?: string; status?: string; channel?: string }>;
};

export default async function SalesOrdersPage({ searchParams }: SalesOrdersPageProps) {
  await requireUser(["SALES", "ADMIN"]);
  const { q, status, channel } = await searchParams;
  const query = q?.trim();

  const orders = await prisma.order.findMany({
    where: {
      ...(query
        ? {
            OR: [
              { shippingName: { contains: query, mode: "insensitive" } },
              { shippingPhone: { contains: query } },
              { id: { contains: query, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(status && status !== "all" ? { status: status as never } : {}),
      ...(channel && channel !== "all" ? { channel: channel as never } : {}),
    },
    include: {
      customer: { select: { name: true, phone: true } },
      orderItems: {
        include: {
          product: { select: { name: true } },
          inventory: { select: { name: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div>
      <h1 className="text-2xl font-bold">Order fulfillment</h1>
      <p className="mt-1 text-muted-foreground">Online and in-store orders for pickup and delivery.</p>

      <form className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap" action="/sales/orders">
        <input
          name="q"
          defaultValue={query}
          placeholder="Search customer, phone, or order ID…"
          className="h-9 min-w-[200px] flex-1 rounded-md border border-input bg-transparent px-3 text-sm"
        />
        <select
          name="status"
          defaultValue={status ?? "all"}
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
        >
          <option value="all">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="PROCESSING">Processing</option>
          <option value="SHIPPED">Shipped</option>
          <option value="DELIVERED">Delivered</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
        <select
          name="channel"
          defaultValue={channel ?? "all"}
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
        >
          <option value="all">All channels</option>
          <option value="ONLINE">Online</option>
          <option value="IN_STORE">In-store</option>
        </select>
        <Button type="submit" variant="secondary">
          Filter
        </Button>
      </form>

      <div className="mt-6 overflow-hidden rounded-xl border border-border/60">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Channel</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No orders found.
                </TableCell>
              </TableRow>
            ) : (
              orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    <div>{order.shippingName}</div>
                    <div className="text-xs text-muted-foreground">{order.shippingPhone}</div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {order.orderItems
                      .map((i) => {
                        const name =
                          i.itemName || i.product?.name || i.inventory?.name || "Item";
                        return `${name}×${i.quantity}`;
                      })
                      .join(", ")}
                  </TableCell>
                  <TableCell>{formatPrice(order.total.toString())}</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {order.channel === "IN_STORE" ? "In-store" : "Online"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge>{order.status}</Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

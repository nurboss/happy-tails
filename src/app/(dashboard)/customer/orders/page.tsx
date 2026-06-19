import { requireUser } from "@/lib/auth/session";
import prisma from "@/lib/prisma";
import { formatPrice } from "@/lib/products";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type CustomerOrdersPageProps = {
  searchParams: Promise<{ q?: string; status?: string }>;
};

export default async function CustomerOrdersPage({ searchParams }: CustomerOrdersPageProps) {
  const user = await requireUser(["CUSTOMER"]);
  const { q, status } = await searchParams;
  const query = q?.trim();

  const orders = await prisma.order.findMany({
    where: {
      customerId: user.id,
      ...(query
        ? {
            OR: [
              { id: { contains: query, mode: "insensitive" } },
              { orderItems: { some: { itemName: { contains: query, mode: "insensitive" } } } },
            ],
          }
        : {}),
      ...(status && status !== "all" ? { status: status as never } : {}),
    },
    include: {
      orderItems: {
        include: {
          product: { select: { name: true } },
          inventory: { select: { name: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold">My orders</h1>
      <p className="mt-1 text-muted-foreground">Track your online and in-store purchases.</p>

      <form className="mt-6 flex flex-col gap-3 sm:flex-row" action="/customer/orders">
        <input
          name="q"
          defaultValue={query}
          placeholder="Search order ID or item…"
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
        <Button type="submit" variant="secondary">
          Filter
        </Button>
      </form>

      {orders.length === 0 ? (
        <p className="mt-8 text-muted-foreground">No orders found.</p>
      ) : (
        <ul className="mt-8 space-y-4">
          {orders.map((order) => (
            <li key={order.id} className="rounded-xl border border-border/60 bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs text-muted-foreground">
                  {order.id.slice(0, 8).toUpperCase()}
                </span>
                <Badge>{order.status}</Badge>
                <span className="font-semibold">{formatPrice(order.total.toString())}</span>
              </div>
              <ul className="mt-3 text-sm text-muted-foreground">
                {order.orderItems.map((item) => {
                  const name =
                    item.itemName || item.product?.name || item.inventory?.name || "Item";
                  return (
                    <li key={item.id}>
                      {name} × {item.quantity}
                    </li>
                  );
                })}
              </ul>
              <p className="mt-2 text-xs text-muted-foreground">
                {new Intl.DateTimeFormat("en-BD", { dateStyle: "medium" }).format(order.createdAt)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

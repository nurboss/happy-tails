import { OrdersManager } from "@/components/admin/orders-manager";

export default function AdminOrdersPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Orders</h1>
      <p className="mt-1 text-muted-foreground">
        Manage shop orders, fulfillment status, and shipping details.
      </p>
      <div className="mt-6">
        <OrdersManager />
      </div>
    </div>
  );
}

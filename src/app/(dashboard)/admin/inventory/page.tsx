import { StockInventoryManager } from "@/components/admin/stock-inventory-manager";

export default function AdminInventoryPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Inventory</h1>
      <p className="mt-1 text-muted-foreground">
        Monitor stock levels, review low-stock alerts, and restock clinic medicines and store products.
      </p>
      <div className="mt-6">
        <StockInventoryManager />
      </div>
    </div>
  );
}

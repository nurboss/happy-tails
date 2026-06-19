import { PosSalesManager } from "@/components/sales/pos-sales-manager";

export default function SalesPosPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Store sales</h1>
      <p className="mt-1 text-muted-foreground">
        Sell store products and clinic medicines to walk-in customers.
      </p>
      <div className="mt-6">
        <PosSalesManager />
      </div>
    </div>
  );
}

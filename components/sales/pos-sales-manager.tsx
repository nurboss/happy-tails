"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { DashboardFilters } from "@/components/dashboard/dashboard-filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatPrice } from "@/lib/products";
import { matchesSearch } from "@/lib/dashboard-filters";

type SellableProduct = {
  id: string;
  type: "product";
  name: string;
  sellPrice: string;
  stock: number;
  category: string;
};

type SellableMedicine = {
  id: string;
  type: "medicine";
  name: string;
  sku: string;
  sellPrice: string;
  stock: number;
  unit: string;
};

type SellableItem = SellableProduct | SellableMedicine;

type CartLine = {
  key: string;
  productId?: string;
  inventoryId?: string;
  name: string;
  type: "product" | "medicine";
  sellPrice: number;
  quantity: number;
  stock: number;
};

export function PosSalesManager() {
  const [products, setProducts] = useState<SellableProduct[]>([]);
  const [medicines, setMedicines] = useState<SellableMedicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"CASH_ON_DELIVERY" | "MOBILE_WALLET">(
    "CASH_ON_DELIVERY"
  );
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/sales/items");
    const data = await res.json();
    if (res.ok) {
      setProducts(data.products);
      setMedicines(data.medicines);
    } else {
      toast.error("Failed to load items");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const catalog: SellableItem[] = useMemo(
    () => [...products, ...medicines],
    [products, medicines]
  );

  const filteredCatalog = useMemo(() => {
    return catalog.filter((item) => {
      if (typeFilter !== "all" && item.type !== typeFilter) return false;
      const fields =
        item.type === "product"
          ? [item.name, item.category]
          : [item.name, item.sku];
      return matchesSearch(search, fields);
    });
  }, [catalog, search, typeFilter]);

  function addToCart(item: SellableItem) {
    const key = item.type === "product" ? `p-${item.id}` : `m-${item.id}`;
    setCart((prev) => {
      const existing = prev.find((l) => l.key === key);
      if (existing) {
        if (existing.quantity >= item.stock) {
          toast.error("Not enough stock");
          return prev;
        }
        return prev.map((l) =>
          l.key === key ? { ...l, quantity: l.quantity + 1 } : l
        );
      }
      return [
        ...prev,
        {
          key,
          productId: item.type === "product" ? item.id : undefined,
          inventoryId: item.type === "medicine" ? item.id : undefined,
          name: item.name,
          type: item.type,
          sellPrice: Number(item.sellPrice),
          quantity: 1,
          stock: item.stock,
        },
      ];
    });
  }

  function updateQty(key: string, delta: number) {
    setCart((prev) =>
      prev
        .map((l) => {
          if (l.key !== key) return l;
          const next = l.quantity + delta;
          if (next < 1) return null;
          if (next > l.stock) {
            toast.error("Not enough stock");
            return l;
          }
          return { ...l, quantity: next };
        })
        .filter(Boolean) as CartLine[]
    );
  }

  function removeLine(key: string) {
    setCart((prev) => prev.filter((l) => l.key !== key));
  }

  const cartTotal = cart.reduce((sum, l) => sum + l.sellPrice * l.quantity, 0);

  async function completeSale() {
    if (!customerName.trim() || !customerPhone.trim()) {
      toast.error("Enter customer name and phone");
      return;
    }
    if (cart.length === 0) {
      toast.error("Add items to the cart");
      return;
    }

    setSubmitting(true);
    const res = await fetch("/api/sales/pos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName,
        customerPhone,
        paymentMethod,
        items: cart.map((l) => ({
          productId: l.productId,
          inventoryId: l.inventoryId,
          quantity: l.quantity,
        })),
      }),
    });
    const data = await res.json();
    setSubmitting(false);

    if (res.ok) {
      toast.success(`Sale recorded — ${formatPrice(data.order.total)}`);
      setCart([]);
      setCustomerName("");
      setCustomerPhone("");
      load();
    } else {
      toast.error(data.error ?? "Sale failed");
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="lg:col-span-3">
        <DashboardFilters
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search products or medicines…"
          filters={[
            {
              key: "type",
              label: "Type",
              value: typeFilter,
              onChange: setTypeFilter,
              options: [
                { value: "all", label: "All items" },
                { value: "product", label: "Store products" },
                { value: "medicine", label: "Medicines" },
              ],
            },
          ]}
        />

        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead className="w-20" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    Loading…
                  </TableCell>
                </TableRow>
              ) : filteredCatalog.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No items available.
                  </TableCell>
                </TableRow>
              ) : (
                filteredCatalog.map((item) => (
                  <TableRow key={`${item.type}-${item.id}`}>
                    <TableCell>
                      <div className="font-medium">{item.name}</div>
                      {item.type === "medicine" && (
                        <div className="text-xs text-muted-foreground">{item.sku}</div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={item.type === "medicine" ? "default" : "secondary"}>
                        {item.type === "medicine" ? "Medicine" : "Product"}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatPrice(item.sellPrice)}</TableCell>
                    <TableCell>{item.stock}</TableCell>
                    <TableCell>
                      <Button size="sm" variant="outline" onClick={() => addToCart(item)}>
                        <Plus className="size-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="rounded-xl border p-4">
          <div className="mb-4 flex items-center gap-2">
            <ShoppingCart className="size-5" />
            <h2 className="font-semibold">Current sale</h2>
          </div>

          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Customer name</Label>
              <Input
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Walk-in customer"
              />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
              />
            </div>
            <div className="space-y-2">
              <Label>Payment</Label>
              <Select
                value={paymentMethod}
                onValueChange={(v) =>
                  setPaymentMethod(v as "CASH_ON_DELIVERY" | "MOBILE_WALLET")
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CASH_ON_DELIVERY">Cash</SelectItem>
                  <SelectItem value="MOBILE_WALLET">Mobile wallet</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {cart.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">Cart is empty.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {cart.map((line) => (
                <li
                  key={line.key}
                  className="flex items-center justify-between gap-2 rounded-md bg-muted/50 px-3 py-2 text-sm"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{line.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {formatPrice(line.sellPrice)} each
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="size-7"
                      onClick={() => updateQty(line.key, -1)}
                    >
                      <Minus className="size-3" />
                    </Button>
                    <span className="w-6 text-center">{line.quantity}</span>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="size-7"
                      onClick={() => updateQty(line.key, 1)}
                    >
                      <Plus className="size-3" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="size-7 text-destructive"
                      onClick={() => removeLine(line.key)}
                    >
                      <Trash2 className="size-3" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 flex items-center justify-between border-t pt-4 font-semibold">
            <span>Total</span>
            <span>{formatPrice(cartTotal)}</span>
          </div>

          <Button
            className="mt-4 w-full"
            disabled={submitting || cart.length === 0}
            onClick={completeSale}
          >
            {submitting ? "Processing…" : "Complete sale"}
          </Button>
        </div>
      </div>
    </div>
  );
}

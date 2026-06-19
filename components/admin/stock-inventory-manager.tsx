"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { PackagePlus } from "lucide-react";
import { DashboardFilters } from "@/components/dashboard/dashboard-filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CATEGORY_LABELS } from "@/lib/products";
import { matchesSearch } from "@/lib/dashboard-filters";
import type { InventoryPool, ProductCategory } from "@/src/generated/prisma/enums";

type StockRow = {
  id: string;
  pool: InventoryPool;
  name: string;
  sku: string;
  quantity: number;
  lowStockThreshold: number;
  unit: string;
  product: {
    id: string;
    slug: string;
    category: ProductCategory;
    isActive: boolean;
  } | null;
};

export function StockInventoryManager() {
  const [rows, setRows] = useState<StockRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [poolFilter, setPoolFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState("all");
  const [restockRow, setRestockRow] = useState<StockRow | null>(null);
  const [adjustDelta, setAdjustDelta] = useState("");
  const [lowStockThreshold, setLowStockThreshold] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/inventory/stock");
    const data = await res.json();
    if (res.ok) setRows(data.items);
    else toast.error("Failed to load inventory");
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      const low = row.quantity <= row.lowStockThreshold;
      if (poolFilter === "CLINICAL" && row.pool !== "CLINICAL") return false;
      if (poolFilter === "RETAIL" && row.pool !== "RETAIL") return false;
      if (stockFilter === "low" && !low) return false;
      if (stockFilter === "ok" && low) return false;
      return matchesSearch(search, [
        row.name,
        row.sku,
        row.product ? CATEGORY_LABELS[row.product.category] : "",
      ]);
    });
  }, [rows, search, poolFilter, stockFilter]);

  const lowStockCount = useMemo(
    () => rows.filter((row) => row.quantity <= row.lowStockThreshold).length,
    [rows]
  );

  function openRestock(row: StockRow) {
    setRestockRow(row);
    setAdjustDelta("");
    setLowStockThreshold(String(row.lowStockThreshold));
  }

  async function confirmRestock() {
    if (!restockRow) return;
    const delta = adjustDelta.trim() ? Number(adjustDelta) : undefined;
    if (delta === undefined || Number.isNaN(delta) || delta === 0) {
      toast.error("Enter a restock amount (+ or -)");
      return;
    }

    setSaving(true);
    const res = await fetch(`/api/admin/inventory/${restockRow.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        quantityDelta: delta,
        adjustReason: delta > 0 ? "RESTOCK" : "ADJUSTMENT",
        lowStockThreshold: lowStockThreshold ? Number(lowStockThreshold) : undefined,
      }),
    });
    const data = await res.json();
    setSaving(false);

    if (res.ok) {
      toast.success("Stock updated");
      setRestockRow(null);
      load();
    } else {
      toast.error(data.error ?? "Update failed");
    }
  }

  return (
    <>
      {lowStockCount > 0 && (
        <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm">
          <span className="font-medium text-destructive">{lowStockCount} item(s)</span>{" "}
          <span className="text-muted-foreground">are at or below the low stock threshold.</span>
        </div>
      )}

      <div className="mb-4">
        <DashboardFilters
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search by name or SKU…"
          filters={[
            {
              key: "pool",
              label: "Source",
              value: poolFilter,
              onChange: setPoolFilter,
              options: [
                { value: "all", label: "All sources" },
                { value: "CLINICAL", label: "Clinic medicine" },
                { value: "RETAIL", label: "Store products" },
              ],
            },
            {
              key: "stock",
              label: "Stock",
              value: stockFilter,
              onChange: setStockFilter,
              options: [
                { value: "all", label: "All stock" },
                { value: "low", label: "Low stock" },
                { value: "ok", label: "In stock" },
              ],
            },
          ]}
        />
      </div>

      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Item</TableHead>
              <TableHead>Source</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Threshold</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-28" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground">
                  Loading…
                </TableCell>
              </TableRow>
            ) : filteredRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground">
                  No inventory items found.
                </TableCell>
              </TableRow>
            ) : (
              filteredRows.map((row) => {
                const low = row.quantity <= row.lowStockThreshold;
                return (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.name}</TableCell>
                    <TableCell>
                      {row.pool === "CLINICAL" ? (
                        <Badge variant="outline">Clinic</Badge>
                      ) : (
                        <Badge variant="secondary">Store</Badge>
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-xs">{row.sku}</TableCell>
                    <TableCell>
                      {row.quantity} {row.unit}
                    </TableCell>
                    <TableCell>{row.lowStockThreshold}</TableCell>
                    <TableCell>
                      {low ? (
                        <Badge variant="destructive">Low stock</Badge>
                      ) : (
                        <Badge variant="outline">OK</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1"
                        onClick={() => openRestock(row)}
                      >
                        <PackagePlus className="size-4" />
                        Restock
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!restockRow} onOpenChange={(open) => !open && setRestockRow(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Update stock — {restockRow?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Current stock:{" "}
              <span className="font-medium text-foreground">
                {restockRow?.quantity} {restockRow?.unit}
              </span>
            </p>
            <div className="space-y-2">
              <Label>Add or remove units</Label>
              <Input
                type="number"
                placeholder="e.g. 50 or -5"
                value={adjustDelta}
                onChange={(e) => setAdjustDelta(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Use a positive number to restock, negative to adjust down.
              </p>
            </div>
            <div className="space-y-2">
              <Label>Low stock threshold</Label>
              <Input
                type="number"
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setRestockRow(null)}>
              Cancel
            </Button>
            <Button onClick={confirmRestock} disabled={saving}>
              {saving ? "Saving…" : "Update stock"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { DeleteConfirmDialog } from "@/components/admin/delete-confirm-dialog";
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
import { Textarea } from "@/components/ui/textarea";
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
import {
  inventoryFormSchema,
  type InventoryFormValues,
} from "@/lib/validations/inventory";

type MedicineRow = {
  id: string;
  name: string;
  sku: string;
  description: string | null;
  quantity: number;
  lowStockThreshold: number;
  unit: string;
  costPrice: string | null;
  sellPrice: string | null;
};

export function ClinicMedicineManager() {
  const [rows, setRows] = useState<MedicineRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<MedicineRow | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState("");
  const [sellableFilter, setSellableFilter] = useState("all");

  const form = useForm<InventoryFormValues>({
    resolver: zodResolver(inventoryFormSchema),
    defaultValues: {
      pool: "CLINICAL",
      name: "",
      sku: "",
      description: "",
      quantity: 0,
      lowStockThreshold: 10,
      unit: "dose",
      costPrice: undefined,
      sellPrice: undefined,
    },
  });

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/inventory");
    const data = await res.json();
    if (res.ok) setRows(data.items);
    else toast.error("Failed to load medicines");
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      if (sellableFilter === "sellable" && !row.sellPrice) return false;
      if (sellableFilter === "clinic" && row.sellPrice) return false;
      return matchesSearch(search, [row.name, row.sku, row.description]);
    });
  }, [rows, search, sellableFilter]);

  function openCreate() {
    setEditing(null);
    form.reset({
      pool: "CLINICAL",
      name: "",
      sku: "",
      description: "",
      quantity: 0,
      lowStockThreshold: 10,
      unit: "dose",
      costPrice: undefined,
      sellPrice: undefined,
    });
    setDialogOpen(true);
  }

  function openEdit(row: MedicineRow) {
    setEditing(row);
    form.reset({
      pool: "CLINICAL",
      name: row.name,
      sku: row.sku,
      description: row.description ?? "",
      quantity: row.quantity,
      lowStockThreshold: row.lowStockThreshold,
      unit: row.unit,
      costPrice: row.costPrice ? Number(row.costPrice) : undefined,
      sellPrice: row.sellPrice ? Number(row.sellPrice) : undefined,
    });
    setDialogOpen(true);
  }

  async function onSubmit(values: InventoryFormValues) {
    const url = editing ? `/api/admin/inventory/${editing.id}` : "/api/admin/inventory";
    const method = editing ? "PATCH" : "POST";
    const body = editing
      ? {
          name: values.name,
          sku: values.sku,
          description: values.description,
          lowStockThreshold: values.lowStockThreshold,
          unit: values.unit,
          costPrice: values.costPrice,
          sellPrice: values.sellPrice,
          pool: "CLINICAL" as const,
        }
      : { ...values, pool: "CLINICAL" as const };

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success(editing ? "Medicine updated" : "Medicine added");
      setDialogOpen(false);
      load();
    } else {
      toast.error(data.error ?? "Save failed");
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;
    setDeleting(true);
    const res = await fetch(`/api/admin/inventory/${deleteId}`, { method: "DELETE" });
    const data = await res.json();
    setDeleting(false);
    setDeleteId(null);
    if (res.ok) {
      toast.success("Medicine removed");
      load();
    } else {
      toast.error(data.error ?? "Delete failed");
    }
  }

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <DashboardFilters
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search medicines…"
          filters={[
            {
              key: "sellable",
              label: "Type",
              value: sellableFilter,
              onChange: setSellableFilter,
              options: [
                { value: "all", label: "All medicines" },
                { value: "sellable", label: "Sellable at store" },
                { value: "clinic", label: "Clinic only" },
              ],
            },
          ]}
        />
        <Button className="gap-2 shrink-0" onClick={openCreate}>
          <Plus className="size-4" />
          Add medicine
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Medicine</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Main price</TableHead>
              <TableHead>Sell price</TableHead>
              <TableHead>Type</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground">
                  Loading…
                </TableCell>
              </TableRow>
            ) : filteredRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground">
                  No medicines found.
                </TableCell>
              </TableRow>
            ) : (
              filteredRows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell className="font-mono text-xs">{row.sku}</TableCell>
                  <TableCell>{row.costPrice ? formatPrice(row.costPrice) : "—"}</TableCell>
                  <TableCell>{row.sellPrice ? formatPrice(row.sellPrice) : "—"}</TableCell>
                  <TableCell>
                    {row.sellPrice ? (
                      <Badge variant="secondary">Sellable</Badge>
                    ) : (
                      <Badge variant="outline">Clinic only</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(row)}>
                        <Pencil className="size-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteId(row.id)}>
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit medicine" : "New clinic medicine"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input {...form.register("name")} />
            </div>
            <div className="space-y-2">
              <Label>SKU</Label>
              <Input {...form.register("sku")} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Main price / cost (BDT)</Label>
                <Input type="number" step="0.01" {...form.register("costPrice")} />
              </div>
              <div className="space-y-2">
                <Label>Sell price (BDT)</Label>
                <Input type="number" step="0.01" {...form.register("sellPrice")} />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Set a sell price to allow front-desk staff to sell this medicine in the store.
            </p>
            {!editing && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Starting quantity</Label>
                  <Input type="number" {...form.register("quantity")} />
                </div>
                <div className="space-y-2">
                  <Label>Low stock threshold</Label>
                  <Input type="number" {...form.register("lowStockThreshold")} />
                </div>
              </div>
            )}
            {editing && (
              <div className="space-y-2">
                <Label>Low stock threshold</Label>
                <Input type="number" {...form.register("lowStockThreshold")} />
              </div>
            )}
            <div className="space-y-2">
              <Label>Unit</Label>
              <Input {...form.register("unit")} placeholder="dose, bottle, box" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea rows={3} {...form.register("description")} />
            </div>
            {!editing && (
              <p className="text-xs text-muted-foreground">
                Use the Inventory page to restock after the medicine is created.
              </p>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {editing ? "Save changes" : "Add medicine"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Delete medicine?"
        description="This permanently removes the medicine from clinic inventory."
        onConfirm={confirmDelete}
        loading={deleting}
      />
    </>
  );
}

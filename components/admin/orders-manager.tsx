"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Eye, Pencil, Trash2 } from "lucide-react";
import type { OrderStatus, PaymentMethod } from "@/src/generated/prisma/enums";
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
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
} from "@/lib/validations/order";

type OrderItem = {
  id: string;
  productName: string;
  quantity: number;
  unitPrice: string;
};

type OrderRow = {
  id: string;
  status: OrderStatus;
  channel?: string;
  total: string;
  paymentMethod: PaymentMethod;
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  createdAt: string;
  customer: { name: string; email: string; phone: string | null };
  items: OrderItem[];
};

const STATUS_VARIANT: Record<OrderStatus, "default" | "secondary" | "outline" | "destructive"> = {
  PENDING: "outline",
  CONFIRMED: "secondary",
  PROCESSING: "secondary",
  SHIPPED: "default",
  DELIVERED: "default",
  CANCELLED: "destructive",
};

export function OrdersManager() {
  const [rows, setRows] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewing, setViewing] = useState<OrderRow | null>(null);
  const [editing, setEditing] = useState<OrderRow | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    status: "PENDING" as OrderStatus,
    shippingName: "",
    shippingPhone: "",
    shippingAddress: "",
  });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [channelFilter, setChannelFilter] = useState("all");

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/orders");
    const data = await res.json();
    if (res.ok) setRows(data.orders);
    else toast.error("Failed to load orders");
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      if (statusFilter !== "all" && row.status !== statusFilter) return false;
      if (channelFilter !== "all" && row.channel !== channelFilter) return false;
      return matchesSearch(search, [
        row.id,
        row.shippingName,
        row.shippingPhone,
        row.customer.name,
        row.customer.email,
        ...row.items.map((i) => i.productName),
      ]);
    });
  }, [rows, search, statusFilter, channelFilter]);

  function openView(row: OrderRow) {
    setViewing(row);
  }

  function openEdit(row: OrderRow) {
    setEditing(row);
    setEditForm({
      status: row.status,
      shippingName: row.shippingName,
      shippingPhone: row.shippingPhone,
      shippingAddress: row.shippingAddress,
    });
  }

  async function updateStatus(id: string, status: OrderStatus) {
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success("Order status updated");
      load();
    } else {
      toast.error(data.error ?? "Update failed");
    }
  }

  async function saveEdit() {
    if (!editing) return;
    setSaving(true);
    const res = await fetch(`/api/admin/orders/${editing.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    });
    const data = await res.json();
    setSaving(false);
    if (res.ok) {
      toast.success("Order updated");
      setEditing(null);
      load();
    } else {
      toast.error(data.error ?? "Save failed");
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;
    setDeleting(true);
    const res = await fetch(`/api/admin/orders/${deleteId}`, { method: "DELETE" });
    const data = await res.json();
    setDeleting(false);
    setDeleteId(null);
    if (res.ok) {
      toast.success("Order removed");
      load();
    } else {
      toast.error(data.error ?? "Delete failed");
    }
  }

  return (
    <>
      <DashboardFilters
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search orders…"
        filters={[
          {
            key: "status",
            label: "Status",
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { value: "all", label: "All statuses" },
              ...ORDER_STATUSES.map((s) => ({
                value: s,
                label: ORDER_STATUS_LABELS[s],
              })),
            ],
          },
          {
            key: "channel",
            label: "Channel",
            value: channelFilter,
            onChange: setChannelFilter,
            options: [
              { value: "all", label: "All channels" },
              { value: "ONLINE", label: "Online" },
              { value: "IN_STORE", label: "In-store" },
            ],
          },
        ]}
      />

      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-28" />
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
                  No orders found.
                </TableCell>
              </TableRow>
            ) : (
              filteredRows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <div className="font-mono text-xs">{row.id.slice(0, 8).toUpperCase()}</div>
                    <div className="text-xs text-muted-foreground">
                      {new Intl.DateTimeFormat("en-BD", {
                        dateStyle: "short",
                        timeStyle: "short",
                      }).format(new Date(row.createdAt))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{row.shippingName}</div>
                    <div className="text-xs text-muted-foreground">{row.shippingPhone}</div>
                  </TableCell>
                  <TableCell className="max-w-48 truncate text-sm text-muted-foreground">
                    {row.items.map((item) => `${item.productName}×${item.quantity}`).join(", ")}
                  </TableCell>
                  <TableCell>{formatPrice(row.total)}</TableCell>
                  <TableCell>
                    <Select
                      value={row.status}
                      onValueChange={(value) => updateStatus(row.id, value as OrderStatus)}
                    >
                      <SelectTrigger className="w-36">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ORDER_STATUSES.map((status) => (
                          <SelectItem key={status} value={status}>
                            {ORDER_STATUS_LABELS[status]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openView(row)}>
                        <Eye className="size-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => openEdit(row)}>
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled={row.status !== "CANCELLED"}
                        onClick={() => setDeleteId(row.id)}
                      >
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

      <Dialog open={!!viewing} onOpenChange={(open) => !open && setViewing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Order details</DialogTitle>
          </DialogHeader>
          {viewing && (
            <div className="flex flex-col gap-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-muted-foreground">{viewing.id}</span>
                <Badge variant={STATUS_VARIANT[viewing.status]}>
                  {ORDER_STATUS_LABELS[viewing.status]}
                </Badge>
              </div>
              <div>
                <p className="font-medium">{viewing.shippingName}</p>
                <p className="text-muted-foreground">{viewing.shippingPhone}</p>
                <p className="text-muted-foreground">{viewing.customer.email}</p>
              </div>
              <div>
                <p className="font-medium">Shipping address</p>
                <p className="text-muted-foreground">{viewing.shippingAddress}</p>
              </div>
              <div>
                <p className="font-medium">Payment</p>
                <p className="text-muted-foreground">
                  {PAYMENT_METHOD_LABELS[viewing.paymentMethod]}
                </p>
              </div>
              <div>
                <p className="mb-2 font-medium">Items</p>
                <ul className="flex flex-col gap-2">
                  {viewing.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between rounded-md border px-3 py-2"
                    >
                      <span>
                        {item.productName} × {item.quantity}
                      </span>
                      <span>{formatPrice(item.unitPrice)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex items-center justify-between border-t pt-3 font-semibold">
                <span>Total</span>
                <span>{formatPrice(viewing.total)}</span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit order</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label>Status</Label>
              <Select
                value={editForm.status}
                onValueChange={(value) =>
                  setEditForm((prev) => ({ ...prev, status: value as OrderStatus }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ORDER_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {ORDER_STATUS_LABELS[status]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Recipient name</Label>
              <Input
                value={editForm.shippingName}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, shippingName: e.target.value }))
                }
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Phone</Label>
              <Input
                value={editForm.shippingPhone}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, shippingPhone: e.target.value }))
                }
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Address</Label>
              <Textarea
                rows={3}
                value={editForm.shippingAddress}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, shippingAddress: e.target.value }))
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={saveEdit} disabled={saving}>
              Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Delete order?"
        description="This permanently removes the cancelled order record."
        onConfirm={confirmDelete}
        loading={deleting}
      />
    </>
  );
}

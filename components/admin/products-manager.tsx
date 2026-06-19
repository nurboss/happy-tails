"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { ProductCategory } from "@/src/generated/prisma/enums";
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
import { CATEGORY_LABELS, PRODUCT_CATEGORIES, formatPrice } from "@/lib/products";
import { matchesSearch } from "@/lib/dashboard-filters";
import type { ProductFormValues, ProductImageValues } from "@/lib/validations/product";
import { productFormSchema } from "@/lib/validations/product";
import { ProductImagesField } from "@/components/admin/product-images-field";
import { BrandImage } from "@/components/brand-image";
import { BRAND } from "@/lib/brand";

type ProductRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category: ProductCategory;
  costPrice: string;
  price: string;
  imageUrl: string | null;
  images: ProductImageValues[];
  isActive: boolean;
  quantity: number;
};

export function ProductsManager() {
  const [rows, setRows] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ProductRow | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [productImages, setProductImages] = useState<ProductImageValues[]>([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      category: "DOG_FOOD",
      costPrice: 0,
      price: 0,
      quantity: 0,
      imageUrl: "",
      images: [],
      isActive: true,
    },
  });

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/products");
    const data = await res.json();
    if (res.ok) setRows(data.products);
    else toast.error("Failed to load products");
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      if (categoryFilter !== "all" && row.category !== categoryFilter) return false;
      if (statusFilter === "active" && !row.isActive) return false;
      if (statusFilter === "hidden" && row.isActive) return false;
      return matchesSearch(search, [row.name, row.slug, CATEGORY_LABELS[row.category]]);
    });
  }, [rows, search, categoryFilter, statusFilter]);

  function openCreate() {
    setEditing(null);
    setProductImages([]);
    form.reset({
      name: "",
      slug: "",
      description: "",
      category: "DOG_FOOD",
      costPrice: 0,
      price: 0,
      quantity: 0,
      imageUrl: "",
      isActive: true,
    });
    setDialogOpen(true);
  }

  function openEdit(row: ProductRow) {
    setEditing(row);
    setProductImages(row.images);
    form.reset({
      name: row.name,
      slug: row.slug,
      description: row.description ?? "",
      category: row.category,
      costPrice: Number(row.costPrice),
      price: Number(row.price),
      quantity: row.quantity,
      imageUrl: row.imageUrl ?? "",
      images: row.images,
      isActive: row.isActive,
    });
    setDialogOpen(true);
  }

  async function onSubmit(values: ProductFormValues) {
    const url = editing ? `/api/admin/products/${editing.id}` : "/api/admin/products";
    const method = editing ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        editing
          ? {
              name: values.name,
              slug: values.slug,
              description: values.description,
              category: values.category,
              costPrice: values.costPrice,
              price: values.price,
              images: productImages,
              imageUrl: productImages[0]?.url ?? "",
              isActive: values.isActive,
            }
          : {
              ...values,
              images: productImages,
              imageUrl: productImages[0]?.url ?? "",
            }
      ),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success(editing ? "Product updated" : "Product created");
      setDialogOpen(false);
      load();
    } else {
      toast.error(data.error ?? "Save failed");
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;
    setDeleting(true);
    const res = await fetch(`/api/admin/products/${deleteId}`, { method: "DELETE" });
    setDeleting(false);
    setDeleteId(null);
    if (res.ok) {
      toast.success("Product removed");
      load();
    } else {
      toast.error("Delete failed");
    }
  }

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <DashboardFilters
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search store products…"
          filters={[
            {
              key: "category",
              label: "Category",
              value: categoryFilter,
              onChange: setCategoryFilter,
              options: [
                { value: "all", label: "All categories" },
                ...PRODUCT_CATEGORIES.map((c) => ({
                  value: c,
                  label: CATEGORY_LABELS[c],
                })),
              ],
            },
            {
              key: "status",
              label: "Status",
              value: statusFilter,
              onChange: setStatusFilter,
              options: [
                { value: "all", label: "All statuses" },
                { value: "active", label: "Active" },
                { value: "hidden", label: "Hidden" },
              ],
            },
          ]}
        />
        <Button className="gap-2 shrink-0" onClick={openCreate}>
          <Plus className="size-4" />
          Add product
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Cost</TableHead>
              <TableHead>Sell price</TableHead>
              <TableHead>Status</TableHead>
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
                  No products found.
                </TableCell>
              </TableRow>
            ) : (
              filteredRows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="relative size-10 overflow-hidden rounded-md bg-muted">
                        <BrandImage
                          src={row.imageUrl ?? BRAND.assets.cover}
                          alt={row.name}
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <div className="font-medium">{row.name}</div>
                        <div className="text-xs text-muted-foreground">{row.slug}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{CATEGORY_LABELS[row.category]}</Badge>
                  </TableCell>
                  <TableCell>{formatPrice(row.costPrice)}</TableCell>
                  <TableCell>{formatPrice(row.price)}</TableCell>
                  <TableCell>
                    <Badge variant={row.isActive ? "secondary" : "outline"}>
                      {row.isActive ? "Active" : "Hidden"}
                    </Badge>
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
            <DialogTitle>{editing ? "Edit product" : "New product"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input {...form.register("name")} />
            </div>
            <div className="space-y-2">
              <Label>Slug</Label>
              <Input {...form.register("slug")} placeholder="premium-dog-food" />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={form.watch("category")}
                onValueChange={(v) =>
                  form.setValue("category", v as ProductCategory)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRODUCT_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {CATEGORY_LABELS[c]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Main price / cost (BDT)</Label>
                <Input type="number" step="0.01" {...form.register("costPrice")} />
              </div>
              <div className="space-y-2">
                <Label>Sell price (BDT)</Label>
                <Input type="number" step="0.01" {...form.register("price")} />
              </div>
            </div>
            {!editing && (
              <div className="space-y-2">
                <Label>Starting stock qty</Label>
                <Input type="number" {...form.register("quantity")} />
                <p className="text-xs text-muted-foreground">
                  Use the Inventory page to restock after the product is created.
                </p>
              </div>
            )}
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea rows={3} {...form.register("description")} />
            </div>
            <ProductImagesField images={productImages} onChange={setProductImages} />
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.watch("isActive") ?? true}
                onChange={(e) => form.setValue("isActive", e.target.checked)}
              />
              Active in shop
            </label>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {editing ? "Save changes" : "Create product"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Remove product?"
        description="The product will be hidden from the shop. Inventory data is preserved."
        onConfirm={confirmDelete}
        loading={deleting}
      />
    </>
  );
}

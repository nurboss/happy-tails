"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { UserRole } from "@/src/generated/prisma/enums";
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
import { z } from "zod";
import { STAFF_ROLES } from "@/lib/validations/staff";
import { matchesSearch } from "@/lib/dashboard-filters";

export const staffUiSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Enter a valid email"),
  phone: z.string().trim().optional(),
  role: z.enum(STAFF_ROLES),
  password: z.string().optional(),
});

export type StaffUiValues = z.input<typeof staffUiSchema>;

type StaffRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
};

const ROLE_COLORS: Record<string, "default" | "secondary" | "outline"> = {
  ADMIN: "default",
  DOCTOR: "secondary",
  SALES: "secondary",
};

export function StaffManager() {
  const [rows, setRows] = useState<StaffRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<StaffRow | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const form = useForm<StaffUiValues>({
    resolver: zodResolver(staffUiSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      role: "DOCTOR",
      password: "",
    },
  });

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/staff");
    const data = await res.json();
    if (res.ok) setRows(data.staff);
    else toast.error("Failed to load staff");
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      if (roleFilter !== "all" && row.role !== roleFilter) return false;
      return matchesSearch(search, [row.name, row.email, row.phone, row.role]);
    });
  }, [rows, search, roleFilter]);

  function openCreate() {
    setEditing(null);
    form.reset({
      name: "",
      email: "",
      phone: "",
      role: "DOCTOR",
      password: "",
    });
    setDialogOpen(true);
  }

  function openEdit(row: StaffRow) {
    setEditing(row);
    form.reset({
      name: row.name,
      email: row.email,
      phone: row.phone ?? "",
      role: row.role as StaffUiValues["role"],
      password: "",
    });
    setDialogOpen(true);
  }

  async function onSubmit(values: StaffUiValues) {
    if (!editing && (!values.password || values.password.length < 8)) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    const url = editing ? `/api/admin/staff/${editing.id}` : "/api/admin/staff";
    const method = editing ? "PATCH" : "POST";
    const body = editing
      ? {
          name: values.name,
          email: values.email,
          phone: values.phone,
          role: values.role,
          ...(values.password ? { password: values.password } : {}),
        }
      : values;

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success(editing ? "Staff updated" : "Staff member added");
      setDialogOpen(false);
      load();
    } else {
      toast.error(data.error ?? "Save failed");
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;
    setDeleting(true);
    const res = await fetch(`/api/admin/staff/${deleteId}`, { method: "DELETE" });
    const data = await res.json();
    setDeleting(false);
    setDeleteId(null);
    if (res.ok) {
      toast.success("Staff member removed");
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
          searchPlaceholder="Search staff…"
          filters={[
            {
              key: "role",
              label: "Role",
              value: roleFilter,
              onChange: setRoleFilter,
              options: [
                { value: "all", label: "All roles" },
                ...STAFF_ROLES.map((r) => ({ value: r, label: r })),
              ],
            },
          ]}
        />
        <Button className="gap-2 shrink-0" onClick={openCreate}>
          <Plus className="size-4" />
          Add staff
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Role</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  Loading…
                </TableCell>
              </TableRow>
            ) : filteredRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No staff found.
                </TableCell>
              </TableRow>
            ) : (
              filteredRows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell>{row.email}</TableCell>
                  <TableCell>{row.phone ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant={ROLE_COLORS[row.role] ?? "outline"}>{row.role}</Badge>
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
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit staff member" : "New staff member"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input {...form.register("name")} />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" {...form.register("email")} />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input {...form.register("phone")} />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Select
                value={form.watch("role")}
                onValueChange={(v) => form.setValue("role", v as StaffUiValues["role"])}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STAFF_ROLES.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{editing ? "New password (optional)" : "Password"}</Label>
              <Input type="password" {...form.register("password")} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {editing ? "Save changes" : "Create staff"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Remove staff member?"
        description="This permanently deletes the account. Staff with appointments or records cannot be removed."
        onConfirm={confirmDelete}
        loading={deleting}
      />
    </>
  );
}

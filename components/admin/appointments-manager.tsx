"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { DeleteConfirmDialog } from "@/components/admin/delete-confirm-dialog";
import { DashboardFilters } from "@/components/dashboard/dashboard-filters";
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
import { STATUS_LABELS } from "@/lib/auth/appointments";
import { formatPatientId } from "@/lib/patients";
import { getTodayInDhaka } from "@/lib/appointments/slots";
import { PET_SPECIES } from "@/lib/validations/appointment";
import {
  APPOINTMENT_STATUSES,
  adminAppointmentFormSchema,
  type AdminAppointmentFormValues,
} from "@/lib/validations/admin-appointment";
import { matchesSearch } from "@/lib/dashboard-filters";

type Doctor = { id: string; name: string };

type AppointmentRow = {
  id: string;
  status: keyof typeof STATUS_LABELS;
  scheduledAt: string;
  reason: string | null;
  notes: string | null;
  pet: { id: string; name: string; species: string };
  owner: { name: string; email: string; phone: string | null };
  doctor: { id: string; name: string } | null;
};

const STATUSES = Object.keys(STATUS_LABELS) as (keyof typeof STATUS_LABELS)[];

function toDateAndTime(iso: string) {
  const d = new Date(iso);
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(d);
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
  return { date, time };
}

export function AppointmentsManager() {
  const [rows, setRows] = useState<AppointmentRow[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AppointmentRow | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const form = useForm<AdminAppointmentFormValues>({
    resolver: zodResolver(adminAppointmentFormSchema),
    defaultValues: {
      ownerName: "",
      ownerEmail: "",
      ownerPhone: "",
      petName: "",
      petSpecies: "DOG",
      doctorId: "",
      appointmentDate: getTodayInDhaka(),
      appointmentTime: "09:00",
      reason: "",
      notes: "",
      status: "PENDING",
    },
  });

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/appointments");
    const data = await res.json();
    if (res.ok) {
      setRows(data.appointments);
      setDoctors(data.doctors ?? []);
    } else {
      toast.error(data.error ?? "Failed to load appointments");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      if (statusFilter !== "all" && row.status !== statusFilter) return false;
      return matchesSearch(search, [
        row.id,
        row.pet.name,
        row.owner.name,
        row.owner.email,
        row.owner.phone,
        row.doctor?.name,
        row.reason,
      ]);
    });
  }, [rows, search, statusFilter]);

  function openCreate() {
    setEditing(null);
    form.reset({
      ownerName: "",
      ownerEmail: "",
      ownerPhone: "",
      petName: "",
      petSpecies: "DOG",
      doctorId: doctors[0]?.id ?? "",
      appointmentDate: getTodayInDhaka(),
      appointmentTime: "09:00",
      reason: "",
      notes: "",
      status: "PENDING",
    });
    setDialogOpen(true);
  }

  function openEdit(row: AppointmentRow) {
    const { date, time } = toDateAndTime(row.scheduledAt);
    setEditing(row);
    form.reset({
      ownerName: row.owner.name,
      ownerEmail: row.owner.email,
      ownerPhone: row.owner.phone ?? "",
      petName: row.pet.name,
      petSpecies: row.pet.species as AdminAppointmentFormValues["petSpecies"],
      doctorId: row.doctor?.id ?? "",
      appointmentDate: date,
      appointmentTime: time,
      reason: row.reason ?? "",
      notes: row.notes ?? "",
      status: row.status,
    });
    setDialogOpen(true);
  }

  async function onSubmit(values: AdminAppointmentFormValues) {
    if (editing) {
      const res = await fetch(`/api/admin/appointments/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: values.status,
          doctorId: values.doctorId && values.doctorId !== "none" ? values.doctorId : null,
          appointmentDate: values.appointmentDate,
          appointmentTime: values.appointmentTime,
          reason: values.reason,
          notes: values.notes,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Appointment updated");
        setDialogOpen(false);
        load();
      } else {
        toast.error(data.error ?? "Update failed");
      }
      return;
    }

    const res = await fetch("/api/admin/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success("Appointment created");
      setDialogOpen(false);
      load();
    } else {
      toast.error(data.error ?? "Create failed");
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;
    setDeleting(true);
    const res = await fetch(`/api/admin/appointments/${deleteId}`, {
      method: "DELETE",
    });
    setDeleting(false);
    setDeleteId(null);
    if (res.ok) {
      toast.success("Appointment cancelled");
      load();
    } else {
      toast.error("Failed to cancel appointment");
    }
  }

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <DashboardFilters
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search appointments…"
          filters={[
            {
              key: "status",
              label: "Status",
              value: statusFilter,
              onChange: setStatusFilter,
              options: [
                { value: "all", label: "All statuses" },
                ...STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] })),
              ],
            },
          ]}
        />
        <Button className="gap-2 shrink-0" onClick={openCreate}>
          <Plus className="size-4" />
          Book appointment
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Patient / Owner</TableHead>
              <TableHead>Doctor</TableHead>
              <TableHead>Scheduled</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-32" />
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
                  No appointments found.
                </TableCell>
              </TableRow>
            ) : (
              filteredRows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <div className="font-medium">
                      <Link
                        href={`/admin/patients/${row.pet.id}`}
                        className="hover:underline"
                      >
                        {row.pet.name}
                      </Link>
                    </div>
                    <div className="font-mono text-xs text-muted-foreground">
                      {formatPatientId(row.pet.id)}
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {row.owner.name} · {row.owner.phone ?? row.owner.email}
                    </div>
                  </TableCell>
                  <TableCell>{row.doctor?.name ?? "—"}</TableCell>
                  <TableCell className="text-sm">
                    {new Intl.DateTimeFormat("en-BD", {
                      dateStyle: "short",
                      timeStyle: "short",
                    }).format(new Date(row.scheduledAt))}
                  </TableCell>
                  <TableCell>{STATUS_LABELS[row.status]}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" asChild>
                        <Link href={`/admin/appointments/${row.id}`} aria-label="View details">
                          <Eye className="size-4" />
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Edit appointment"
                        onClick={() => openEdit(row)}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Cancel appointment"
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit appointment" : "Book appointment"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {!editing && (
              <>
                <div className="space-y-2">
                  <Label>Owner name</Label>
                  <Input {...form.register("ownerName")} />
                </div>
                <div className="space-y-2">
                  <Label>Owner email</Label>
                  <Input type="email" {...form.register("ownerEmail")} />
                </div>
                <div className="space-y-2">
                  <Label>Owner phone</Label>
                  <Input {...form.register("ownerPhone")} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Pet name</Label>
                    <Input {...form.register("petName")} />
                  </div>
                  <div className="space-y-2">
                    <Label>Species</Label>
                    <Select
                      value={form.watch("petSpecies")}
                      onValueChange={(v) =>
                        form.setValue("petSpecies", v as AdminAppointmentFormValues["petSpecies"])
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PET_SPECIES.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </>
            )}
            <div className="space-y-2">
              <Label>Doctor</Label>
              <Select
                value={form.watch("doctorId") || "none"}
                onValueChange={(v) => form.setValue("doctorId", v === "none" ? "" : v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Unassigned" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Unassigned</SelectItem>
                  {doctors.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date</Label>
                <Input type="date" {...form.register("appointmentDate")} />
              </div>
              <div className="space-y-2">
                <Label>Time</Label>
                <Input type="time" {...form.register("appointmentTime")} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Reason</Label>
              <Input {...form.register("reason")} />
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea rows={2} {...form.register("notes")} />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={form.watch("status") ?? "PENDING"}
                onValueChange={(v) =>
                  form.setValue("status", v as AdminAppointmentFormValues["status"])
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {APPOINTMENT_STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {editing ? "Save changes" : "Create appointment"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Cancel appointment?"
        description="This will mark the appointment as cancelled. This action cannot be undone."
        onConfirm={confirmDelete}
        loading={deleting}
      />
    </>
  );
}

import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { getAllowedTransitions, STATUS_LABELS } from "@/lib/auth/appointments";
import prisma from "@/lib/prisma";
import { AppointmentStatusActions } from "@/components/appointments/status-actions";
import { PatientId } from "@/components/patients/patient-id";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";

type SalesPageProps = {
  searchParams: Promise<{ q?: string; status?: string }>;
};

export default async function SalesAppointmentsPage({ searchParams }: SalesPageProps) {
  const user = await requireUser(["SALES", "ADMIN"]);
  const { q, status } = await searchParams;
  const query = q?.trim();

  const appointments = await prisma.appointment.findMany({
    where: {
      ...(query
        ? {
            OR: [
              { id: { contains: query, mode: "insensitive" } },
              { pet: { name: { contains: query, mode: "insensitive" } } },
              { owner: { phone: { contains: query } } },
            ],
          }
        : {}),
      ...(status && status !== "all"
        ? { status: status as never }
        : !query
          ? { status: { notIn: ["COMPLETED", "CANCELLED"] } }
          : {}),
    },
    include: {
      pet: { select: { id: true, name: true } },
      owner: { select: { name: true, phone: true } },
      doctor: { select: { name: true } },
    },
    orderBy: { scheduledAt: "asc" },
    take: 50,
  });

  return (
    <div>
      <h1 className="text-2xl font-bold">Front desk — appointments</h1>
      <p className="mt-1 text-muted-foreground">Check-in, confirm, and manage daily queue.</p>

      <form className="mt-6 flex flex-col gap-3 sm:flex-row" action="/sales">
        <input
          name="q"
          defaultValue={query}
          placeholder="Search pet, phone, or ID…"
          className="h-9 min-w-[200px] flex-1 rounded-md border border-input bg-transparent px-3 text-sm"
        />
        <select
          name="status"
          defaultValue={status ?? "all"}
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
        >
          <option value="all">Active queue</option>
          <option value="PENDING">Pending</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="CHECKED_IN">Checked in</option>
          <option value="IN_TREATMENT">In treatment</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
        <Button type="submit" variant="secondary">
          Filter
        </Button>
      </form>

      <div className="mt-6 overflow-hidden rounded-xl border border-border/60">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Patient / Owner</TableHead>
              <TableHead>Doctor</TableHead>
              <TableHead>Scheduled</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {appointments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No appointments found.
                </TableCell>
              </TableRow>
            ) : (
              appointments.map((appt) => (
                <TableRow key={appt.id}>
                  <TableCell>
                    <div className="font-medium">{appt.pet.name}</div>
                    <PatientId id={appt.pet.id} showLabel={false} className="mt-0.5" />
                    <div className="mt-1 text-xs text-muted-foreground">
                      {appt.owner.name} · {appt.owner.phone ?? "—"}
                    </div>
                  </TableCell>
                  <TableCell>{appt.doctor?.name ?? "TBD"}</TableCell>
                  <TableCell className="text-sm">
                    {new Intl.DateTimeFormat("en-BD", {
                      dateStyle: "short",
                      timeStyle: "short",
                    }).format(appt.scheduledAt)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{STATUS_LABELS[appt.status]}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button size="sm" variant="outline" asChild>
                        <Link href={`/sales/appointments/${appt.id}`}>Details</Link>
                      </Button>
                      <AppointmentStatusActions
                        appointmentId={appt.id}
                        currentStatus={appt.status}
                        allowed={getAllowedTransitions(user.role, appt.status)}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

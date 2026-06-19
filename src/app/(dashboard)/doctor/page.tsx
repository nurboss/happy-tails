import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { STATUS_LABELS } from "@/lib/auth/appointments";
import prisma from "@/lib/prisma";
import { PatientId } from "@/components/patients/patient-id";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type DoctorPageProps = {
  searchParams: Promise<{ q?: string; status?: string }>;
};

export default async function DoctorQueuePage({ searchParams }: DoctorPageProps) {
  const user = await requireUser(["DOCTOR", "ADMIN"]);
  const { q, status } = await searchParams;
  const query = q?.trim();
  const statusFilter =
    status && status !== "all"
      ? [status as "CHECKED_IN" | "IN_TREATMENT" | "CONFIRMED"]
      : (["CHECKED_IN", "IN_TREATMENT", "CONFIRMED"] as const);

  const appointments = await prisma.appointment.findMany({
    where: {
      ...(user.role === "DOCTOR" ? { doctorId: user.id } : {}),
      status: { in: [...statusFilter] },
      ...(query
        ? {
            OR: [
              { id: { contains: query, mode: "insensitive" } },
              { pet: { name: { contains: query, mode: "insensitive" } } },
              { owner: { phone: { contains: query } } },
            ],
          }
        : {}),
    },
    include: {
      pet: { select: { id: true, name: true, species: true } },
      owner: { select: { name: true, phone: true } },
      medicalRecord: { select: { id: true } },
    },
    orderBy: { scheduledAt: "asc" },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold">Clinical queue</h1>
      <p className="mt-1 text-muted-foreground">Today&apos;s patients — search by pet, phone, or ID.</p>

      <form className="mt-6 flex flex-col gap-3 sm:flex-row" action="/doctor">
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
          <option value="all">All statuses</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="CHECKED_IN">Checked in</option>
          <option value="IN_TREATMENT">In treatment</option>
        </select>
        <Button type="submit" variant="secondary">
          Filter
        </Button>
      </form>

      <div className="mt-6 overflow-hidden rounded-xl border border-border/60">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Patient</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Time</TableHead>
              <TableHead>Status</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {appointments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No patients in queue.
                </TableCell>
              </TableRow>
            ) : (
              appointments.map((appt) => (
                <TableRow key={appt.id}>
                  <TableCell>
                    <div className="font-medium">
                      <Link
                        href={`/doctor/patients/${appt.pet.id}`}
                        className="hover:underline"
                      >
                        {appt.pet.name}
                      </Link>
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2">
                      <span className="text-xs text-muted-foreground">{appt.pet.species}</span>
                      <PatientId id={appt.pet.id} showLabel={false} />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>{appt.owner.name}</div>
                    <div className="text-xs text-muted-foreground">{appt.owner.phone}</div>
                  </TableCell>
                  <TableCell className="text-sm">
                    {new Intl.DateTimeFormat("en-BD", {
                      timeStyle: "short",
                      dateStyle: "short",
                    }).format(appt.scheduledAt)}
                  </TableCell>
                  <TableCell>
                    <Badge>{STATUS_LABELS[appt.status]}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" asChild>
                        <Link href={`/doctor/appointments/${appt.id}`}>Details</Link>
                      </Button>
                      <Button size="sm" asChild>
                        <Link href={`/doctor/appointments/${appt.id}`}>
                          {appt.medicalRecord ? "Record" : "Treat"}
                        </Link>
                      </Button>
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

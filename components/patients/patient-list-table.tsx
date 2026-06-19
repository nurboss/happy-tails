import Link from "next/link";
import { SPECIES_LABELS } from "@/lib/patients";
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

export type PatientListRow = {
  id: string;
  name: string;
  species: keyof typeof SPECIES_LABELS;
  breed: string | null;
  owner: { name: string; phone: string | null };
  _count: { appointments: number; medicalRecords: number };
};

type PatientListTableProps = {
  patients: PatientListRow[];
  detailHref: (patientId: string) => string;
  emptyMessage?: string;
};

export function PatientListTable({
  patients,
  detailHref,
  emptyMessage = "No patients found.",
}: PatientListTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-border/60">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Patient</TableHead>
            <TableHead>Owner</TableHead>
            <TableHead>Visits</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {patients.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground">
                {emptyMessage}
              </TableCell>
            </TableRow>
          ) : (
            patients.map((patient) => (
              <TableRow key={patient.id}>
                <TableCell>
                  <div className="font-medium">{patient.name}</div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{SPECIES_LABELS[patient.species]}</Badge>
                    <PatientId id={patient.id} showLabel={false} />
                  </div>
                  {patient.breed && (
                    <div className="mt-1 text-xs text-muted-foreground">{patient.breed}</div>
                  )}
                </TableCell>
                <TableCell>
                  <div>{patient.owner.name}</div>
                  <div className="text-xs text-muted-foreground">{patient.owner.phone ?? "—"}</div>
                </TableCell>
                <TableCell className="text-sm">
                  {patient._count.appointments} appointment
                  {patient._count.appointments !== 1 ? "s" : ""}
                </TableCell>
                <TableCell>
                  <Button size="sm" variant="outline" asChild>
                    <Link href={detailHref(patient.id)}>View history</Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

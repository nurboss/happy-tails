import Link from "next/link";
import type { AppointmentStatus } from "@/src/generated/prisma/enums";
import { STATUS_LABELS } from "@/lib/auth/appointments";
import { formatAppointmentDate } from "@/lib/patients";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type PrescriptionItem = {
  id: string;
  dosage: string;
  quantity: number;
  inventory: { name: string };
};

type VisitRecord = {
  id: string;
  status: AppointmentStatus;
  scheduledAt: Date;
  reason: string | null;
  doctor: { name: string } | null;
  medicalRecord: {
    diagnosis: string | null;
    clinicalNotes: string | null;
    weight: { toString(): string } | null;
    temperature: { toString(): string } | null;
    prescriptionItems: PrescriptionItem[];
  } | null;
};

type VisitHistoryProps = {
  visits: VisitRecord[];
  appointmentDetailHref?: (appointmentId: string) => string;
  emptyMessage?: string;
};

export function VisitHistory({
  visits,
  appointmentDetailHref,
  emptyMessage = "No visit history yet.",
}: VisitHistoryProps) {
  if (visits.length === 0) {
    return <p className="text-sm text-muted-foreground">{emptyMessage}</p>;
  }

  return (
    <ol className="relative space-y-6 border-l border-border/60 pl-6">
      {visits.map((visit) => (
        <li key={visit.id} className="relative">
          <span className="absolute -left-[calc(0.75rem+1px)] top-1.5 size-2.5 rounded-full border-2 border-background bg-primary" />
          <div className="rounded-xl border border-border/60 bg-card p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-medium">{formatAppointmentDate(visit.scheduledAt)}</p>
                {visit.doctor && (
                  <p className="text-sm text-muted-foreground">Dr. {visit.doctor.name}</p>
                )}
              </div>
              <Badge variant="secondary">{STATUS_LABELS[visit.status]}</Badge>
            </div>

            {visit.reason && (
              <p className="mt-2 text-sm">
                <span className="font-medium">Reason:</span> {visit.reason}
              </p>
            )}

            {visit.medicalRecord && (
              <div className="mt-3 space-y-2 text-sm">
                {visit.medicalRecord.diagnosis && (
                  <p>
                    <span className="font-medium">Diagnosis:</span>{" "}
                    {visit.medicalRecord.diagnosis}
                  </p>
                )}
                {visit.medicalRecord.clinicalNotes && (
                  <p className="text-muted-foreground">{visit.medicalRecord.clinicalNotes}</p>
                )}
                {(visit.medicalRecord.weight || visit.medicalRecord.temperature) && (
                  <p className="text-muted-foreground">
                    {visit.medicalRecord.weight && (
                      <span>Weight: {visit.medicalRecord.weight.toString()} kg</span>
                    )}
                    {visit.medicalRecord.weight && visit.medicalRecord.temperature && " · "}
                    {visit.medicalRecord.temperature && (
                      <span>Temp: {visit.medicalRecord.temperature.toString()} °C</span>
                    )}
                  </p>
                )}
                {visit.medicalRecord.prescriptionItems.length > 0 && (
                  <ul className="text-muted-foreground">
                    {visit.medicalRecord.prescriptionItems.map((item) => (
                      <li key={item.id}>
                        {item.inventory.name} — {item.dosage}, qty {item.quantity}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {appointmentDetailHref && (
              <Button variant="link" size="sm" className="mt-2 h-auto p-0" asChild>
                <Link href={appointmentDetailHref(visit.id)}>View appointment</Link>
              </Button>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

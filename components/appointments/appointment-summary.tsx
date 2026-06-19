import Link from "next/link";
import type { AppointmentStatus } from "@/src/generated/prisma/enums";
import { STATUS_LABELS } from "@/lib/auth/appointments";
import { formatAppointmentDate, SPECIES_LABELS } from "@/lib/patients";
import { PatientId } from "@/components/patients/patient-id";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type AppointmentSummaryProps = {
  appointment: {
    id: string;
    status: AppointmentStatus;
    scheduledAt: Date;
    reason: string | null;
    notes: string | null;
    pet: {
      id: string;
      name: string;
      species: keyof typeof SPECIES_LABELS;
      breed: string | null;
      age: number | null;
      weight: { toString(): string } | null;
    };
    owner: {
      name: string;
      email: string;
      phone: string | null;
    };
    doctor: { name: string } | null;
    medicalRecord: {
      diagnosis: string | null;
      clinicalNotes: string | null;
      weight: { toString(): string } | null;
      temperature: { toString(): string } | null;
      prescriptionItems: {
        id: string;
        dosage: string;
        quantity: number;
        inventory: { name: string };
      }[];
    } | null;
  };
  patientHref?: string;
  showMedicalRecord?: boolean;
  actions?: React.ReactNode;
};

export function AppointmentSummary({
  appointment,
  patientHref,
  showMedicalRecord = true,
  actions,
}: AppointmentSummaryProps) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle className="text-xl">{appointment.pet.name}</CardTitle>
              <CardDescription className="mt-1">
                <PatientId id={appointment.pet.id} />
              </CardDescription>
            </div>
            <Badge>{STATUS_LABELS[appointment.status]}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="font-medium text-muted-foreground">Scheduled</dt>
              <dd>{formatAppointmentDate(appointment.scheduledAt)}</dd>
            </div>
            <div>
              <dt className="font-medium text-muted-foreground">Doctor</dt>
              <dd>{appointment.doctor?.name ?? "Unassigned"}</dd>
            </div>
            <div>
              <dt className="font-medium text-muted-foreground">Species</dt>
              <dd>{SPECIES_LABELS[appointment.pet.species]}</dd>
            </div>
            {appointment.pet.breed && (
              <div>
                <dt className="font-medium text-muted-foreground">Breed</dt>
                <dd>{appointment.pet.breed}</dd>
              </div>
            )}
            <div>
              <dt className="font-medium text-muted-foreground">Owner</dt>
              <dd>
                {appointment.owner.name}
                {appointment.owner.phone && (
                  <span className="block text-muted-foreground">{appointment.owner.phone}</span>
                )}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-muted-foreground">Appointment ID</dt>
              <dd className="font-mono text-xs">{appointment.id}</dd>
            </div>
          </dl>

          {appointment.reason && (
            <p className="text-sm">
              <span className="font-medium">Reason for visit:</span> {appointment.reason}
            </p>
          )}
          {appointment.notes && (
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">Notes:</span> {appointment.notes}
            </p>
          )}

          {patientHref && (
            <Button variant="outline" size="sm" asChild>
              <Link href={patientHref}>View patient history</Link>
            </Button>
          )}
        </CardContent>
      </Card>

      {showMedicalRecord && appointment.medicalRecord && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Medical record</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {appointment.medicalRecord.diagnosis && (
              <p>
                <span className="font-medium">Diagnosis:</span>{" "}
                {appointment.medicalRecord.diagnosis}
              </p>
            )}
            {appointment.medicalRecord.clinicalNotes && (
              <p className="text-muted-foreground">{appointment.medicalRecord.clinicalNotes}</p>
            )}
            {(appointment.medicalRecord.weight || appointment.medicalRecord.temperature) && (
              <p className="text-muted-foreground">
                {appointment.medicalRecord.weight && (
                  <span>Weight: {appointment.medicalRecord.weight.toString()} kg</span>
                )}
                {appointment.medicalRecord.weight && appointment.medicalRecord.temperature && " · "}
                {appointment.medicalRecord.temperature && (
                  <span>Temp: {appointment.medicalRecord.temperature.toString()} °C</span>
                )}
              </p>
            )}
            {appointment.medicalRecord.prescriptionItems.length > 0 && (
              <ul className="text-muted-foreground">
                {appointment.medicalRecord.prescriptionItems.map((item) => (
                  <li key={item.id}>
                    {item.inventory.name} — {item.dosage}, qty {item.quantity}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}

      {actions}
    </div>
  );
}

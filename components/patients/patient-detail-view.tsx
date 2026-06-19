import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { VisitHistory } from "@/components/patients/visit-history";
import { PatientId } from "@/components/patients/patient-id";
import { SPECIES_LABELS } from "@/lib/patients";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type PatientDetailViewProps = {
  patient: {
    id: string;
    name: string;
    species: keyof typeof SPECIES_LABELS;
    breed: string | null;
    age: number | null;
    weight: { toString(): string } | null;
    owner: { name: string; email: string; phone: string | null };
    appointments: Parameters<typeof VisitHistory>[0]["visits"];
    _count: { appointments: number; medicalRecords: number };
  };
  backHref: string;
  backLabel: string;
  appointmentDetailHref?: (appointmentId: string) => string;
};

export function PatientDetailView({
  patient,
  backHref,
  backLabel,
  appointmentDetailHref,
}: PatientDetailViewProps) {
  return (
    <div>
      <Button variant="ghost" size="sm" className="mb-4 gap-2" asChild>
        <Link href={backHref}>
          <ArrowLeft className="size-4" />
          {backLabel}
        </Link>
      </Button>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle className="text-2xl">{patient.name}</CardTitle>
              <CardDescription className="mt-1">
                <PatientId id={patient.id} />
              </CardDescription>
            </div>
            <Badge variant="secondary">{SPECIES_LABELS[patient.species]}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            {patient.breed && (
              <div>
                <dt className="font-medium text-muted-foreground">Breed</dt>
                <dd>{patient.breed}</dd>
              </div>
            )}
            {patient.age != null && (
              <div>
                <dt className="font-medium text-muted-foreground">Age</dt>
                <dd>{patient.age} years</dd>
              </div>
            )}
            {patient.weight != null && (
              <div>
                <dt className="font-medium text-muted-foreground">Weight</dt>
                <dd>{patient.weight.toString()} kg</dd>
              </div>
            )}
            <div>
              <dt className="font-medium text-muted-foreground">Owner</dt>
              <dd>
                {patient.owner.name}
                {patient.owner.phone && (
                  <span className="block text-muted-foreground">{patient.owner.phone}</span>
                )}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-muted-foreground">Total visits</dt>
              <dd>{patient._count.appointments}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Visit history</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          All clinic visits for this patient, newest first.
        </p>
        <div className="mt-4">
          <VisitHistory
            visits={patient.appointments}
            appointmentDetailHref={appointmentDetailHref}
          />
        </div>
      </div>
    </div>
  );
}

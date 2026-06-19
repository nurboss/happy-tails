import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AppointmentSummary } from "@/components/appointments/appointment-summary";
import { TreatmentForm } from "@/components/doctor/treatment-form";
import { getAppointmentWithDetails } from "@/lib/appointments/queries";
import { requireUser } from "@/lib/auth/session";
import prisma from "@/lib/prisma";
import { Button } from "@/components/ui/button";

type PageProps = { params: Promise<{ id: string }> };

export default async function DoctorTreatmentPage({ params }: PageProps) {
  const user = await requireUser(["DOCTOR", "ADMIN"]);
  const { id } = await params;

  const appointment = await getAppointmentWithDetails(id);
  if (!appointment) notFound();
  if (user.role === "DOCTOR" && appointment.doctorId !== user.id) notFound();

  const medicines = await prisma.inventory.findMany({
    where: { pool: "CLINICAL", quantity: { gt: 0 } },
    orderBy: { name: "asc" },
  });

  const defaults = appointment.medicalRecord
    ? {
        weight: appointment.medicalRecord.weight
          ? Number(appointment.medicalRecord.weight)
          : undefined,
        temperature: appointment.medicalRecord.temperature
          ? Number(appointment.medicalRecord.temperature)
          : undefined,
        diagnosis: appointment.medicalRecord.diagnosis ?? "",
        clinicalNotes: appointment.medicalRecord.clinicalNotes ?? "",
        prescriptions: appointment.medicalRecord.prescriptionItems.map((p) => ({
          inventoryId: p.inventoryId,
          dosage: p.dosage,
          quantity: p.quantity,
          instructions: p.instructions ?? undefined,
        })),
      }
    : undefined;

  const patientHref =
    user.role === "ADMIN"
      ? `/admin/patients/${appointment.pet.id}`
      : `/doctor/patients/${appointment.pet.id}`;

  return (
    <div>
      <Button variant="ghost" size="sm" className="mb-4 gap-2" asChild>
        <Link href="/doctor">
          <ArrowLeft className="size-4" />
          Back to queue
        </Link>
      </Button>

      <h1 className="mb-6 text-2xl font-bold">Appointment — {appointment.pet.name}</h1>

      <AppointmentSummary
        appointment={appointment}
        patientHref={patientHref}
        showMedicalRecord={!!appointment.medicalRecord}
      />

      <div className="mt-8 max-w-2xl rounded-xl border border-border/60 bg-card p-6">
        <h2 className="mb-4 text-lg font-semibold">
          {appointment.medicalRecord ? "Update treatment record" : "Record treatment"}
        </h2>
        <TreatmentForm
          appointmentId={id}
          medicines={medicines.map((m) => ({
            id: m.id,
            name: m.name,
            quantity: m.quantity,
          }))}
          defaults={defaults}
        />
      </div>
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AppointmentSummary } from "@/components/appointments/appointment-summary";
import { getAppointmentWithDetails } from "@/lib/appointments/queries";
import { requireUser } from "@/lib/auth/session";
import { Button } from "@/components/ui/button";

type PageProps = { params: Promise<{ id: string }> };

export default async function AdminAppointmentDetailPage({ params }: PageProps) {
  await requireUser(["ADMIN"]);
  const { id } = await params;

  const appointment = await getAppointmentWithDetails(id);
  if (!appointment) notFound();

  return (
    <div>
      <Button variant="ghost" size="sm" className="mb-4 gap-2" asChild>
        <Link href="/admin/appointments">
          <ArrowLeft className="size-4" />
          Back to appointments
        </Link>
      </Button>

      <h1 className="mb-6 text-2xl font-bold">Appointment details</h1>

      <AppointmentSummary
        appointment={appointment}
        patientHref={`/admin/patients/${appointment.pet.id}`}
      />
    </div>
  );
}

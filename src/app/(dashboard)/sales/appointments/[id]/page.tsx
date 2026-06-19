import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AppointmentSummary } from "@/components/appointments/appointment-summary";
import { AppointmentStatusActions } from "@/components/appointments/status-actions";
import { getAllowedTransitions } from "@/lib/auth/appointments";
import { getAppointmentWithDetails } from "@/lib/appointments/queries";
import { requireUser } from "@/lib/auth/session";
import { Button } from "@/components/ui/button";

type PageProps = { params: Promise<{ id: string }> };

export default async function SalesAppointmentDetailPage({ params }: PageProps) {
  const user = await requireUser(["SALES", "ADMIN"]);
  const { id } = await params;

  const appointment = await getAppointmentWithDetails(id);
  if (!appointment) notFound();

  return (
    <div>
      <Button variant="ghost" size="sm" className="mb-4 gap-2" asChild>
        <Link href="/sales">
          <ArrowLeft className="size-4" />
          Back to appointments
        </Link>
      </Button>

      <h1 className="mb-6 text-2xl font-bold">Appointment details</h1>

      <AppointmentSummary
        appointment={appointment}
        patientHref={
          user.role === "ADMIN"
            ? `/admin/patients/${appointment.pet.id}`
            : undefined
        }
        actions={
          <div className="rounded-xl border border-border/60 bg-card p-4">
            <p className="mb-3 text-sm font-medium">Update status</p>
            <AppointmentStatusActions
              appointmentId={appointment.id}
              currentStatus={appointment.status}
              allowed={getAllowedTransitions(user.role, appointment.status)}
            />
          </div>
        }
      />
    </div>
  );
}

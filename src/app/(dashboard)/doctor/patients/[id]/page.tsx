import { notFound } from "next/navigation";
import { PatientDetailView } from "@/components/patients/patient-detail-view";
import { getPatientWithHistory } from "@/lib/appointments/queries";
import { requireUser } from "@/lib/auth/session";

type PageProps = { params: Promise<{ id: string }> };

export default async function DoctorPatientDetailPage({ params }: PageProps) {
  await requireUser(["DOCTOR", "ADMIN"]);
  const { id } = await params;

  const patient = await getPatientWithHistory(id);
  if (!patient) notFound();

  return (
    <PatientDetailView
      patient={patient}
      backHref="/doctor/patients"
      backLabel="Back to patients"
      appointmentDetailHref={(appointmentId) => `/doctor/appointments/${appointmentId}`}
    />
  );
}

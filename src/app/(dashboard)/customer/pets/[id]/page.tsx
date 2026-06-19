import { notFound } from "next/navigation";
import { PatientDetailView } from "@/components/patients/patient-detail-view";
import { getPatientWithHistory } from "@/lib/appointments/queries";
import { requireUser } from "@/lib/auth/session";

type PageProps = { params: Promise<{ id: string }> };

export default async function CustomerPetDetailPage({ params }: PageProps) {
  const user = await requireUser(["CUSTOMER"]);
  const { id } = await params;

  const patient = await getPatientWithHistory(id);
  if (!patient || patient.ownerId !== user.id) notFound();

  return (
    <PatientDetailView
      patient={patient}
      backHref="/customer/pets"
      backLabel="Back to my pets"
      appointmentDetailHref={(appointmentId) => `/customer/appointments/${appointmentId}`}
    />
  );
}

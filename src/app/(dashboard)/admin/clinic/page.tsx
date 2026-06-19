import { ClinicMedicineManager } from "@/components/admin/clinic-medicine-manager";

export default function AdminClinicPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Clinic medicine</h1>
      <p className="mt-1 text-muted-foreground">
        Add, edit, or remove medicines used in prescriptions and clinic care.
      </p>
      <div className="mt-6">
        <ClinicMedicineManager />
      </div>
    </div>
  );
}

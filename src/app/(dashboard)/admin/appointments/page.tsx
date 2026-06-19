import { AppointmentsManager } from "@/components/admin/appointments-manager";

export default function AdminAppointmentsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Booking management</h1>
      <p className="mt-1 text-muted-foreground">
        Create, edit, and cancel appointments.
      </p>
      <div className="mt-6">
        <AppointmentsManager />
      </div>
    </div>
  );
}

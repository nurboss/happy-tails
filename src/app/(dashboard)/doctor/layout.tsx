import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireUser } from "@/lib/auth/session";

export default async function DoctorLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser(["DOCTOR", "ADMIN"]);
  return (
    <DashboardShell role="DOCTOR" userName={user.name}>
      {children}
    </DashboardShell>
  );
}

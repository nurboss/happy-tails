import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireUser } from "@/lib/auth/session";

export default async function SalesLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser(["SALES", "ADMIN"]);
  return (
    <DashboardShell role="SALES" userName={user.name}>
      {children}
    </DashboardShell>
  );
}

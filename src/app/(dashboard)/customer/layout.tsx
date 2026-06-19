import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireUser } from "@/lib/auth/session";

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser(["CUSTOMER"]);
  return (
    <DashboardShell role={user.role} userName={user.name}>
      {children}
    </DashboardShell>
  );
}

import { AdminShell } from "@/components/admin/admin-shell";
import { requireUser } from "@/lib/auth/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser(["ADMIN"]);
  return <AdminShell userName={user.name} userEmail={user.email}>{children}</AdminShell>;
}

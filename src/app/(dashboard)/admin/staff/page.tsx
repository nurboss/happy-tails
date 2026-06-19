import { StaffManager } from "@/components/admin/staff-manager";

export default function AdminStaffPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Staff</h1>
      <p className="mt-1 text-muted-foreground">
        Manage clinic team members and roles.
      </p>
      <div className="mt-6">
        <StaffManager />
      </div>
    </div>
  );
}

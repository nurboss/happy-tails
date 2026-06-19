"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { UserRole } from "@/src/generated/prisma/enums";
import { BrandImage } from "@/components/brand-image";
import { BRAND } from "@/lib/brand";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LogOut } from "lucide-react";

type NavItem = { href: string; label: string };

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  CUSTOMER: [
    { href: "/customer", label: "Overview" },
    { href: "/customer/pets", label: "My pets" },
    { href: "/customer/orders", label: "Orders" },
    { href: "/customer/prescriptions", label: "Prescriptions" },
  ],
  DOCTOR: [
    { href: "/doctor", label: "Queue" },
    { href: "/doctor/patients", label: "Patients" },
  ],
  SALES: [
    { href: "/sales", label: "Appointments" },
    { href: "/sales/sell", label: "Store sales" },
    { href: "/sales/orders", label: "Orders" },
  ],
  ADMIN: [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/patients", label: "Patients" },
    { href: "/admin/appointments", label: "Appointments" },
    { href: "/admin/orders", label: "Orders" },
    { href: "/admin/products", label: "Products" },
    { href: "/admin/clinic", label: "Clinic medicine" },
    { href: "/admin/inventory", label: "Inventory" },
    { href: "/admin/staff", label: "Staff" },
    { href: "/admin/blog", label: "Blog" },
  ],
};

const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: "Admin",
  DOCTOR: "Doctor",
  SALES: "Sales",
  CUSTOMER: "Customer",
};

type DashboardShellProps = {
  role: UserRole;
  userName: string;
  children: React.ReactNode;
};

export function DashboardShell({ role, userName, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const nav = NAV_BY_ROLE[role];

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="dashboard-canvas min-h-screen">
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/" className="relative h-9 w-32 shrink-0 sm:h-10 sm:w-36">
              <BrandImage
                src={BRAND.assets.logo}
                alt={BRAND.name}
                fill
                className="object-contain object-left"
                sizes="144px"
              />
            </Link>
            <div className="hidden h-8 w-px bg-border/80 sm:block" />
            <span className="hidden rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary sm:inline">
              {ROLE_LABELS[role]} portal
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden max-w-[160px] truncate text-sm text-muted-foreground md:inline">
              {userName}
            </span>
            <Button variant="outline" size="sm" className="gap-1.5" onClick={logout}>
              <LogOut className="size-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
        <nav
          className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-3 sm:px-6"
          aria-label="Dashboard"
        >
          {nav.map((item) => {
            const isActive =
              item.href === pathname ||
              (item.href !== "/admin" &&
                item.href !== "/customer" &&
                item.href !== "/doctor" &&
                item.href !== "/sales" &&
                pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}

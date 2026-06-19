"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  LayoutDashboard,
  Package,
  PawPrint,
  PenLine,
  Pill,
  ShoppingBag,
  Users,
  Warehouse,
} from "lucide-react";
import { BrandImage } from "@/components/brand-image";
import { BRAND } from "@/lib/brand";
import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const NAV_MAIN = [
  { title: "Dashboard", url: "/admin", icon: LayoutDashboard },
  { title: "Patients", url: "/admin/patients", icon: PawPrint },
  { title: "Appointments", url: "/admin/appointments", icon: CalendarDays },
  { title: "Orders", url: "/admin/orders", icon: ShoppingBag },
  { title: "Products", url: "/admin/products", icon: Package },
  { title: "Clinic medicine", url: "/admin/clinic", icon: Pill },
  { title: "Inventory", url: "/admin/inventory", icon: Warehouse },
  { title: "Staff", url: "/admin/staff", icon: Users },
  { title: "Blog", url: "/admin/blog", icon: PenLine },
] as const;

type AppSidebarProps = React.ComponentProps<typeof Sidebar> & {
  user: { name: string; email: string };
};

export function AppSidebar({ user, ...props }: AppSidebarProps) {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader className="border-b border-sidebar-border/80">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              size="lg"
              className="data-[slot=sidebar-menu-button]:h-auto! data-[slot=sidebar-menu-button]:px-2! data-[slot=sidebar-menu-button]:py-3!"
            >
              <Link href="/admin" className="gap-3">
                <div className="relative size-9 shrink-0 overflow-hidden rounded-lg bg-background/80 ring-1 ring-sidebar-border">
                  <BrandImage
                    src={BRAND.assets.logo}
                    alt={BRAND.name}
                    fill
                    className="object-contain p-0.5"
                    sizes="36px"
                  />
                </div>
                <div className="grid flex-1 text-left leading-tight">
                  <span className="truncate text-sm font-semibold">{BRAND.name}</span>
                  <span className="truncate text-xs text-sidebar-foreground/70">
                    Admin portal
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain
          label="Clinic operations"
          items={NAV_MAIN.map((item) => ({
            ...item,
            isActive:
              item.url === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.url),
          }))}
        />
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border/80">
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  );
}

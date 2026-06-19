import Link from "next/link";
import { CalendarDays, PawPrint, ShoppingBag, FileText } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import prisma from "@/lib/prisma";
import { Button } from "@/components/ui/button";

export default async function CustomerDashboardPage() {
  const user = await requireUser(["CUSTOMER"]);

  const [pets, orders, appointments] = await Promise.all([
    prisma.pet.count({ where: { ownerId: user.id } }),
    prisma.order.count({ where: { customerId: user.id } }),
    prisma.appointment.count({
      where: { ownerId: user.id, status: { not: "CANCELLED" } },
    }),
  ]);

  const cards = [
    { label: "My pets", value: pets, href: "/customer/pets", icon: PawPrint },
    { label: "Orders", value: orders, href: "/customer/orders", icon: ShoppingBag },
    { label: "Appointments", value: appointments, href: "/appointments/book", icon: CalendarDays },
    { label: "Prescriptions", value: "View", href: "/customer/prescriptions", icon: FileText },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold">Welcome, {user.name}</h1>
      <p className="mt-1 text-muted-foreground">Manage your pets, orders, and health records.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="rounded-xl border border-border/60 bg-card p-5 shadow-xs transition-colors hover:border-primary/40"
          >
            <card.icon className="size-5 text-primary" />
            <p className="mt-3 text-2xl font-bold">{card.value}</p>
            <p className="text-sm text-muted-foreground">{card.label}</p>
          </Link>
        ))}
      </div>
      <Button className="mt-8 gap-2" asChild>
        <Link href="/appointments/book">
          <CalendarDays className="size-4" />
          Book new appointment
        </Link>
      </Button>
    </div>
  );
}

import { requireUser } from "@/lib/auth/session";
import prisma from "@/lib/prisma";
import { formatPrice } from "@/lib/products";
import { AdminActivityChart } from "@/components/admin/admin-activity-chart";
import { RecentAppointmentsTable } from "@/components/admin/recent-appointments-table";
import { SectionCards } from "@/components/section-cards";
import {
  CalendarDays,
  ShoppingBag,
  TrendingUp,
  Warehouse,
} from "lucide-react";

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function buildChartSeries(
  days: number,
  appointments: { scheduledAt: Date }[],
  orders: { createdAt: Date }[]
) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const points = Array.from({ length: days }, (_, index) => {
    const day = new Date(today);
    day.setDate(today.getDate() - (days - 1 - index));
    const key = dateKey(day);
    return {
      date: key,
      appointments: 0,
      orders: 0,
    };
  });

  const indexByDate = new Map(points.map((point, index) => [point.date, index]));

  for (const appointment of appointments) {
    const key = dateKey(appointment.scheduledAt);
    const index = indexByDate.get(key);
    if (index !== undefined) points[index].appointments += 1;
  }

  for (const order of orders) {
    const key = dateKey(order.createdAt);
    const index = indexByDate.get(key);
    if (index !== undefined) points[index].orders += 1;
  }

  return points;
}

export default async function AdminDashboardPage() {
  await requireUser(["ADMIN"]);

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);
  const chartStart = new Date(todayStart);
  chartStart.setDate(chartStart.getDate() - 89);

  const [
    appointmentsToday,
    pendingOrders,
    inventories,
    revenue,
    recentAppointments,
    chartAppointments,
    chartOrders,
    customers,
  ] = await Promise.all([
    prisma.appointment.count({
      where: { scheduledAt: { gte: todayStart, lte: todayEnd } },
    }),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.inventory.findMany({
      select: { quantity: true, lowStockThreshold: true },
    }),
    prisma.order.aggregate({ _sum: { total: true } }),
    prisma.appointment.findMany({
      orderBy: { scheduledAt: "desc" },
      take: 8,
      include: {
        pet: { select: { name: true } },
        owner: { select: { name: true } },
        doctor: { select: { name: true } },
      },
    }),
    prisma.appointment.findMany({
      where: { scheduledAt: { gte: chartStart } },
      select: { scheduledAt: true },
    }),
    prisma.order.findMany({
      where: { createdAt: { gte: chartStart } },
      select: { createdAt: true },
    }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
  ]);

  const lowStockCount = inventories.filter(
    (item) => item.quantity <= item.lowStockThreshold
  ).length;

  const cards = [
    {
      label: "Appointments today",
      value: appointmentsToday,
      footer: "Scheduled for today",
      hint: "Across all doctors",
      trend: "up" as const,
      trendLabel: "Live",
      icon: CalendarDays,
      accent: "primary" as const,
    },
    {
      label: "Pending orders",
      value: pendingOrders,
      footer: "Awaiting fulfillment",
      hint: "Shop checkout queue",
      trend: pendingOrders > 0 ? ("up" as const) : ("down" as const),
      trendLabel: pendingOrders > 0 ? "Action needed" : "Clear",
      icon: ShoppingBag,
      accent: "accent" as const,
    },
    {
      label: "Low stock items",
      value: lowStockCount,
      footer: "Clinical and retail inventory",
      hint: "Below threshold",
      trend: lowStockCount > 0 ? ("down" as const) : ("up" as const),
      trendLabel: lowStockCount > 0 ? "Restock" : "Healthy",
      icon: Warehouse,
      accent: "warning" as const,
    },
    {
      label: "Total revenue",
      value: formatPrice(revenue._sum.total?.toString() ?? "0"),
      footer: `${customers} registered customers`,
      hint: "All-time shop revenue",
      trend: "up" as const,
      trendLabel: "BDT",
      icon: TrendingUp,
      accent: "neutral" as const,
    },
  ];

  const chartData = buildChartSeries(90, chartAppointments, chartOrders);

  return (
    <>
      <SectionCards cards={cards} />
      <AdminActivityChart data={chartData} />
      <RecentAppointmentsTable
        rows={recentAppointments.map((appointment) => ({
          id: appointment.id,
          petName: appointment.pet.name,
          ownerName: appointment.owner.name,
          doctorName: appointment.doctor?.name ?? null,
          status: appointment.status,
          scheduledAt: appointment.scheduledAt.toISOString(),
        }))}
      />
    </>
  );
}

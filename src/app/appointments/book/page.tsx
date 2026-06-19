import type { Metadata } from "next";
import { BookingWizard } from "@/components/appointments/booking-wizard";
import prisma from "@/lib/prisma";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Book Appointment",
  description: `Schedule a veterinary appointment at ${BRAND.name}, East Nasirabad, Chattogram.`,
};

export default async function BookAppointmentPage() {
  const doctors = await prisma.user
    .findMany({
      where: { role: "DOCTOR" },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    })
    .catch(() => []);

  return <BookingWizard doctors={doctors} />;
}

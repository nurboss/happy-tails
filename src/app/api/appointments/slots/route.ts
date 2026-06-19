import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  filterAvailableSlots,
  generateTimeSlots,
  isSlotInPast,
  slotIsBooked,
  toScheduledAt,
} from "@/lib/appointments/slots";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const doctorId = searchParams.get("doctorId");
  const date = searchParams.get("date");

  if (!doctorId || !date) {
    return NextResponse.json(
      { error: "doctorId and date are required" },
      { status: 400 }
    );
  }

  const doctor = await prisma.user.findFirst({
    where: { id: doctorId, role: "DOCTOR" },
    select: { id: true },
  });

  if (!doctor) {
    return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
  }

  const dayStart = toScheduledAt(date, "00:00");
  const dayEnd = toScheduledAt(date, "23:59");

  const existing = await prisma.appointment.findMany({
    where: {
      doctorId,
      scheduledAt: { gte: dayStart, lte: dayEnd },
      status: { not: "CANCELLED" },
    },
    select: { scheduledAt: true },
  });

  const allSlots = generateTimeSlots(date);
  const slots = allSlots.filter((time) => {
    if (isSlotInPast(date, time)) return false;
    return !existing.some((appointment) =>
      slotIsBooked(appointment.scheduledAt, date, time)
    );
  });

  return NextResponse.json({ slots });
}

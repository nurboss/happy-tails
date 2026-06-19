import { NextResponse } from "next/server";
import { AppointmentStatus } from "@/src/generated/prisma/enums";
import prisma from "@/lib/prisma";
import { toScheduledAt } from "@/lib/appointments/slots";
import { parseBookingPayload } from "@/lib/validations/appointment";
import { hashPassword } from "@/lib/auth/password";

const SLOT_MS = 30 * 60 * 1000;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = parseBookingPayload(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid booking data",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const scheduledDate = toScheduledAt(data.appointmentDate, data.appointmentTime);

    if (Number.isNaN(scheduledDate.getTime())) {
      return NextResponse.json({ error: "Invalid appointment time" }, { status: 400 });
    }

    if (scheduledDate.getTime() <= Date.now()) {
      return NextResponse.json(
        { error: "Appointment must be in the future" },
        { status: 400 }
      );
    }

    const doctor = await prisma.user.findFirst({
      where: { id: data.doctorId, role: "DOCTOR" },
      select: { id: true, name: true },
    });

    if (!doctor) {
      return NextResponse.json({ error: "Selected doctor not found" }, { status: 404 });
    }

    const slotEnd = new Date(scheduledDate.getTime() + SLOT_MS);
    const conflict = await prisma.appointment.findFirst({
      where: {
        doctorId: data.doctorId,
        scheduledAt: { gte: scheduledDate, lt: slotEnd },
        status: { not: AppointmentStatus.CANCELLED },
      },
      select: { id: true },
    });

    if (conflict) {
      return NextResponse.json(
        { error: "This time slot is no longer available. Please choose another." },
        { status: 409 }
      );
    }

    const guestPassword = await hashPassword(
      `guest-${data.ownerEmail}-${Date.now()}`
    );

    const appointment = await prisma.$transaction(async (tx) => {
      const customer = await tx.user.upsert({
        where: { email: data.ownerEmail.toLowerCase() },
        update: {
          name: data.ownerName,
          phone: data.ownerPhone,
        },
        create: {
          email: data.ownerEmail.toLowerCase(),
          name: data.ownerName,
          phone: data.ownerPhone,
          passwordHash: guestPassword,
          role: "CUSTOMER",
        },
      });

      const newPet = await tx.pet.create({
        data: {
          ownerId: customer.id,
          name: data.petName,
          species: data.petSpecies,
          breed: data.petBreed || null,
          age: data.petAge ?? null,
        },
      });

      return tx.appointment.create({
        data: {
          petId: newPet.id,
          ownerId: customer.id,
          doctorId: data.doctorId,
          scheduledAt: scheduledDate,
          reason: data.reason || null,
          status: AppointmentStatus.PENDING,
        },
        select: {
          id: true,
          scheduledAt: true,
          status: true,
          doctor: { select: { name: true } },
          pet: { select: { name: true, species: true } },
          owner: { select: { name: true, email: true, phone: true } },
        },
      });
    });

    return NextResponse.json({ appointment }, { status: 201 });
  } catch (error) {
    console.error("Appointment booking failed:", error);
    return NextResponse.json(
      { error: "Failed to create appointment. Please try again." },
      { status: 500 }
    );
  }
}

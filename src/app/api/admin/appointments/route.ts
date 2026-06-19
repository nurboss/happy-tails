import { NextResponse } from "next/server";
import { AppointmentStatus, UserRole } from "@/src/generated/prisma/enums";
import { toScheduledAt } from "@/lib/appointments/slots";
import { hashPassword } from "@/lib/auth/password";
import { getCurrentUser } from "@/lib/auth/session";
import prisma from "@/lib/prisma";
import { adminAppointmentFormSchema } from "@/lib/validations/admin-appointment";

const SLOT_MS = 30 * 60 * 1000;

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [appointments, doctors] = await Promise.all([
    prisma.appointment.findMany({
      include: {
        pet: { select: { id: true, name: true, species: true } },
        owner: { select: { name: true, email: true, phone: true } },
        doctor: { select: { id: true, name: true } },
      },
      orderBy: { scheduledAt: "desc" },
      take: 100,
    }),
    prisma.user.findMany({
      where: { role: UserRole.DOCTOR },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return NextResponse.json({
    doctors,
    appointments: appointments.map((a) => ({
      ...a,
      scheduledAt: a.scheduledAt.toISOString(),
      createdAt: a.createdAt.toISOString(),
      updatedAt: a.updatedAt.toISOString(),
    })),
  });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = adminAppointmentFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid data", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const scheduledAt = toScheduledAt(data.appointmentDate, data.appointmentTime);

  if (Number.isNaN(scheduledAt.getTime())) {
    return NextResponse.json({ error: "Invalid appointment time" }, { status: 400 });
  }

  if (data.doctorId) {
    const doctor = await prisma.user.findFirst({
      where: { id: data.doctorId, role: UserRole.DOCTOR },
    });
    if (!doctor) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    }

    const slotEnd = new Date(scheduledAt.getTime() + SLOT_MS);
    const conflict = await prisma.appointment.findFirst({
      where: {
        doctorId: data.doctorId,
        scheduledAt: { gte: scheduledAt, lt: slotEnd },
        status: { not: AppointmentStatus.CANCELLED },
      },
    });
    if (conflict) {
      return NextResponse.json({ error: "Doctor has a conflicting appointment at this time" }, { status: 409 });
    }
  }

  const guestPassword = await hashPassword(`guest-${data.ownerEmail}-${Date.now()}`);

  const appointment = await prisma.$transaction(async (tx) => {
    const owner = await tx.user.upsert({
      where: { email: data.ownerEmail.toLowerCase() },
      update: { name: data.ownerName, phone: data.ownerPhone },
      create: {
        email: data.ownerEmail.toLowerCase(),
        name: data.ownerName,
        phone: data.ownerPhone,
        passwordHash: guestPassword,
        role: UserRole.CUSTOMER,
      },
    });

    let pet = await tx.pet.findFirst({
      where: { ownerId: owner.id, name: data.petName },
    });

    if (!pet) {
      pet = await tx.pet.create({
        data: {
          ownerId: owner.id,
          name: data.petName,
          species: data.petSpecies,
        },
      });
    }

    return tx.appointment.create({
      data: {
        petId: pet.id,
        ownerId: owner.id,
        doctorId: data.doctorId && data.doctorId !== "none" ? data.doctorId : null,
        scheduledAt,
        reason: data.reason,
        notes: data.notes,
        status: (data.status as AppointmentStatus) ?? AppointmentStatus.PENDING,
      },
      include: {
        pet: { select: { id: true, name: true, species: true } },
        owner: { select: { name: true, email: true, phone: true } },
        doctor: { select: { id: true, name: true } },
      },
    });
  });

  return NextResponse.json(
    {
      appointment: {
        ...appointment,
        scheduledAt: appointment.scheduledAt.toISOString(),
        createdAt: appointment.createdAt.toISOString(),
        updatedAt: appointment.updatedAt.toISOString(),
      },
    },
    { status: 201 }
  );
}

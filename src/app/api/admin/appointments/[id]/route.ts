import { NextResponse } from "next/server";
import type { AppointmentStatus } from "@/src/generated/prisma/enums";
import { AppointmentStatus as AppointmentStatusEnum, UserRole } from "@/src/generated/prisma/enums";
import { toScheduledAt } from "@/lib/appointments/slots";
import { getCurrentUser } from "@/lib/auth/session";
import prisma from "@/lib/prisma";
import { adminAppointmentPatchSchema } from "@/lib/validations/admin-appointment";

const SLOT_MS = 30 * 60 * 1000;

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = adminAppointmentPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }

  const existing = await prisma.appointment.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const data = parsed.data;
  const updateData: {
    status?: AppointmentStatus;
    doctorId?: string | null;
    scheduledAt?: Date;
    reason?: string | null;
    notes?: string | null;
  } = {};

  if (data.status) updateData.status = data.status as AppointmentStatus;
  if (data.reason !== undefined) updateData.reason = data.reason || null;
  if (data.notes !== undefined) updateData.notes = data.notes || null;

  if (data.doctorId !== undefined) {
    if (data.doctorId) {
      const doctor = await prisma.user.findFirst({
        where: { id: data.doctorId, role: UserRole.DOCTOR },
      });
      if (!doctor) {
        return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
      }
    }
    updateData.doctorId = data.doctorId;
  }

  if (data.appointmentDate && data.appointmentTime) {
    const scheduledAt = toScheduledAt(data.appointmentDate, data.appointmentTime);
    if (Number.isNaN(scheduledAt.getTime())) {
      return NextResponse.json({ error: "Invalid appointment time" }, { status: 400 });
    }
    updateData.scheduledAt = scheduledAt;
  }

  const doctorId = updateData.doctorId ?? existing.doctorId;
  const scheduledAt = updateData.scheduledAt ?? existing.scheduledAt;

  if (doctorId && scheduledAt) {
    const slotEnd = new Date(scheduledAt.getTime() + SLOT_MS);
    const conflict = await prisma.appointment.findFirst({
      where: {
        id: { not: id },
        doctorId,
        scheduledAt: { gte: scheduledAt, lt: slotEnd },
        status: { not: AppointmentStatusEnum.CANCELLED },
      },
    });
    if (conflict) {
      return NextResponse.json({ error: "Doctor has a conflicting appointment at this time" }, { status: 409 });
    }
  }

  const updated = await prisma.appointment.update({
    where: { id },
    data: updateData,
    include: {
      pet: { select: { name: true, species: true } },
      owner: { select: { name: true, email: true, phone: true } },
      doctor: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json({
    appointment: {
      ...updated,
      scheduledAt: updated.scheduledAt.toISOString(),
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt.toISOString(),
    },
  });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;

  await prisma.appointment.update({
    where: { id },
    data: { status: "CANCELLED" },
  });

  return NextResponse.json({ ok: true });
}

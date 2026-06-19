import { NextResponse } from "next/server";
import { z } from "zod";
import type { AppointmentStatus } from "@/src/generated/prisma/enums";
import { canTransition } from "@/lib/auth/appointments";
import { getCurrentUser } from "@/lib/auth/session";
import prisma from "@/lib/prisma";

const schema = z.object({
  status: z.enum([
    "PENDING",
    "CONFIRMED",
    "CHECKED_IN",
    "IN_TREATMENT",
    "COMPLETED",
    "CANCELLED",
  ]),
});

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const appointment = await prisma.appointment.findUnique({ where: { id } });
  if (!appointment) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const nextStatus = parsed.data.status as AppointmentStatus;
  if (!canTransition(user.role, appointment.status, nextStatus)) {
    return NextResponse.json({ error: "Transition not allowed" }, { status: 403 });
  }

  const updated = await prisma.appointment.update({
    where: { id },
    data: { status: nextStatus },
  });

  return NextResponse.json({ appointment: updated });
}

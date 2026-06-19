import { NextResponse } from "next/server";
import { UserRole } from "@/src/generated/prisma/enums";
import { getCurrentUser } from "@/lib/auth/session";
import { hashPassword } from "@/lib/auth/password";
import prisma from "@/lib/prisma";
import { staffPatchSchema } from "@/lib/validations/staff";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = staffPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { id } });
  if (!existing || existing.role === UserRole.CUSTOMER) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const data = parsed.data;
  const updateData: {
    name?: string;
    email?: string;
    phone?: string;
    role?: UserRole;
    passwordHash?: string;
  } = {};

  if (data.name) updateData.name = data.name;
  if (data.email) updateData.email = data.email.toLowerCase();
  if (data.phone !== undefined) updateData.phone = data.phone;
  if (data.role) updateData.role = data.role as UserRole;
  if (data.password) updateData.passwordHash = await hashPassword(data.password);

  try {
    const member = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ staff: member });
  } catch {
    return NextResponse.json({ error: "Update failed. Email may already be in use." }, { status: 409 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;

  if (id === user.id) {
    return NextResponse.json({ error: "You cannot delete your own account" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({
    where: { id },
    include: {
      _count: {
        select: {
          appointmentsAsDoctor: true,
          medicalRecords: true,
          blogPosts: true,
        },
      },
    },
  });

  if (!existing || existing.role === UserRole.CUSTOMER) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (
    existing._count.appointmentsAsDoctor > 0 ||
    existing._count.medicalRecords > 0 ||
    existing._count.blogPosts > 0
  ) {
    return NextResponse.json(
      { error: "Cannot delete staff with appointments, records, or blog posts." },
      { status: 409 }
    );
  }

  await prisma.user.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

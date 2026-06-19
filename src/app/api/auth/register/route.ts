import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import { ROLE_HOME } from "@/lib/auth/constants";
import { signToken } from "@/lib/auth/jwt";
import { hashPassword } from "@/lib/auth/password";
import { authCookieOptions } from "@/lib/auth/session";
import { registerSchema } from "@/lib/validations/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });

    if (
      existing &&
      !existing.passwordHash.includes("guest.") &&
      !existing.passwordHash.includes("placeholder")
    ) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const passwordHash = await hashPassword(parsed.data.password);

    const user = existing
      ? await prisma.user.update({
          where: { email },
          data: {
            name: parsed.data.name,
            phone: parsed.data.phone || null,
            passwordHash,
            role: "CUSTOMER",
          },
        })
      : await prisma.user.create({
          data: {
            email,
            name: parsed.data.name,
            phone: parsed.data.phone || null,
            passwordHash,
            role: "CUSTOMER",
          },
        });

    const token = await signToken({
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    const cookieStore = await cookies();
    cookieStore.set(authCookieOptions(token));

    return NextResponse.json({
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
      redirect: ROLE_HOME[user.role],
    });
  } catch (error) {
    console.error("Register failed:", error);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}

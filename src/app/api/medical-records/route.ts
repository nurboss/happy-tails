import { NextResponse } from "next/server";
import { InventoryTransactionReason } from "@/src/generated/prisma/enums";
import { getCurrentUser } from "@/lib/auth/session";
import { canTransition } from "@/lib/auth/appointments";
import prisma from "@/lib/prisma";
import { medicalRecordSchema } from "@/lib/validations/medical-record";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || !["DOCTOR", "ADMIN"].includes(user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = medicalRecordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid data" }, { status: 400 });
    }

    const { appointmentId, prescriptions, ...recordData } = parsed.data;

    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: { medicalRecord: true },
    });

    if (!appointment) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }

    if (user.role === "DOCTOR" && appointment.doctorId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const record = await prisma.$transaction(async (tx) => {
      if (appointment.status === "CHECKED_IN" && canTransition(user.role, "CHECKED_IN", "IN_TREATMENT")) {
        await tx.appointment.update({
          where: { id: appointmentId },
          data: { status: "IN_TREATMENT" },
        });
      }

      const medicalRecord = appointment.medicalRecord
        ? await tx.medicalRecord.update({
            where: { id: appointment.medicalRecord.id },
            data: {
              weight: recordData.weight,
              temperature: recordData.temperature,
              diagnosis: recordData.diagnosis,
              clinicalNotes: recordData.clinicalNotes,
            },
          })
        : await tx.medicalRecord.create({
            data: {
              appointmentId,
              petId: appointment.petId,
              doctorId: user.id,
              weight: recordData.weight,
              temperature: recordData.temperature,
              diagnosis: recordData.diagnosis,
              clinicalNotes: recordData.clinicalNotes,
            },
          });

      if (!appointment.medicalRecord && prescriptions.length > 0) {
        await tx.prescriptionItem.deleteMany({
          where: { medicalRecordId: medicalRecord.id },
        });
      } else if (appointment.medicalRecord) {
        await tx.prescriptionItem.deleteMany({
          where: { medicalRecordId: medicalRecord.id },
        });
      }

      for (const rx of prescriptions) {
        const inventory = await tx.inventory.findFirst({
          where: { id: rx.inventoryId, pool: "CLINICAL" },
        });
        if (!inventory) throw new Error("INVALID_INVENTORY");
        if (inventory.quantity < rx.quantity) throw new Error("INSUFFICIENT_STOCK");

        await tx.prescriptionItem.create({
          data: {
            medicalRecordId: medicalRecord.id,
            inventoryId: rx.inventoryId,
            dosage: rx.dosage,
            quantity: rx.quantity,
            instructions: rx.instructions,
          },
        });

        await tx.inventory.update({
          where: { id: rx.inventoryId },
          data: { quantity: { decrement: rx.quantity } },
        });

        await tx.inventoryTransaction.create({
          data: {
            inventoryId: rx.inventoryId,
            delta: -rx.quantity,
            reason: InventoryTransactionReason.PRESCRIPTION,
            referenceId: medicalRecord.id,
          },
        });
      }

      if (canTransition(user.role, "IN_TREATMENT", "COMPLETED")) {
        await tx.appointment.update({
          where: { id: appointmentId },
          data: { status: "COMPLETED" },
        });
      }

      return medicalRecord;
    });

    return NextResponse.json({ record }, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "INSUFFICIENT_STOCK") {
        return NextResponse.json({ error: "Insufficient clinical stock" }, { status: 409 });
      }
      if (error.message === "INVALID_INVENTORY") {
        return NextResponse.json({ error: "Invalid medicine selected" }, { status: 400 });
      }
    }
    console.error("Medical record failed:", error);
    return NextResponse.json({ error: "Failed to save record" }, { status: 500 });
  }
}

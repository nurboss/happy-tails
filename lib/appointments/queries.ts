import prisma from "@/lib/prisma";

export const appointmentDetailInclude = {
  pet: true,
  owner: { select: { id: true, name: true, email: true, phone: true } },
  doctor: { select: { id: true, name: true } },
  medicalRecord: {
    include: {
      prescriptionItems: {
        include: { inventory: { select: { name: true } } },
      },
    },
  },
} as const;

export async function getAppointmentWithDetails(id: string) {
  return prisma.appointment.findUnique({
    where: { id },
    include: appointmentDetailInclude,
  });
}

export const patientHistoryInclude = {
  owner: { select: { id: true, name: true, email: true, phone: true } },
  appointments: {
    orderBy: { scheduledAt: "desc" as const },
    include: {
      doctor: { select: { name: true } },
      medicalRecord: {
        include: {
          prescriptionItems: {
            include: { inventory: { select: { name: true } } },
          },
        },
      },
    },
  },
  _count: { select: { appointments: true, medicalRecords: true } },
} as const;

export async function getPatientWithHistory(petId: string) {
  return prisma.pet.findUnique({
    where: { id: petId },
    include: patientHistoryInclude,
  });
}

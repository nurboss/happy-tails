import { z } from "zod";
import { PET_SPECIES } from "@/lib/validations/appointment";

export const APPOINTMENT_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "CHECKED_IN",
  "IN_TREATMENT",
  "COMPLETED",
  "CANCELLED",
] as const;

export const adminAppointmentFormSchema = z.object({
  ownerName: z.string().trim().min(2),
  ownerEmail: z.string().trim().email(),
  ownerPhone: z.string().trim().optional(),
  petName: z.string().trim().min(1),
  petSpecies: z.enum(PET_SPECIES),
  doctorId: z.string().optional(),
  appointmentDate: z.string().min(1),
  appointmentTime: z.string().min(1),
  reason: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  status: z.enum(APPOINTMENT_STATUSES).optional(),
});

export const adminAppointmentPatchSchema = z.object({
  status: z.enum(APPOINTMENT_STATUSES).optional(),
  doctorId: z.string().nullable().optional(),
  appointmentDate: z.string().optional(),
  appointmentTime: z.string().optional(),
  reason: z.string().trim().optional(),
  notes: z.string().trim().optional(),
});

export type AdminAppointmentFormValues = z.input<typeof adminAppointmentFormSchema>;

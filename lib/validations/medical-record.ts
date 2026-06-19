import { z } from "zod";

export const prescriptionItemSchema = z.object({
  inventoryId: z.string().min(1),
  dosage: z.string().min(1),
  quantity: z.coerce.number().int().min(1),
  instructions: z.string().optional(),
});

export const medicalRecordSchema = z.object({
  appointmentId: z.string().min(1),
  weight: z.coerce.number().positive().optional(),
  temperature: z.coerce.number().positive().optional(),
  diagnosis: z.string().optional(),
  clinicalNotes: z.string().optional(),
  prescriptions: z.array(prescriptionItemSchema).default([]),
});

export type MedicalRecordInput = z.input<typeof medicalRecordSchema>;
export type MedicalRecordOutput = z.infer<typeof medicalRecordSchema>;

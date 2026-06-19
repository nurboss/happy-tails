import { z } from "zod";

export const PET_SPECIES = ["DOG", "CAT", "BIRD", "EXOTIC"] as const;

export const bookingSchema = z.object({
  ownerName: z.string().trim().min(2, "Name must be at least 2 characters"),
  ownerEmail: z.string().trim().email("Enter a valid email address"),
  ownerPhone: z
    .string()
    .trim()
    .min(10, "Enter a valid phone number")
    .max(20, "Phone number is too long"),
  petName: z.string().trim().min(1, "Pet name is required"),
  petSpecies: z.enum(PET_SPECIES, { message: "Select a species" }),
  petBreed: z.string().trim().optional(),
  petAge: z.preprocess(
    (val) => {
      if (val === "" || val === null || val === undefined) return undefined;
      const num = Number(val);
      return Number.isNaN(num) ? undefined : num;
    },
    z.number().int().min(0).max(50).optional()
  ),
  doctorId: z.string().min(1, "Select a doctor"),
  appointmentDate: z.string().min(1, "Select a date"),
  appointmentTime: z.string().min(1, "Select a time slot"),
  reason: z.string().trim().optional(),
});

export type BookingFormValues = z.input<typeof bookingSchema>;
export type BookingFormOutput = z.infer<typeof bookingSchema>;

export const ownerStepFields = [
  "ownerName",
  "ownerEmail",
  "ownerPhone",
] as const satisfies readonly (keyof BookingFormValues)[];

export const petStepFields = [
  "petName",
  "petSpecies",
  "petBreed",
  "petAge",
] as const satisfies readonly (keyof BookingFormValues)[];

export const scheduleStepFields = [
  "doctorId",
  "appointmentDate",
  "appointmentTime",
  "reason",
] as const satisfies readonly (keyof BookingFormValues)[];

export function parseBookingPayload(body: unknown) {
  return bookingSchema.safeParse(body);
}

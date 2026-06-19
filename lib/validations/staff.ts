import { z } from "zod";

export const STAFF_ROLES = ["ADMIN", "DOCTOR", "SALES"] as const;

export const staffFormSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Enter a valid email"),
  phone: z.string().trim().optional(),
  role: z.enum(STAFF_ROLES),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const staffPatchSchema = z.object({
  name: z.string().trim().min(2).optional(),
  email: z.string().trim().email().optional(),
  phone: z.string().trim().optional(),
  role: z.enum(STAFF_ROLES).optional(),
  password: z.string().min(8).optional(),
});

export type StaffFormValues = z.input<typeof staffFormSchema>;
export type StaffPatchValues = z.input<typeof staffPatchSchema>;

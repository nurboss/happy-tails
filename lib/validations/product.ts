import { z } from "zod";
import { PRODUCT_CATEGORIES } from "@/lib/products";

export const productImageSchema = z.object({
  url: z.string().url(),
  storagePath: z.string().optional().nullable(),
});

export const productFormSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  slug: z
    .string()
    .trim()
    .min(2)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens"),
  description: z.string().trim().optional(),
  category: z.enum(PRODUCT_CATEGORIES),
  costPrice: z.coerce.number().min(0, "Cost price cannot be negative"),
  price: z.coerce.number().positive("Sell price must be positive"),
  quantity: z.coerce.number().int().min(0, "Quantity cannot be negative"),
  imageUrl: z.string().optional(),
  images: z.array(productImageSchema).max(10, "Maximum 10 images per product").optional(),
  isActive: z.boolean().optional(),
});

export type ProductFormValues = z.input<typeof productFormSchema>;
export type ProductFormOutput = z.infer<typeof productFormSchema>;
export type ProductImageValues = z.infer<typeof productImageSchema>;

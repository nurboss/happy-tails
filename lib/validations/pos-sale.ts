import { z } from "zod";

export const posSaleItemSchema = z
  .object({
    productId: z.string().optional(),
    inventoryId: z.string().optional(),
    quantity: z.coerce.number().int().positive(),
  })
  .refine((item) => item.productId || item.inventoryId, {
    message: "Each item must reference a product or medicine",
  });

export const posSaleSchema = z.object({
  customerName: z.string().trim().min(2, "Customer name is required"),
  customerPhone: z.string().trim().min(6, "Phone number is required"),
  paymentMethod: z.enum(["CASH_ON_DELIVERY", "MOBILE_WALLET"]),
  items: z.array(posSaleItemSchema).min(1, "Add at least one item"),
});

export type PosSaleValues = z.infer<typeof posSaleSchema>;

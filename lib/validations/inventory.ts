import { z } from "zod";

export const INVENTORY_POOLS = ["CLINICAL", "RETAIL"] as const;

export const inventoryFormSchema = z.object({
  pool: z.enum(INVENTORY_POOLS),
  name: z.string().trim().min(1, "Name is required"),
  sku: z.string().trim().min(1, "SKU is required"),
  description: z.string().trim().optional(),
  quantity: z.coerce.number().int().min(0),
  lowStockThreshold: z.coerce.number().int().min(0).default(10),
  unit: z.string().trim().min(1).default("unit"),
  costPrice: z.coerce.number().min(0).optional(),
  sellPrice: z.coerce.number().positive().optional(),
});

export type InventoryFormValues = z.input<typeof inventoryFormSchema>;

export const inventoryPatchSchema = inventoryFormSchema.partial().extend({
  quantityDelta: z.coerce.number().int().optional(),
  adjustReason: z.enum(["RESTOCK", "ADJUSTMENT"]).optional(),
});

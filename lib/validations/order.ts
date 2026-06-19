import { z } from "zod";

export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
] as const;

export const ORDER_STATUS_LABELS: Record<(typeof ORDER_STATUSES)[number], string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export const PAYMENT_METHOD_LABELS = {
  CASH_ON_DELIVERY: "Cash on delivery",
  MOBILE_WALLET: "Mobile wallet",
} as const;

export const orderPatchSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  shippingName: z.string().trim().min(2).optional(),
  shippingPhone: z.string().trim().min(10).optional(),
  shippingAddress: z.string().trim().min(10).optional(),
});

export type OrderPatchValues = z.input<typeof orderPatchSchema>;

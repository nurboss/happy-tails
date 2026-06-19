import { z } from "zod";

export const checkoutSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  email: z.string().trim().email("Enter a valid email"),
  phone: z.string().trim().min(10, "Phone number is required"),
  address: z.string().trim().min(10, "Full delivery address is required"),
  paymentMethod: z.enum(["CASH_ON_DELIVERY", "MOBILE_WALLET"], {
    message: "Select a payment method",
  }),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export const orderRequestSchema = checkoutSchema.extend({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(99),
      })
    )
    .min(1, "Cart is empty"),
});

export type OrderRequest = z.infer<typeof orderRequestSchema>;

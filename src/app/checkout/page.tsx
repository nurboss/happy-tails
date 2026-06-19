import type { Metadata } from "next";
import { CheckoutForm } from "@/components/shop/checkout-form";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Checkout",
  description: `Complete your order at ${BRAND.name} pet store.`,
};

export default function CheckoutPage() {
  return <CheckoutForm />;
}

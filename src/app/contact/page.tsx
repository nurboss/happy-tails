import type { Metadata } from "next";
import { ContactPageContent } from "@/components/contact/contact-page-content";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${BRAND.name} — clinic inquiries at our East Nasirabad and Halishahar branches in Chattogram.`,
};

export default function ContactPage() {
  return <ContactPageContent />;
}

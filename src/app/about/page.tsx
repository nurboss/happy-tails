import type { Metadata } from "next";
import { AboutHero, AboutStory } from "@/components/about/about-sections";
import { FaqSection } from "@/components/about/faq-section";
import { CtaBanner } from "@/components/home/cta-banner";
import { LocationSection } from "@/components/home/location-section";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "About Us",
  description: `Learn about ${BRAND.name} — ${BRAND.slogan}. Two veterinary clinic branches in Chattogram.`,
};

export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <AboutStory />
      <LocationSection />
      <FaqSection />
      <CtaBanner />
    </>
  );
}

import { CtaBanner } from "@/components/home/cta-banner";
import { FeaturedProducts } from "@/components/home/featured-products";
import { HeroSection, ServicesSection } from "@/components/home/hero-section";
import { LocationSection } from "@/components/home/location-section";
import prisma from "@/lib/prisma";
import { serializeProduct } from "@/lib/products";

export default async function Home() {
  const products = await prisma.product
    .findMany({
      where: { isActive: true },
      take: 4,
      orderBy: { createdAt: "desc" },
      include: {
        inventory: { select: { quantity: true } },
        images: { orderBy: { sortOrder: "asc" } },
      },
    })
    .catch(() => []);

  const featuredProducts = products.map(serializeProduct);

  return (
    <>
      <HeroSection />
      <ServicesSection />
      <FeaturedProducts products={featuredProducts} />
      <LocationSection />
      <CtaBanner />
    </>
  );
}

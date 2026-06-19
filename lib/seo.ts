import { BRAND } from "./brand";

export function getVeterinaryCareJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": BRAND.locations.map((location) => ({
      "@type": "VeterinaryCare",
      name: location.fullName,
      alternateName: location.nameBn,
      description: `${BRAND.slogan}. ${location.serviceType}.`,
      url: "https://happytails.bd",
      telephone: location.phoneDisplay.replace(/-/g, ""),
      email: BRAND.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: location.address,
        addressLocality: location.area,
        addressCountry: BRAND.country,
      },
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: location.rating.score,
        reviewCount: location.rating.reviewCount,
      },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
            "Sunday",
          ],
          opens: "11:00",
          closes: "20:00",
        },
      ],
      priceRange: "$$",
      image: BRAND.assets.logo,
    })),
  };
}

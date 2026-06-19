export type BrandLocation = {
  id: "nasirabad" | "halishahar";
  shortName: string;
  fullName: string;
  nameBn: string;
  serviceType: string;
  rating: { score: number; reviewCount: number };
  address: string;
  area: string;
  phoneDisplay: string;
  phoneHref: string;
  hoursLabel: string;
  features: readonly string[];
  maps: {
    embedUrl: string;
    linkUrl: string;
  };
  isPrimary?: boolean;
};

export const BRAND_LOCATIONS: readonly BrandLocation[] = [
  {
    id: "nasirabad",
    shortName: "East Nasirabad",
    fullName: "Happy Tails Pet Care",
    nameBn: "হ্যাপী টেইলস পেট কেয়ার",
    serviceType: "Emergency veterinarian service",
    rating: { score: 4.9, reviewCount: 28 },
    address:
      "#191, CDA Avenue, Commerce View Complex (2nd Floor), East Nasirabad, Chattogram",
    area: "Chattogram",
    phoneDisplay: "01511-208585",
    phoneHref: "tel:+8801511208586",
    hoursLabel: "Opens 11:00 AM",
    features: ["On-site services"],
    maps: {
      embedUrl:
        "https://maps.google.com/maps?q=Commerce+View+Complex+CDA+Avenue+East+Nasirabad+Chattogram&output=embed",
      linkUrl:
        "https://maps.google.com/?q=Commerce+View+Complex+CDA+Avenue+East+Nasirabad+Chattogram",
    },
    isPrimary: true,
  },
  {
    id: "halishahar",
    shortName: "Halishahar",
    fullName: "Happy Tails Pet Care — Halishahar Branch",
    nameBn: "হ্যাপী টেইলস পেট কেয়ার, হালিশহর শাখা",
    serviceType: "Emergency veterinarian service",
    rating: { score: 4.6, reviewCount: 19 },
    address: "P.C Road, Darul Nida 1547, Halishahar, Chattogram",
    area: "Halishahar, Chattogram",
    phoneDisplay: "01601-208585",
    phoneHref: "tel:+8801601208585",
    hoursLabel: "Opens 11:00 AM",
    features: [],
    maps: {
      embedUrl:
        "https://maps.google.com/maps?q=Happy+Tails+Pet+Care+Halishahar+P.C+Road+Darul+Nida+Chattogram&output=embed",
      linkUrl:
        "https://maps.google.com/?q=Happy+Tails+Pet+Care+Halishahar+P.C+Road+Darul+Nida+Chattogram",
    },
  },
] as const;

const primaryLocation =
  BRAND_LOCATIONS.find((location) => location.isPrimary) ?? BRAND_LOCATIONS[0];

export const BRAND = {
  name: "Happy Tails",
  slogan: "for the pet lovers by the pet lovers",
  phone: "+880 1511 208586",
  phoneHref: primaryLocation.phoneHref,
  address: primaryLocation.address,
  city: "Chattogram",
  country: "BD",
  email: "care@happytails.bd",
  hours: {
    label: "Opens 11:00 AM daily",
    weekdays: "Sat–Thu: 11:00 AM – 8:00 PM",
    friday: "Fri: 11:00 AM – 8:00 PM",
  },
  locations: BRAND_LOCATIONS,
  assets: {
    logo: "/happy-tails-logo.png",
    cover: "/395931466_735954008549639_5930123026744097780_n.jpg",
  },
  maps: primaryLocation.maps,
} as const;

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/shop", label: "Shop" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
] as const;

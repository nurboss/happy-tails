import Link from "next/link";
import { BrandImage } from "@/components/brand-image";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { BRAND, NAV_LINKS } from "@/lib/brand";

export function SiteFooter() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4 lg:col-span-1">
            <div className="relative h-10 w-36">
              <BrandImage
                src={BRAND.assets.logo}
                alt={`${BRAND.name} logo`}
                fill
                className="object-contain object-left brightness-0 invert"
                sizes="144px"
              />
            </div>
            <p className="text-sm leading-relaxed text-primary-foreground/75">
              Veterinary clinics and pet retail at two locations in Chattogram.
            </p>
            <a
              href={`mailto:${BRAND.email}`}
              className="flex items-center gap-2 text-sm text-primary-foreground/80 hover:text-primary-foreground"
            >
              <Mail className="size-4 shrink-0" />
              {BRAND.email}
            </a>
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-primary-foreground/60">
              Navigate
            </p>
            <ul className="space-y-2 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-primary-foreground/80 hover:text-primary-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/appointments/book"
                  className="font-medium text-primary-foreground hover:underline"
                >
                  Book Appointment
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-primary-foreground/60">
              Hours
            </p>
            <div className="flex gap-2 text-sm text-primary-foreground/80">
              <Clock className="mt-0.5 size-4 shrink-0" />
              <div>
                <p>{BRAND.hours.weekdays}</p>
                <p>{BRAND.hours.friday}</p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary-foreground/60">
              Branches
            </p>
            {BRAND.locations.map((location) => (
              <div key={location.id} className="space-y-1.5 text-sm">
                <p className="font-medium">{location.shortName}</p>
                <p className="flex gap-2 text-primary-foreground/75">
                  <MapPin className="mt-0.5 size-4 shrink-0" />
                  <span>{location.address}</span>
                </p>
                <a
                  href={location.phoneHref}
                  className="flex items-center gap-2 text-primary-foreground/80 hover:text-primary-foreground"
                >
                  <Phone className="size-4 shrink-0" />
                  {location.phoneDisplay}
                </a>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-primary-foreground/15 pt-6 text-xs text-primary-foreground/60 sm:flex-row">
          <p>© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</p>
          <p className="italic">&ldquo;{BRAND.slogan}&rdquo;</p>
        </div>
      </div>
    </footer>
  );
}

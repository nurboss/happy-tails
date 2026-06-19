import Link from "next/link";
import { CalendarDays, ExternalLink, MapPin, Phone, Star } from "lucide-react";
import { BRAND, BRAND_LOCATIONS } from "@/lib/brand";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function BranchCard({
  location,
  showMap,
  className,
}: {
  location: (typeof BRAND_LOCATIONS)[number];
  showMap?: boolean;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "overflow-hidden rounded-3xl border border-border/60 bg-card shadow-sm",
        className
      )}
    >
      <div
        className={cn(
          "h-1.5 w-full",
          location.isPrimary ? "bg-primary" : "bg-accent"
        )}
      />

      <div className={cn("grid", showMap && "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]")}>
        <div className="flex flex-col gap-5 p-6 sm:p-7">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {location.isPrimary ? (
                <Badge className="rounded-full bg-primary/10 text-primary hover:bg-primary/10">
                  Main branch
                </Badge>
              ) : (
                <Badge variant="outline" className="rounded-full">
                  Branch
                </Badge>
              )}
              <span className="inline-flex items-center gap-1 text-sm font-medium">
                <Star className="size-3.5 fill-amber-400 text-amber-400" />
                {location.rating.score}
                <span className="font-normal text-muted-foreground">
                  ({location.rating.reviewCount} reviews)
                </span>
              </span>
            </div>

            <div>
              <h3 className="text-xl font-bold tracking-tight text-foreground">
                {location.shortName}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">{location.nameBn}</p>
            </div>

            <p className="text-sm text-muted-foreground">{location.serviceType}</p>
          </div>

          <ul className="space-y-3 text-sm">
            <li className="flex gap-3 text-muted-foreground">
              <MapPin className="mt-0.5 size-4 shrink-0 text-accent" />
              <span>
                {location.address}
                <span className="mt-0.5 block text-xs">{location.area}</span>
              </span>
            </li>
            <li className="flex items-center gap-3 text-muted-foreground">
              <Phone className="size-4 shrink-0 text-accent" />
              <a
                href={location.phoneHref}
                className="font-medium text-foreground hover:text-primary"
              >
                {location.phoneDisplay}
              </a>
            </li>
          </ul>

          {location.features.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {location.features.map((feature) => (
                <Badge key={feature} variant="secondary" className="font-normal">
                  {feature}
                </Badge>
              ))}
            </div>
          ) : null}

          <div className="mt-auto flex flex-wrap gap-2 pt-1">
            <Button size="sm" className="gap-2" asChild>
              <a href={location.phoneHref}>
                <Phone className="size-3.5" />
                Call branch
              </a>
            </Button>
            <Button size="sm" variant="outline" className="gap-2" asChild>
              <a href={location.maps.linkUrl} target="_blank" rel="noopener noreferrer">
                Directions
                <ExternalLink className="size-3.5" />
              </a>
            </Button>
          </div>
        </div>

        {showMap ? (
          <div className="relative min-h-[220px] border-t border-border/60 bg-muted/30 lg:min-h-[320px] lg:border-l lg:border-t-0">
            <iframe
              title={`${location.fullName} on Google Maps`}
              src={location.maps.embedUrl}
              className="absolute inset-0 size-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        ) : null}
      </div>
    </article>
  );
}

export function LocationSection() {
  return (
    <section className="relative overflow-hidden py-16 sm:py-20">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_100%,color-mix(in_oklch,var(--accent)_8%,transparent),transparent_60%)]"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-accent">
            Our locations
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            Two branches in Chattogram
          </h2>
          <p className="mt-3 text-muted-foreground">
            Visit {BRAND.name} at East Nasirabad or Halishahar — emergency veterinarian
            services, on-site care, and retail under one roof at both locations.
          </p>
        </div>

        <div className="grid gap-8">
          {BRAND_LOCATIONS.map((location) => (
            <BranchCard key={location.id} location={location} showMap />
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button size="lg" className="gap-2" asChild>
            <Link href="/appointments/book">
              <CalendarDays className="size-4" />
              Book Appointment
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/contact">Contact either branch</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

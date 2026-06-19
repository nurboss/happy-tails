import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  Stethoscope,
  Store,
} from "lucide-react";
import { BrandImage } from "@/components/brand-image";
import { BRAND } from "@/lib/brand";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const STATS = [
  { value: "2", label: "Chattogram branches" },
  { value: "4.9★", label: "Patient reviews" },
  { value: "11 AM", label: "Opens daily" },
] as const;

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-border/40">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_70%_at_10%_-10%,color-mix(in_oklch,var(--primary)_18%,transparent),transparent_55%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_100%_0%,color-mix(in_oklch,var(--accent)_14%,transparent),transparent_50%)]"
      />

      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div className="space-y-8">
            <div className="space-y-5">
              <Badge
                variant="secondary"
                className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-primary"
              >
                Chattogram&apos;s trusted pet care
              </Badge>

              <h1 className="max-w-xl text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
                Compassionate care for every{" "}
                <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  tail &amp; paw
                </span>
              </h1>

              <p className="max-w-lg text-lg font-medium text-foreground/90 italic">
                &ldquo;{BRAND.slogan}&rdquo;
              </p>

              <p className="max-w-lg text-base leading-relaxed text-muted-foreground">
                Full-service veterinary clinics with on-site pharmacy and premium pet
                retail — East Nasirabad and Halishahar.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button size="lg" className="gap-2 shadow-md shadow-primary/15" asChild>
                <Link href="/appointments/book">
                  <CalendarDays className="size-4" />
                  Book Appointment
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="gap-2 bg-background/80" asChild>
                <Link href="/shop">
                  Shop Products
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>

            <dl className="grid max-w-lg grid-cols-3 gap-4 border-t border-border/60 pt-6">
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <dt className="text-2xl font-bold tracking-tight text-foreground">
                    {stat.value}
                  </dt>
                  <dd className="mt-0.5 text-xs leading-snug text-muted-foreground">
                    {stat.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] shadow-2xl shadow-primary/10 ring-1 ring-border/60 sm:aspect-[5/4]">
              <BrandImage
                src={BRAND.assets.cover}
                alt="Happy Tails veterinary clinic"
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 520px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/10 to-transparent" />

              <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
                <div className="rounded-2xl border border-white/15 bg-background/90 p-4 backdrop-blur-md">
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
                      <Clock className="size-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">Clinic hours</p>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {BRAND.hours.weekdays}
                      </p>
                      <p className="text-sm text-muted-foreground">{BRAND.hours.friday}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -right-2 top-6 hidden rounded-2xl border border-border/60 bg-card px-4 py-3 shadow-lg sm:block lg:-right-6">
              <p className="text-xs font-medium uppercase tracking-wide text-accent">
                Emergency care
              </p>
              <p className="mt-0.5 text-sm font-semibold text-foreground">
                Walk-ins welcome
              </p>
            </div>

            <div className="absolute -left-2 bottom-24 hidden rounded-2xl border border-border/60 bg-card p-3 shadow-lg sm:block lg:-left-5">
              <BrandImage
                src={BRAND.assets.logo}
                alt=""
                width={56}
                height={56}
                className="size-14 object-contain"
              />
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          {BRAND.locations.map((location) => (
            <a
              key={location.id}
              href={location.phoneHref}
              className="group flex items-center gap-4 rounded-2xl border border-border/60 bg-card/70 p-4 transition-colors hover:border-primary/30 hover:bg-card"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <MapPin className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-foreground">{location.shortName}</p>
                <p className="truncate text-sm text-muted-foreground">{location.address}</p>
              </div>
              <div className="hidden shrink-0 items-center gap-1.5 text-sm font-medium text-primary sm:flex">
                <Phone className="size-3.5" />
                {location.phoneDisplay}
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

const SERVICES = [
  {
    icon: Stethoscope,
    title: "Veterinary Clinic",
    description:
      "Experienced doctors, digital records, and same-day appointments for dogs, cats, birds, and exotic pets.",
  },
  {
    icon: Store,
    title: "Pet Retail Store",
    description:
      "Premium dog & cat food, treats, grooming accessories, and prescription diets — shop in-store or online.",
  },
  {
    icon: ShieldCheck,
    title: "Trusted Local Care",
    description:
      "Serving families across East Nasirabad, Halishahar, and greater Chattogram with transparent pricing and emergency care.",
  },
] as const;

export function ServicesSection() {
  return (
    <section className="border-y border-border/60 bg-muted/30 py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight">Everything your pet needs</h2>
          <p className="mt-2 text-muted-foreground">
            From wellness checkups to premium nutrition — Happy Tails is your neighborhood
            partner in pet health.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service) => (
            <article
              key={service.title}
              className="rounded-xl border border-border/60 bg-card p-6 shadow-xs"
            >
              <div className="mb-4 inline-flex rounded-lg bg-primary/10 p-3 text-primary">
                <service.icon className="size-5" />
              </div>
              <h3 className="text-lg font-semibold">{service.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{service.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

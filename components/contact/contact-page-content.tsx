import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  Clock,
  Mail,
  MessageSquare,
  Phone,
} from "lucide-react";
import { LocationSection } from "@/components/home/location-section";
import { ContactForm } from "@/components/contact/contact-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/lib/brand";

const QUICK_CONTACT = [
  {
    icon: Phone,
    label: "East Nasirabad",
    value: BRAND.locations[0].phoneDisplay,
    href: BRAND.locations[0].phoneHref,
    hint: "Main branch",
  },
  {
    icon: Phone,
    label: "Halishahar",
    value: BRAND.locations[1].phoneDisplay,
    href: BRAND.locations[1].phoneHref,
    hint: "Second branch",
  },
  {
    icon: Mail,
    label: "Email us",
    value: BRAND.email,
    href: `mailto:${BRAND.email}`,
    hint: "General inquiries",
  },
] as const;

export function ContactPageContent() {
  return (
    <>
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
          <div className="max-w-2xl space-y-5">
            <Badge
              variant="secondary"
              className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-primary"
            >
              Contact us
            </Badge>

            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
              We&apos;d love to hear{" "}
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                from you
              </span>
            </h1>

            <p className="text-lg leading-relaxed text-muted-foreground">
              Questions about appointments, products, or your pet&apos;s care? Reach
              either of our two branches in Chattogram or send us a message below.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button size="lg" className="gap-2 shadow-md shadow-primary/15" asChild>
                <Link href="/appointments/book">
                  <CalendarDays className="size-4" />
                  Book Appointment
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="gap-2 bg-background/80" asChild>
                <a href={BRAND.locations[0].phoneHref}>
                  <Phone className="size-4" />
                  Call main branch
                </a>
              </Button>
            </div>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {QUICK_CONTACT.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="group flex flex-col rounded-2xl border border-border/60 bg-card/80 p-5 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-primary/25 hover:bg-card hover:shadow-md"
              >
                <div className="mb-3 flex items-center justify-between">
                  <div className="rounded-xl bg-accent/10 p-2.5 text-accent transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
                    <item.icon className="size-4" />
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">
                    {item.hint}
                  </span>
                </div>
                <p className="text-sm font-medium text-muted-foreground">{item.label}</p>
                <p className="mt-1 font-semibold text-foreground group-hover:text-primary">
                  {item.value}
                </p>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-border/60 bg-accent/5 py-5">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 sm:flex-row sm:items-center sm:gap-4 sm:px-6">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
            <AlertCircle className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-foreground">Pet emergency during clinic hours?</p>
            <p className="text-sm text-muted-foreground">
              Call the branch nearest you immediately. Walk-ins are welcome for urgent cases.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            {BRAND.locations.map((location) => (
              <Button key={location.id} size="sm" variant="outline" className="gap-1.5" asChild>
                <a href={location.phoneHref}>
                  <Phone className="size-3.5" />
                  {location.shortName}
                </a>
              </Button>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-5 lg:gap-12">
            <div className="space-y-6 lg:col-span-2">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wider text-accent">
                  Send a message
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight">
                  Can&apos;t call right now?
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Fill out the form and we&apos;ll reply within 1–2 business days.
                  For faster help, call either branch directly.
                </p>
              </div>

              <div className="rounded-2xl border border-border/60 bg-card p-6 shadow-xs">
                <h3 className="flex items-center gap-2 font-semibold">
                  <Clock className="size-4 text-accent" />
                  Clinic hours
                </h3>
                <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                  <li>{BRAND.hours.weekdays}</li>
                  <li>{BRAND.hours.friday}</li>
                </ul>
              </div>

              <div className="rounded-2xl border border-border/60 bg-card p-6 shadow-xs">
                <h3 className="flex items-center gap-2 font-semibold">
                  <Mail className="size-4 text-accent" />
                  General inquiries
                </h3>
                <a
                  href={`mailto:${BRAND.email}`}
                  className="mt-3 block text-sm font-medium text-foreground hover:text-primary"
                >
                  {BRAND.email}
                </a>
                <p className="mt-3 text-sm text-muted-foreground">
                  Product questions, appointment follow-ups, or feedback — we read every message.
                </p>
              </div>

              <p className="text-sm text-muted-foreground">
                Prefer to visit in person?{" "}
                <Link href="/about" className="font-medium text-foreground underline-offset-4 hover:underline">
                  Learn more about us
                </Link>{" "}
                or scroll down for branch details and maps.
              </p>
            </div>

            <div className="rounded-2xl border border-border/60 bg-card p-6 shadow-sm sm:p-8 lg:col-span-3">
              <div className="mb-6 flex items-center gap-3 border-b border-border/60 pb-6">
                <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
                  <MessageSquare className="size-5" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">Send an inquiry</h2>
                  <p className="text-sm text-muted-foreground">
                    All fields marked with * are required.
                  </p>
                </div>
              </div>
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      <LocationSection />
    </>
  );
}

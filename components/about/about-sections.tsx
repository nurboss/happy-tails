import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Heart,
  PawPrint,
  Users,
} from "lucide-react";
import { BrandImage } from "@/components/brand-image";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/lib/brand";

const STATS = [
  { value: "2", label: "Chattogram branches" },
  { value: "4.9★", label: "Average rating" },
  { value: "11 AM", label: "Opens daily" },
] as const;

const MILESTONES = [
  {
    title: "Where it started",
    description:
      "Happy Tails was founded by pet lovers who saw a gap in Chattogram — quality veterinary care and premium pet products rarely lived in the same place.",
  },
  {
    title: "What we built",
    description:
      "We created a space where expert doctors, caring front-desk staff, and knowledgeable retail advisors work side by side under one roof.",
  },
  {
    title: "Who we serve today",
    description:
      "Dogs, cats, birds, and exotic pets across East Nasirabad, Halishahar, and greater Chattogram — with digital records, same-day visits, and trusted retail.",
  },
] as const;

const VALUES = [
  {
    icon: Heart,
    title: "Compassion first",
    description:
      "Every pet is treated like family. Our doctors and staff listen, explain, and care — not just diagnose.",
  },
  {
    icon: PawPrint,
    title: "Full-spectrum care",
    description:
      "Clinic, pharmacy, and retail under one roof — from wellness visits to prescription diets and grooming supplies.",
  },
  {
    icon: Users,
    title: "Community rooted",
    description:
      "Proudly serving East Nasirabad, Halishahar, and greater Chattogram with transparent pricing and trusted local expertise.",
  },
] as const;

export function AboutHero() {
  return (
    <section className="border-b border-border/60">
      <div className="mx-auto grid max-w-6xl lg:grid-cols-2">
        <div className="flex flex-col justify-center px-4 py-12 sm:px-6 lg:py-16">
          <p className="text-sm font-semibold uppercase tracking-wider text-accent">
            About us
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl lg:text-[2.75rem] lg:leading-tight">
            Pet care built on trust, warmth, and local expertise
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
            {BRAND.name} runs two full-service clinics in Chattogram — veterinary
            care, pharmacy, and pet retail under one roof at East Nasirabad and
            Halishahar.
          </p>
          <p className="mt-3 text-sm italic text-foreground/80">
            &ldquo;{BRAND.slogan}&rdquo;
          </p>

          <div className="mt-8 flex flex-wrap gap-6 border-t border-border/60 pt-8">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl font-bold text-primary">{stat.value}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button className="gap-2" asChild>
              <Link href="/appointments/book">
                <CalendarDays className="size-4" />
                Book Appointment
              </Link>
            </Button>
            <Button variant="outline" className="gap-2" asChild>
              <Link href="/contact">
                Contact us
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>

        <div className="relative min-h-[260px] lg:min-h-full">
          <BrandImage
            src={BRAND.assets.cover}
            alt="Happy Tails veterinary clinic"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-primary/10 lg:bg-transparent"
          />
        </div>
      </div>
    </section>
  );
}

export function AboutStory() {
  return (
    <>
      <section className="border-b border-border/60 bg-muted/30 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-accent">
              Our story
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              One place for every tail and paw
            </h2>
            <p className="mt-3 text-muted-foreground">
              From a simple belief — that pets deserve warmth, respect, and expert
              attention — to two full-service branches serving Chattogram families.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {MILESTONES.map((milestone, index) => (
              <article
                key={milestone.title}
                className="relative rounded-2xl border border-border/60 bg-card p-6 shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                    {index + 1}
                  </span>
                  <h3 className="font-semibold text-foreground">{milestone.title}</h3>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {milestone.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wider text-accent">
              What we stand for
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">
              Values that guide every visit
            </h2>
            <p className="mt-2 text-muted-foreground">
              Whether it&apos;s a routine checkup, an emergency visit, or picking up
              your pet&apos;s favourite food — these principles shape how we care.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-3">
            {VALUES.map((value) => (
              <article
                key={value.title}
                className="group rounded-2xl border border-border/60 bg-card p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-md"
              >
                <div className="mb-4 inline-flex rounded-xl bg-primary/10 p-3 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <value.icon className="size-5" />
                </div>
                <h3 className="text-lg font-semibold">{value.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {value.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

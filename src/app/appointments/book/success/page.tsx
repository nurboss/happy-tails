import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, CheckCircle2, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/lib/brand";
import prisma from "@/lib/prisma";
import { formatSlotLabel } from "@/lib/appointments/slots";

export const metadata: Metadata = {
  title: "Appointment Confirmed",
};

type PageProps = {
  searchParams: Promise<{ id?: string }>;
};

export default async function BookingSuccessPage({ searchParams }: PageProps) {
  const { id } = await searchParams;

  if (!id) notFound();

  const appointment = await prisma.appointment.findUnique({
    where: { id },
    select: {
      id: true,
      scheduledAt: true,
      status: true,
      reason: true,
      pet: { select: { name: true, species: true } },
      doctor: { select: { name: true } },
      owner: { select: { name: true, email: true, phone: true } },
    },
  });

  if (!appointment) notFound();

  const scheduled = new Intl.DateTimeFormat("en-BD", {
    timeZone: "Asia/Dhaka",
    dateStyle: "full",
    timeStyle: "short",
  }).format(appointment.scheduledAt);

  const timeOnly = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(appointment.scheduledAt);

  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
      <div className="rounded-2xl border border-border/60 bg-card p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-accent/15 text-accent">
          <CheckCircle2 className="size-8" />
        </div>
        <h1 className="text-2xl font-bold">Appointment requested</h1>
        <p className="mt-2 text-muted-foreground">
          Thank you, {appointment.owner.name}. Your booking is{" "}
          <span className="font-medium text-foreground">{appointment.status.toLowerCase()}</span>{" "}
          — we&apos;ll confirm by phone or email shortly.
        </p>

        <dl className="mt-8 space-y-3 rounded-xl bg-muted/40 p-5 text-left text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Pet</dt>
            <dd className="font-medium">
              {appointment.pet.name} ({appointment.pet.species.toLowerCase()})
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Doctor</dt>
            <dd className="font-medium">{appointment.doctor?.name ?? "To be assigned"}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">When</dt>
            <dd className="text-right font-medium">
              {scheduled}
              <span className="block text-xs text-muted-foreground">
                {formatSlotLabel(timeOnly)}
              </span>
            </dd>
          </div>
          {appointment.reason && (
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Reason</dt>
              <dd className="max-w-[60%] text-right">{appointment.reason}</dd>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Reference</dt>
            <dd className="font-mono text-xs">{appointment.id.slice(0, 8).toUpperCase()}</dd>
          </div>
        </dl>

        <p className="mt-6 text-sm text-muted-foreground">
          Questions? Call{" "}
          <a href={BRAND.phoneHref} className="text-foreground underline">
            {BRAND.phone}
          </a>
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button variant="outline" className="gap-2" asChild>
            <Link href="/">
              <Home className="size-4" />
              Back to home
            </Link>
          </Button>
          <Button className="gap-2" asChild>
            <Link href="/appointments/book">
              <CalendarDays className="size-4" />
              Book another
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { Button } from "@/components/ui/button";

export function CtaBanner() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="rounded-2xl bg-gradient-to-r from-primary to-primary/80 px-8 py-10 text-primary-foreground shadow-lg sm:px-12">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">Ready to visit {BRAND.name}?</h2>
              <p className="mt-2 max-w-xl text-primary-foreground/90">
                Schedule your pet&apos;s appointment today. Walk-ins welcome for urgent cases.
              </p>
            </div>
            <Button
              size="lg"
              variant="secondary"
              className="shrink-0 gap-2 bg-background text-foreground hover:bg-background/90"
              asChild
            >
              <Link href="/appointments/book">
                <CalendarDays className="size-4" />
                Book Appointment
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

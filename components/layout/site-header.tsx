import Link from "next/link";
import { CalendarDays, Menu } from "lucide-react";
import { BrandImage } from "@/components/brand-image";
import { HeaderOptionsMenu } from "@/components/layout/header-options-menu";
import { BRAND, NAV_LINKS } from "@/lib/brand";
import { Button } from "@/components/ui/button";

const HEADER_NAV = NAV_LINKS.filter((link) => link.href !== "/blog");

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center">
          <div className="relative h-10 w-36 sm:h-11 sm:w-44">
            <BrandImage
              src={BRAND.assets.logo}
              alt={`${BRAND.name} — Premium Pet Care`}
              fill
              className="object-contain object-left"
              sizes="(max-width: 640px) 144px, 176px"
              priority
            />
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {HEADER_NAV.map((link) => (
            <Button key={link.href} variant="ghost" size="sm" asChild>
              <Link href={link.href}>{link.label}</Link>
            </Button>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Button size="sm" className="inline-flex gap-1.5" asChild>
            <Link href="/appointments/book">
              <CalendarDays className="size-4" />
              <span className="hidden sm:inline">Book Appointment</span>
              <span className="sm:hidden">Book</span>
            </Link>
          </Button>
          <HeaderOptionsMenu />
          <Button
            variant="outline"
            size="icon"
            className="md:hidden"
            aria-label="Menu"
          >
            <Menu className="size-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}

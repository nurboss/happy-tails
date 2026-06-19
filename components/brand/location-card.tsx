import { Clock, ExternalLink, MapPin, Phone, Star } from "lucide-react";
import { BRAND_LOCATIONS, type BrandLocation } from "@/lib/brand";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type LocationCardProps = {
  location: BrandLocation;
  showMap?: boolean;
  className?: string;
};

export function LocationCard({ location, showMap = false, className }: LocationCardProps) {
  return (
    <article
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border border-border/60 bg-card shadow-xs",
        className
      )}
    >
      <div className="space-y-4 p-5 sm:p-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold text-foreground">{location.fullName}</h3>
            {location.isPrimary ? (
              <Badge variant="secondary" className="text-[11px]">
                Main branch
              </Badge>
            ) : null}
          </div>
          <p className="text-sm text-muted-foreground">{location.nameBn}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="inline-flex items-center gap-1 font-medium text-foreground">
            <Star className="size-4 fill-amber-400 text-amber-400" />
            {location.rating.score}
            <span className="font-normal text-muted-foreground">
              ({location.rating.reviewCount})
            </span>
          </span>
          <span className="text-muted-foreground" aria-hidden>
            ·
          </span>
          <span className="text-muted-foreground">{location.serviceType}</span>
        </div>

        <ul className="space-y-3 text-sm text-muted-foreground">
          <li className="flex gap-3">
            <MapPin className="mt-0.5 size-4 shrink-0 text-accent" />
            <span>
              {location.address}
              <span className="block text-xs">{location.area}</span>
            </span>
          </li>
          <li className="flex items-center gap-3">
            <Phone className="size-4 shrink-0 text-accent" />
            <a href={location.phoneHref} className="hover:text-foreground">
              {location.phoneDisplay}
            </a>
          </li>
          <li className="flex items-center gap-3">
            <Clock className="size-4 shrink-0 text-accent" />
            {location.hoursLabel}
          </li>
        </ul>

        {location.features.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {location.features.map((feature) => (
              <Badge key={feature} variant="outline" className="text-xs font-normal">
                {feature}
              </Badge>
            ))}
          </div>
        ) : null}

        <Button variant="outline" size="sm" className="gap-2" asChild>
          <a href={location.maps.linkUrl} target="_blank" rel="noopener noreferrer">
            Directions
            <ExternalLink className="size-3.5" />
          </a>
        </Button>
      </div>

      {showMap ? (
        <div className="border-t border-border/60">
          <iframe
            title={`${location.fullName} on Google Maps`}
            src={location.maps.embedUrl}
            className="aspect-[4/3] w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      ) : null}
    </article>
  );
}

type LocationsGridProps = {
  showMaps?: boolean;
  className?: string;
};

export function LocationsGrid({ showMaps = false, className }: LocationsGridProps) {
  return (
    <div className={cn("grid gap-6 lg:grid-cols-2", className)}>
      {BRAND_LOCATIONS.map((location) => (
        <LocationCard key={location.id} location={location} showMap={showMaps} />
      ))}
    </div>
  );
}
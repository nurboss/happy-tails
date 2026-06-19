"use client";

import { useState } from "react";
import { BrandImage } from "@/components/brand-image";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

type ProductGalleryProps = {
  images: string[];
  alt: string;
};

export function ProductGallery({ images, alt }: ProductGalleryProps) {
  const galleryImages = images.length > 0 ? images : [BRAND.assets.cover];
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = galleryImages[activeIndex] ?? galleryImages[0];

  return (
    <div className="flex flex-col gap-4">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted/40 ring-1 ring-border/60">
        <BrandImage
          src={activeImage}
          alt={alt}
          fill
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
          priority
        />
      </div>

      {galleryImages.length > 1 && (
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
          {galleryImages.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={cn(
                "relative aspect-square overflow-hidden rounded-lg ring-2 transition-all",
                index === activeIndex
                  ? "ring-primary"
                  : "ring-transparent hover:ring-border"
              )}
            >
              <BrandImage
                src={image}
                alt={`${alt} ${index + 1}`}
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import Image from "next/image";
import { PawPrint } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

type BrandImageProps = {
  src: string;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

export function BrandImage({
  src,
  alt,
  fill,
  width,
  height,
  className,
  sizes,
  priority,
}: BrandImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-gradient-to-br from-primary/30 via-background to-accent/30",
          fill && "absolute inset-0",
          className
        )}
      >
        <PawPrint className="size-12 text-primary/60" />
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      width={width}
      height={height}
      className={className}
      sizes={sizes}
      priority={priority}
      onError={() => setFailed(true)}
    />
  );
}

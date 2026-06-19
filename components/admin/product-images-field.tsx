"use client";

import { useState } from "react";
import { toast } from "sonner";
import { GripVertical, Loader2, Star, Trash2, Upload } from "lucide-react";
import { BrandImage } from "@/components/brand-image";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { ProductImageValues } from "@/lib/validations/product";

type ProductImagesFieldProps = {
  images: ProductImageValues[];
  onChange: (images: ProductImageValues[]) => void;
};

export function ProductImagesField({ images, onChange }: ProductImagesFieldProps) {
  const [uploading, setUploading] = useState(false);

  async function uploadImages(files: FileList | null) {
    if (!files?.length) return;

    setUploading(true);
    const uploaded: ProductImageValues[] = [];

    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "product");

      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();

      if (res.ok) {
        uploaded.push({ url: data.url, storagePath: data.storagePath ?? null });
      } else {
        toast.error(data.error ?? `Failed to upload ${file.name}`);
      }
    }

    setUploading(false);

    if (uploaded.length > 0) {
      onChange([...images, ...uploaded].slice(0, 10));
      toast.success(
        uploaded.length === 1 ? "Image uploaded" : `${uploaded.length} images uploaded`
      );
    }
  }

  function removeImage(index: number) {
    onChange(images.filter((_, i) => i !== index));
  }

  function setCover(index: number) {
    if (index === 0) return;
    const next = [...images];
    const [selected] = next.splice(index, 1);
    next.unshift(selected);
    onChange(next);
  }

  function moveImage(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <Label>Product images</Label>
        <span className="text-xs text-muted-foreground">{images.length}/10</span>
      </div>

      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-6 text-center transition-colors hover:bg-muted/40">
        <Upload className="size-5 text-muted-foreground" />
        <span className="text-sm font-medium">Upload images</span>
        <span className="text-xs text-muted-foreground">
          JPEG, PNG, WebP, or GIF up to 5MB. Stored in Supabase.
        </span>
        <input
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          disabled={uploading || images.length >= 10}
          onChange={(e) => {
            uploadImages(e.target.files);
            e.target.value = "";
          }}
        />
      </label>

      {uploading && (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="size-3 animate-spin" />
          Uploading to Supabase…
        </p>
      )}

      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((image, index) => (
            <div
              key={`${image.url}-${index}`}
              className="overflow-hidden rounded-lg border bg-card"
            >
              <div className="relative aspect-square bg-muted">
                <BrandImage src={image.url} alt={`Product image ${index + 1}`} fill className="object-cover" />
                {index === 0 && (
                  <span className="absolute top-2 left-2 rounded-md bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
                    Cover
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-1 p-2">
                <div className="flex gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    disabled={index === 0}
                    onClick={() => moveImage(index, -1)}
                    aria-label="Move image up"
                  >
                    <GripVertical className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    disabled={index === images.length - 1}
                    onClick={() => moveImage(index, 1)}
                    aria-label="Move image down"
                  >
                    <GripVertical className="size-3.5 rotate-90" />
                  </Button>
                </div>
                <div className="flex gap-1">
                  {index !== 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-7"
                      onClick={() => setCover(index)}
                      aria-label="Set as cover image"
                    >
                      <Star className="size-3.5" />
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    onClick={() => removeImage(index)}
                    aria-label="Remove image"
                  >
                    <Trash2 className="size-3.5 text-destructive" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

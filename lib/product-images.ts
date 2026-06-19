import type { Prisma } from "@/src/generated/prisma/client";
import { deleteProductImages } from "@/lib/supabase/storage";

export type ProductImageInput = {
  url: string;
  storagePath?: string | null;
};

export function primaryImageUrl(images: ProductImageInput[]) {
  return images[0]?.url ?? null;
}

export async function syncProductImages(
  tx: Prisma.TransactionClient,
  productId: string,
  images: ProductImageInput[],
  existingImages: { storagePath: string | null }[] = []
) {
  const nextPaths = new Set(
    images.map((image) => image.storagePath).filter((path): path is string => Boolean(path))
  );
  const pathsToDelete = existingImages
    .map((image) => image.storagePath)
    .filter((path): path is string => Boolean(path && !nextPaths.has(path)));

  await tx.productImage.deleteMany({ where: { productId } });

  if (images.length > 0) {
    await tx.productImage.createMany({
      data: images.map((image, index) => ({
        productId,
        url: image.url,
        storagePath: image.storagePath ?? null,
        sortOrder: index,
      })),
    });
  }

  if (pathsToDelete.length > 0) {
    await deleteProductImages(pathsToDelete);
  }

  return primaryImageUrl(images);
}

export function serializeProductImages(
  images: { id: string; url: string; storagePath: string | null; sortOrder: number }[]
) {
  return [...images]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((image) => ({
      id: image.id,
      url: image.url,
      storagePath: image.storagePath,
      sortOrder: image.sortOrder,
    }));
}

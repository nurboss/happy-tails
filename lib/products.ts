import type { ProductCategory } from "@/src/generated/prisma/enums";

export const PRODUCT_CATEGORIES = [
  "DOG_FOOD",
  "CAT_FOOD",
  "PET_TREATS",
  "PRESCRIPTION_DIET",
  "MEDICAL_SUPPLEMENT",
  "GROOMING_ACCESSORY",
] as const satisfies readonly ProductCategory[];

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  DOG_FOOD: "Dog Food",
  CAT_FOOD: "Cat Food",
  PET_TREATS: "Pet Treats",
  PRESCRIPTION_DIET: "Prescription Diet",
  MEDICAL_SUPPLEMENT: "Medical Supplements",
  GROOMING_ACCESSORY: "Grooming Accessories",
};

export function isProductCategory(value: string): value is ProductCategory {
  return (PRODUCT_CATEGORIES as readonly string[]).includes(value);
}

export const PRODUCT_SORT_OPTIONS = [
  "name_asc",
  "price_asc",
  "price_desc",
] as const;

export type ProductSort = (typeof PRODUCT_SORT_OPTIONS)[number];

export const SORT_LABELS: Record<ProductSort, string> = {
  name_asc: "Name (A–Z)",
  price_asc: "Price: Low to High",
  price_desc: "Price: High to Low",
};

export function isProductSort(value: string): value is ProductSort {
  return (PRODUCT_SORT_OPTIONS as readonly string[]).includes(value);
}

export function formatPrice(amount: number | string): string {
  const value = typeof amount === "string" ? Number(amount) : amount;
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export type ShopProduct = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category: ProductCategory;
  price: string;
  imageUrl: string | null;
  images: string[];
  stock: number;
};

export function serializeProduct(product: {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  category: ProductCategory;
  price: { toString(): string };
  imageUrl: string | null;
  inventory: { quantity: number };
  images?: { url: string; sortOrder: number }[];
}): ShopProduct {
  const sortedImages = [...(product.images ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);
  const imageUrls = sortedImages.map((image) => image.url);
  const cover = product.imageUrl ?? imageUrls[0] ?? null;

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    category: product.category,
    price: product.price.toString(),
    imageUrl: cover,
    images: imageUrls.length > 0 ? imageUrls : cover ? [cover] : [],
    stock: product.inventory.quantity,
  };
}

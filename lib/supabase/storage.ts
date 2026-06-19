import { randomUUID } from "crypto";
import {
  getProductImageBucket,
  getSupabaseAdmin,
  getSupabasePublicUrl,
  isSupabaseStorageConfigured,
} from "@/lib/supabase/server";

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export type UploadedImage = {
  url: string;
  storagePath: string | null;
};

export function validateImageFile(file: File) {
  if (!ALLOWED.includes(file.type)) {
    return "Invalid file type. Use JPEG, PNG, WebP, or GIF.";
  }
  if (file.size > MAX_SIZE) {
    return "File too large (max 5MB).";
  }
  return null;
}

export async function uploadProductImage(file: File): Promise<UploadedImage> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  if (!isSupabaseStorageConfigured()) {
    throw new Error("Supabase storage is not configured.");
  }

  const ext = file.type.split("/")[1]?.replace("jpeg", "jpg") ?? "bin";
  const storagePath = `products/${randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  const supabase = getSupabaseAdmin();
  const bucket = getProductImageBucket();

  const { error } = await supabase.storage.from(bucket).upload(storagePath, buffer, {
    contentType: file.type,
    upsert: false,
  });

  if (error) {
    throw new Error(error.message);
  }

  return {
    url: getSupabasePublicUrl(storagePath),
    storagePath,
  };
}

export async function deleteProductImages(storagePaths: string[]) {
  if (!storagePaths.length || !isSupabaseStorageConfigured()) return;

  const supabase = getSupabaseAdmin();
  const bucket = getProductImageBucket();
  await supabase.storage.from(bucket).remove(storagePaths);
}

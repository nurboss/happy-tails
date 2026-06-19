import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function isSupabaseStorageConfigured() {
  return Boolean(supabaseUrl && supabaseServiceKey);
}

export function getSupabaseAdmin() {
  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
    );
  }

  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function getProductImageBucket() {
  return process.env.SUPABASE_PRODUCT_BUCKET ?? "product-images";
}

export function getSupabasePublicUrl(storagePath: string) {
  if (!supabaseUrl) return storagePath;
  const bucket = getProductImageBucket();
  return `${supabaseUrl}/storage/v1/object/public/${bucket}/${storagePath}`;
}

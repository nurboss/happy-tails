import { z } from "zod";

export const blogFormSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters"),
  slug: z
    .string()
    .trim()
    .min(3)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens"),
  excerpt: z.string().trim().optional(),
  content: z.string().trim().min(20, "Content must be at least 20 characters"),
  coverUrl: z.string().trim().optional(),
  published: z.boolean().optional(),
  tags: z.array(z.string().trim()).optional(),
});

export type BlogFormValues = z.input<typeof blogFormSchema>;

export function slugifyTag(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const blogSchema = z.object({
  title: z.string().min(3),
  slug: z.string().min(3).regex(/^[a-z0-9-]+$/),
  excerpt: z.string().optional(),
  content: z.string().min(20),
  tags: z.string().optional(),
  coverUrl: z.string().optional(),
  published: z.boolean().optional(),
});

type BlogFormValues = z.infer<typeof blogSchema>;

export function BlogEditor() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const { register, handleSubmit, setValue, watch, formState: { isSubmitting } } = useForm<BlogFormValues>({
    resolver: zodResolver(blogSchema),
    defaultValues: { published: true },
  });

  async function uploadCover(file: File) {
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    setUploading(false);
    if (res.ok) setValue("coverUrl", data.url);
  }

  async function onSubmit(values: BlogFormValues) {
    setError(null);
    const tags = values.tags?.split(",").map((t) => t.trim()).filter(Boolean) ?? [];
    const res = await fetch("/api/blog", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, tags }),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Failed to publish");
      return;
    }
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label>Title</Label>
        <Input {...register("title")} />
      </div>
      <div className="space-y-2">
        <Label>Slug (lowercase, hyphens)</Label>
        <Input {...register("slug")} placeholder="pet-nutrition-tips" />
      </div>
      <div className="space-y-2">
        <Label>Excerpt</Label>
        <Input {...register("excerpt")} />
      </div>
      <div className="space-y-2">
        <Label>Content</Label>
        <Textarea rows={8} {...register("content")} />
      </div>
      <div className="space-y-2">
        <Label>Tags (comma-separated)</Label>
        <Input {...register("tags")} placeholder="nutrition, grooming, health" />
      </div>
      <div className="space-y-2">
        <Label>Cover image</Label>
        <Input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) uploadCover(file);
          }}
        />
        {uploading && <p className="text-xs text-muted-foreground">Uploading…</p>}
        {watch("coverUrl") && (
          <p className="text-xs text-muted-foreground">Cover: {watch("coverUrl")}</p>
        )}
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" {...register("published")} />
        Publish immediately
      </label>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={isSubmitting} className="gap-2">
        {isSubmitting && <Loader2 className="size-4 animate-spin" />}
        Publish post
      </Button>
    </form>
  );
}

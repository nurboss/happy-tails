"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { DeleteConfirmDialog } from "@/components/admin/delete-confirm-dialog";
import { DashboardFilters } from "@/components/dashboard/dashboard-filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { blogFormSchema, type BlogFormValues } from "@/lib/validations/blog";
import { matchesSearch } from "@/lib/dashboard-filters";

type BlogRow = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  coverUrl: string | null;
  published: boolean;
  tags: string[];
};

export function BlogManager() {
  const [rows, setRows] = useState<BlogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<BlogRow | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const form = useForm<BlogFormValues>({
    resolver: zodResolver(blogFormSchema),
    defaultValues: {
      title: "",
      slug: "",
      excerpt: "",
      content: "",
      coverUrl: "",
      published: false,
      tags: [],
    },
  });

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/blog");
    const data = await res.json();
    if (res.ok) setRows(data.posts);
    else toast.error("Failed to load posts");
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      if (statusFilter === "published" && !row.published) return false;
      if (statusFilter === "draft" && row.published) return false;
      return matchesSearch(search, [row.title, row.slug, row.excerpt, ...row.tags]);
    });
  }, [rows, search, statusFilter]);

  function openCreate() {
    setEditing(null);
    form.reset({
      title: "",
      slug: "",
      excerpt: "",
      content: "",
      coverUrl: "",
      published: false,
      tags: [],
    });
    setDialogOpen(true);
  }

  function openEdit(row: BlogRow) {
    setEditing(row);
    form.reset({
      title: row.title,
      slug: row.slug,
      excerpt: row.excerpt ?? "",
      content: row.content,
      coverUrl: row.coverUrl ?? "",
      published: row.published,
      tags: row.tags,
    });
    setDialogOpen(true);
  }

  async function uploadCover(file: File) {
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    setUploading(false);
    if (res.ok) {
      form.setValue("coverUrl", data.url);
      toast.success("Cover uploaded");
    } else {
      toast.error(data.error ?? "Upload failed");
    }
  }

  async function onSubmit(values: BlogFormValues) {
    const tags = values.tags ?? [];

    const url = editing ? `/api/admin/blog/${editing.id}` : "/api/admin/blog";
    const method = editing ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, tags }),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success(editing ? "Post updated" : "Post created");
      setDialogOpen(false);
      load();
    } else {
      toast.error(data.error ?? "Save failed");
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;
    setDeleting(true);
    const res = await fetch(`/api/admin/blog/${deleteId}`, { method: "DELETE" });
    setDeleting(false);
    setDeleteId(null);
    if (res.ok) {
      toast.success("Post deleted");
      load();
    } else {
      toast.error("Delete failed");
    }
  }

  const coverUrl = form.watch("coverUrl");
  const tagsValue = form.watch("tags");

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <DashboardFilters
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search blog posts…"
          filters={[
            {
              key: "status",
              label: "Status",
              value: statusFilter,
              onChange: setStatusFilter,
              options: [
                { value: "all", label: "All posts" },
                { value: "published", label: "Published" },
                { value: "draft", label: "Drafts" },
              ],
            },
          ]}
        />
        <Button className="gap-2 shrink-0" onClick={openCreate}>
          <Plus className="size-4" />
          New post
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Tags</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  Loading…
                </TableCell>
              </TableRow>
            ) : filteredRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No posts found.
                </TableCell>
              </TableRow>
            ) : (
              filteredRows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium">{row.title}</TableCell>
                  <TableCell className="font-mono text-xs">/blog/{row.slug}</TableCell>
                  <TableCell>
                    <Badge variant={row.published ? "secondary" : "outline"}>
                      {row.published ? "Live" : "Draft"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {row.tags.map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(row)}>
                        <Pencil className="size-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteId(row.id)}>
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit post" : "New blog post"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input {...form.register("title")} />
            </div>
            <div className="space-y-2">
              <Label>Slug</Label>
              <Input {...form.register("slug")} placeholder="pet-nutrition-tips" />
            </div>
            <div className="space-y-2">
              <Label>Excerpt</Label>
              <Input {...form.register("excerpt")} />
            </div>
            <div className="space-y-2">
              <Label>Content</Label>
              <Textarea rows={8} {...form.register("content")} />
            </div>
            <div className="space-y-2">
              <Label>Tags (comma-separated)</Label>
              <Input
                value={Array.isArray(tagsValue) ? tagsValue.join(", ") : (tagsValue ?? "")}
                onChange={(e) =>
                  form.setValue(
                    "tags",
                    e.target.value.split(",").map((t) => t.trim()).filter(Boolean)
                  )
                }
                placeholder="nutrition, grooming, health"
              />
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
              {uploading && (
                <p className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="size-3 animate-spin" /> Uploading…
                </p>
              )}
              {coverUrl && (
                <p className="text-xs text-muted-foreground">Cover: {coverUrl}</p>
              )}
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.watch("published") ?? false}
                onChange={(e) => form.setValue("published", e.target.checked)}
              />
              Publish
            </label>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {editing ? "Save changes" : "Create post"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Delete blog post?"
        description="This permanently removes the post and cannot be undone."
        onConfirm={confirmDelete}
        loading={deleting}
      />
    </>
  );
}

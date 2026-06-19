import { BlogManager } from "@/components/admin/blog-manager";

export default function AdminBlogPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Blog</h1>
      <p className="mt-1 text-muted-foreground">
        Create, edit, and publish pet health articles.
      </p>
      <div className="mt-6">
        <BlogManager />
      </div>
    </div>
  );
}

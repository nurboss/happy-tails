import Link from "next/link";
import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { BrandImage } from "@/components/brand-image";
import { Badge } from "@/components/ui/badge";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Blog",
  description: `Pet health, nutrition, and grooming tips from ${BRAND.name}.`,
};

type BlogPageProps = {
  searchParams: Promise<{ tag?: string }>;
};

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const { tag } = await searchParams;

  const posts = await prisma.blogPost.findMany({
    where: {
      published: true,
      ...(tag
        ? { tags: { some: { tag: { slug: tag } } } }
        : {}),
    },
    include: { tags: { include: { tag: true } } },
    orderBy: { createdAt: "desc" },
  });

  const allTags = await prisma.blogTag.findMany({
    where: { posts: { some: { post: { published: true } } } },
    orderBy: { name: "asc" },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold">Pet care blog</h1>
      <p className="mt-2 text-muted-foreground">
        Health tips, nutrition advice, and grooming guides.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <Badge variant={!tag ? "default" : "outline"} asChild>
          <Link href="/blog">All</Link>
        </Badge>
        {allTags.map((t) => (
          <Badge key={t.id} variant={tag === t.slug ? "default" : "outline"} asChild>
            <Link href={`/blog?tag=${t.slug}`}>{t.name}</Link>
          </Badge>
        ))}
      </div>

      {posts.length === 0 ? (
        <p className="mt-12 text-muted-foreground">No posts yet.</p>
      ) : (
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <article key={post.id} className="overflow-hidden rounded-xl border border-border/60 bg-card">
              {post.coverUrl && (
                <div className="relative aspect-video bg-muted/40">
                  <BrandImage src={post.coverUrl} alt={post.title} fill className="object-cover" sizes="400px" />
                </div>
              )}
              <div className="p-5">
                <div className="flex flex-wrap gap-1">
                  {post.tags.map((t) => (
                    <Badge key={t.tagId} variant="secondary" className="text-xs">
                      {t.tag.name}
                    </Badge>
                  ))}
                </div>
                <h2 className="mt-2 text-lg font-semibold">
                  <Link href={`/blog/${post.slug}`} className="hover:underline">
                    {post.title}
                  </Link>
                </h2>
                {post.excerpt && (
                  <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{post.excerpt}</p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

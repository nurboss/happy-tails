import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { BrandImage } from "@/components/brand-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({
    where: { slug, published: true },
    select: { title: true, excerpt: true },
  });
  if (!post) return { title: "Post not found" };
  return { title: post.title, description: post.excerpt };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({
    where: { slug, published: true },
    include: {
      author: { select: { name: true } },
      tags: { include: { tag: true } },
    },
  });

  if (!post) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Button variant="ghost" size="sm" className="mb-6 gap-2" asChild>
        <Link href="/blog">
          <ArrowLeft className="size-4" />
          Back to blog
        </Link>
      </Button>

      {post.coverUrl && (
        <div className="relative mb-8 aspect-video overflow-hidden rounded-xl">
          <BrandImage src={post.coverUrl} alt={post.title} fill className="object-cover" sizes="768px" priority />
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {post.tags.map((t) => (
          <Badge key={t.tagId} variant="secondary">
            {t.tag.name}
          </Badge>
        ))}
      </div>

      <h1 className="mt-4 text-4xl font-bold tracking-tight">{post.title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        By {post.author.name} ·{" "}
        {new Intl.DateTimeFormat("en-BD", { dateStyle: "long" }).format(post.createdAt)}
      </p>

      <div className="prose prose-neutral mt-8 max-w-none dark:prose-invert">
        {post.content.split("\n\n").map((para, i) => (
          <p key={i} className="mb-4 text-muted-foreground leading-relaxed">
            {para}
          </p>
        ))}
      </div>
    </article>
  );
}

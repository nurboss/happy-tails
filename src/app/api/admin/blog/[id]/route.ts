import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import prisma from "@/lib/prisma";
import { blogFormSchema, slugifyTag } from "@/lib/validations/blog";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = blogFormSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }

  const existing = await prisma.blogPost.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { tags, ...data } = parsed.data;

  try {
    const post = await prisma.$transaction(async (tx) => {
      const updated = await tx.blogPost.update({
        where: { id },
        data: {
          title: data.title,
          slug: data.slug,
          excerpt: data.excerpt,
          content: data.content,
          coverUrl: data.coverUrl,
          published: data.published,
        },
      });

      if (tags !== undefined) {
        await tx.blogPostTag.deleteMany({ where: { postId: id } });
        for (const tagName of tags) {
          const slug = slugifyTag(tagName);
          const tag = await tx.blogTag.upsert({
            where: { slug },
            update: { name: tagName },
            create: { name: tagName, slug },
          });
          await tx.blogPostTag.create({
            data: { postId: id, tagId: tag.id },
          });
        }
      }

      return updated;
    });

    return NextResponse.json({ post });
  } catch {
    return NextResponse.json({ error: "Update failed. Slug may already exist." }, { status: 409 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;

  const existing = await prisma.blogPost.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.blogPost.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

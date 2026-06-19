import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/session";
import prisma from "@/lib/prisma";

const schema = z.object({
  title: z.string().min(3),
  slug: z.string().min(3),
  excerpt: z.string().optional(),
  content: z.string().min(20),
  coverUrl: z.string().optional(),
  published: z.boolean().optional(),
  tags: z.array(z.string()).optional(),
});

function slugifyTag(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }

  const { tags = [], ...data } = parsed.data;

  const post = await prisma.$transaction(async (tx) => {
    const created = await tx.blogPost.create({
      data: {
        title: data.title,
        slug: data.slug,
        excerpt: data.excerpt,
        content: data.content,
        coverUrl: data.coverUrl,
        published: data.published ?? false,
        authorId: user.id,
      },
    });

    for (const tagName of tags) {
      const slug = slugifyTag(tagName);
      const tag = await tx.blogTag.upsert({
        where: { slug },
        update: { name: tagName },
        create: { name: tagName, slug },
      });
      await tx.blogPostTag.create({
        data: { postId: created.id, tagId: tag.id },
      });
    }

    return created;
  });

  return NextResponse.json({ post }, { status: 201 });
}

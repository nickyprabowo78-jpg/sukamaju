import prisma from "@/lib/prisma";

export type PageInput = {
  slug: string;
  title: string;
  content: string;
  published?: boolean;
};

export async function listPages() {
  return prisma.page.findMany({ orderBy: { createdAt: "desc" } });
}

export async function getPageBySlug(slug: string) {
  return prisma.page.findUnique({ where: { slug } });
}

export async function createPage(input: PageInput) {
  return prisma.page.create({ data: { ...input, published: input.published ?? true } });
}

export async function updatePageBySlug(slug: string, input: Partial<PageInput>) {
  return prisma.page.update({ where: { slug }, data: input });
}

export async function deletePageBySlug(slug: string) {
  return prisma.page.delete({ where: { slug } });
}

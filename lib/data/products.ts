import prisma from "@/lib/prisma";

export type CategoryEnum = "KOPI_SUSU" | "KOPI_HITAM" | "SELAIN_KOPI";

export async function listProducts(opts?: { category?: CategoryEnum }) {
  const where = opts?.category ? { category: opts.category as any } : undefined;
  return prisma.product.findMany({ where, orderBy: { createdAt: "desc" } });
}

export async function getProductById(id: number) {
  return prisma.product.findUnique({ where: { id } });
}

export async function createProduct(input: {
  title: string;
  category: CategoryEnum;
  imagePath: string;
  price?: number | null;
  description?: string | null;
}) {
  return prisma.product.create({ data: input });
}

export async function updateProduct(id: number, input: Partial<{
  title: string;
  category: CategoryEnum;
  imagePath: string;
  price: number | null;
  description: string | null;
}>) {
  return prisma.product.update({ where: { id }, data: input });
}

export async function deleteProduct(id: number) {
  return prisma.product.delete({ where: { id } });
}

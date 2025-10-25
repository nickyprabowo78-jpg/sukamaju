import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";

const CategoryEnum = z.enum(["KOPI_SUSU", "KOPI_HITAM", "SELAIN_KOPI"]);

const createProductSchema = z.object({
  title: z.string().min(1),
  category: CategoryEnum,
  imagePath: z.string().min(1),
  price: z.number().int().nonnegative().optional(),
  description: z.string().optional(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");

  const where = category && CategoryEnum.safeParse(category).success
    ? { category: category as any }
    : undefined;

  const products = await prisma.product.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(products);
}

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = createProductSchema.parse(json);

    const created = await prisma.product.create({
      data: parsed,
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.flatten() }, { status: 400 });
    }
    console.error("POST /api/products error", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

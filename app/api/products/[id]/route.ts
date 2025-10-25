import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";

const CategoryEnum = z.enum(["KOPI_SUSU", "KOPI_HITAM", "SELAIN_KOPI"]);

const updateProductSchema = z.object({
  title: z.string().min(1).optional(),
  category: CategoryEnum.optional(),
  imagePath: z.string().min(1).optional(),
  price: z.number().int().nonnegative().nullable().optional(),
  description: z.string().nullable().optional(),
});

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const id = Number(params.id);
  if (Number.isNaN(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(product);
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = Number(params.id);
    if (Number.isNaN(id)) {
      return NextResponse.json({ error: "Invalid id" }, { status: 400 });
    }

    const json = await request.json();
    const parsed = updateProductSchema.parse(json);

    const updated = await prisma.product.update({
      where: { id },
      data: parsed,
    });

    return NextResponse.json(updated);
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.flatten() }, { status: 400 });
    }
    console.error("PUT /api/products/[id] error", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const id = Number(params.id);
  if (Number.isNaN(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

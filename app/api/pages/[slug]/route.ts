import { NextResponse } from "next/server";
import { z } from "zod";
import { getPageBySlug, updatePageBySlug, deletePageBySlug } from "@/lib/data/pages";

const UpdateSchema = z.object({
  title: z.string().min(1).optional(),
  content: z.string().min(1).optional(),
  published: z.coerce.boolean().optional(),
});

export async function GET(
  _req: Request,
  { params }: { params: { slug: string } }
) {
  const page = await getPageBySlug(params.slug);
  if (!page) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(page);
}

export async function PUT(
  req: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const contentType = req.headers.get("content-type") || "";
    let data: any;
    if (contentType.includes("application/json")) {
      data = await req.json();
    } else if (contentType.includes("application/x-www-form-urlencoded")) {
      const form = await req.formData();
      data = Object.fromEntries(form);
    } else {
      data = await req.json().catch(() => ({}));
    }

    const parsed = UpdateSchema.parse(data);
    const updated = await updatePageBySlug(params.slug, parsed);
    return NextResponse.json(updated);
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.flatten() }, { status: 400 });
    }
    console.error("PUT /api/pages/[slug] error", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: { slug: string } }
) {
  await deletePageBySlug(params.slug);
  return NextResponse.json({ ok: true });
}

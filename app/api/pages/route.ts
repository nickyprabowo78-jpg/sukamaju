import { NextResponse } from "next/server";
import { z } from "zod";
import { listPages, createPage } from "@/lib/data/pages";

const PageSchema = z.object({
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/i, "Only letters, numbers, dashes"),
  title: z.string().min(1),
  content: z.string().min(1),
  published: z.coerce.boolean().optional().default(true),
});

export async function GET() {
  const pages = await listPages();
  return NextResponse.json(pages);
}

export async function POST(req: Request) {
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

    const parsed = PageSchema.parse(data);
    const created = await createPage(parsed);
    return NextResponse.json(created, { status: 201 });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.flatten() }, { status: 400 });
    }
    console.error("POST /api/pages error", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

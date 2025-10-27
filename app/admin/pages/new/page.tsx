"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = {
      slug: String(fd.get("slug") || ""),
      title: String(fd.get("title") || ""),
      content: String(fd.get("content") || ""),
      published: fd.get("published") ? true : false,
    };

    try {
      setLoading(true);
      const res = await fetch("/api/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create page");
      const created = await res.json();
      router.push(`/admin/pages/${created.slug}/edit`);
    } catch (err: any) {
      setError(err?.message ?? "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container mx-auto px-4 py-10 space-y-6">
      <h1 className="text-2xl font-bold">New Page</h1>
      <form onSubmit={onSubmit} className="space-y-4 max-w-2xl">
        <div>
          <label className="block text-sm font-medium">Slug</label>
          <input name="slug" required placeholder="about" className="mt-1 w-full rounded-md border px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium">Title</label>
          <input name="title" required placeholder="About Sukamaju Coffee" className="mt-1 w-full rounded-md border px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium">Content</label>
          <textarea name="content" rows={8} className="mt-1 w-full rounded-md border px-3 py-2" />
        </div>
        <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked /> Published</label>
        {error && <div className="text-sm text-red-600">{error}</div>}
        <div className="flex gap-2">
          <button disabled={loading} className="rounded-md bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-text)] px-4 py-2 text-sm">
            {loading ? "Saving..." : "Create"}
          </button>
          <button type="button" onClick={()=>router.push("/admin/pages")} className="rounded-md border px-4 py-2 text-sm">Cancel</button>
        </div>
      </form>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type PageRecord = {
  slug: string;
  title: string;
  content: string;
  published: boolean;
};

export default function EditPage() {
  const router = useRouter();
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<PageRecord | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`/api/pages/${slug}`);
        if (!res.ok) throw new Error("Failed to load page");
        const data: PageRecord = await res.json();
        setForm(data);
      } catch (e: any) {
        setError(e?.message ?? "Unknown error");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  async function onSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form) return;
    try {
      setSaving(true);
      const res = await fetch(`/api/pages/${slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          content: form.content,
          published: form.published,
        }),
      });
      if (!res.ok) throw new Error("Failed to save");
      router.push("/admin/pages");
    } catch (e: any) {
      setError(e?.message ?? "Unknown error");
    } finally {
      setSaving(false);
    }
  }

  async function onDelete() {
    if (!confirm("Delete this page?")) return;
    const res = await fetch(`/api/pages/${slug}`, { method: "DELETE" });
    if (res.ok) router.push("/admin/pages");
    else setError("Failed to delete");
  }

  if (loading) return <div className="container mx-auto px-4 py-10">Loading...</div>;
  if (error) return <div className="container mx-auto px-4 py-10 text-red-600">{error}</div>;
  if (!form) return null;

  return (
    <div className="container mx-auto px-4 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Edit Page</h1>
        <button onClick={onDelete} className="text-sm text-red-600">Delete</button>
      </div>
      <form onSubmit={onSave} className="space-y-4 max-w-2xl">
        <div>
          <label className="block text-sm font-medium">Slug</label>
          <input value={form.slug} disabled className="mt-1 w-full rounded-md border px-3 py-2 bg-gray-100" />
        </div>
        <div>
          <label className="block text-sm font-medium">Title</label>
          <input
            value={form.title}
            onChange={(e)=>setForm({ ...form, title: e.target.value })}
            className="mt-1 w-full rounded-md border px-3 py-2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium">Content</label>
          <textarea
            rows={10}
            value={form.content}
            onChange={(e)=>setForm({ ...form, content: e.target.value })}
            className="mt-1 w-full rounded-md border px-3 py-2"
          />
        </div>
        <label className="inline-flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.published} onChange={(e)=>setForm({ ...form, published: e.target.checked })} />
          Published
        </label>
        <div className="flex gap-2">
          <button disabled={saving} className="rounded-md bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-text)] px-4 py-2 text-sm">
            {saving ? "Saving..." : "Save"}
          </button>
          <button type="button" onClick={()=>router.push("/admin/pages")} className="rounded-md border px-4 py-2 text-sm">Cancel</button>
        </div>
      </form>
    </div>
  );
}

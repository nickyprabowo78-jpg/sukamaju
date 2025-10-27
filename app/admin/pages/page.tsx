import Link from "next/link";
import { listPages } from "@/lib/data/pages";

export default async function AdminPages() {
  const pages = await listPages();
  return (
    <div className="container mx-auto px-4 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Pages</h1>
        <Link href="/admin/pages/new" className="rounded-md bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-text)] px-3 py-2 text-sm">
          New Page
        </Link>
      </div>
      <ul className="divide-y border rounded-md">
        {pages.map((p) => (
          <li key={p.slug} className="flex items-center justify-between px-4 py-3">
            <div>
              <div className="font-medium">{p.title}</div>
              <div className="text-xs text-[var(--muted-foreground)]">/{p.slug} · {p.published ? "Published" : "Draft"}</div>
            </div>
            <div className="flex items-center gap-2">
              <Link href={`/admin/pages/${p.slug}/edit`} className="text-sm underline">Edit</Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

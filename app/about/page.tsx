import { getPageBySlug } from "@/lib/data/pages";
import ReactMarkdown from "react-markdown";

export const dynamic = "force-static";

export default async function AboutPage() {
  const page = await getPageBySlug("about");

  if (!page || !page.published) {
    return (
      <div className="container mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold tracking-tight">About</h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          This page is not available yet. Create content for slug "about" in the CMS.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10 space-y-4">
      <h1 className="text-3xl font-bold tracking-tight">{page.title}</h1>
      <article className="prose max-w-none">
        <ReactMarkdown>{page.content}</ReactMarkdown>
      </article>
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";
import { listProducts } from "@/lib/data/products";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";

// Data comes from /api/products

export default async function Home({
  searchParams,
}: {
  searchParams?: { [key: string]: string | string[] | undefined };
}) {
  const categories = ["ALL", "Kopi Susu", "Kopi Hitam", "Selain Kopi"] as const;
  type Category = (typeof categories)[number];

  const enumToDisplay = (cat: "KOPI_SUSU" | "KOPI_HITAM" | "SELAIN_KOPI") =>
    cat === "KOPI_SUSU" ? "Kopi Susu" : cat === "KOPI_HITAM" ? "Kopi Hitam" : "Selain Kopi";

  const qp = typeof searchParams?.category === "string" ? searchParams!.category : "ALL";
  const activeCat: Category = qp === "KOPI_SUSU" || qp === "KOPI_HITAM" || qp === "SELAIN_KOPI" ? enumToDisplay(qp) as Category : "ALL";

  const products = await listProducts(
    qp === "KOPI_SUSU" || qp === "KOPI_HITAM" || qp === "SELAIN_KOPI"
      ? { category: qp as any }
      : undefined
  );

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b bg-[var(--header-bg)] border-[var(--header-border)] backdrop-blur supports-[backdrop-filter]:bg-[var(--header-bg)]">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold">Sukamaju Coffee</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/about" className="text-sm hover:underline">
              About
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto flex-1 w-full px-4 py-6 grid gap-6 md:grid-cols-[240px_1fr]">
        <aside className="hidden md:block">
          <nav className="space-y-2 text-sm bg-[var(--sidebar-bg)] text-[var(--sidebar-text)]">
            {categories.map((cat) => {
              const href =
                cat === "ALL"
                  ? "/"
                  : `/?category=${cat === "Kopi Susu" ? "KOPI_SUSU" : cat === "Kopi Hitam" ? "KOPI_HITAM" : "SELAIN_KOPI"}`;
              const isActive = activeCat === cat;
              return (
                <Link
                  key={cat}
                  href={href}
                  className={
                    "block w-full rounded-md px-3 py-2 text-left hover:bg-[var(--sidebar-hover-bg)] hover:text-[var(--sidebar-hover-text)] transition-colors " +
                    (isActive ? " bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-text)]" : "")
                  }
                >
                  {cat}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Menu</h1>
            <p className="text-sm text-[var(--muted-foreground)]">{activeCat === "ALL" ? "All products" : activeCat}</p>
          </div>

          <div className="grid auto-rows-fr gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((item) => (
              <Card key={item.id} className="overflow-hidden bg-[var(--card-bg)] text-[var(--card-text)] h-full flex flex-col">
                <div className="relative w-full flex-1 min-h-[140px] overflow-hidden bg-[var(--card-bg)]">
                  <Image
                    src={item.imagePath}
                    alt={item.title}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                    priority={false}
                  />
                </div>
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base">{item.title}</CardTitle>
                    <span className="shrink-0 rounded-md bg-[var(--tag-bg)] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-[var(--tag-text)]">
                      {enumToDisplay(item.category as any)}
                    </span>
                  </div>
                  {item.description && (
                    <CardDescription className="text-[var(--muted-foreground)]">{item.description}</CardDescription>
                  )}
                </CardHeader>
                <CardContent>
                  {typeof item.price === "number" && (
                    <div className="font-semibold text-[var(--card-price)]">Rp {item.price.toLocaleString("id-ID")}</div>
                  )}
                </CardContent>
                <CardFooter className="text-xs">In-stock</CardFooter>
              </Card>
            ))}
          </div>
        </main>
      </div>

      <footer className="mt-auto border-t bg-[var(--footer-bg)] border-[var(--footer-border)]">
        <div className="container mx-auto px-4 py-6 text-sm text-[var(--muted-foreground)]">
          © {new Date().getFullYear()} Sukamaju Coffee. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

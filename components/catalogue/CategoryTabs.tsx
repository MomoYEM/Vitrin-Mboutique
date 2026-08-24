import Link from "next/link";
import type { CategoryRow } from "@/types/database";
import { cn } from "@/lib/utils/cn";

export function CategoryTabs({
  categories,
  activeSlug,
}: {
  categories: CategoryRow[];
  activeSlug: string | null;
}) {
  return (
    <nav
      aria-label="Filtrer par catégorie"
      className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <Link
        href="/"
        className={cn(
          "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
          activeSlug === null
            ? "border-transparent text-[var(--store-primary-foreground)]"
            : "border-[var(--store-accent)]/30 bg-[var(--sand)] text-[var(--ink-soft)] hover:border-[var(--store-accent)] hover:bg-[var(--sand-line)]"
        )}
        style={activeSlug === null ? { backgroundColor: "var(--store-primary)" } : undefined}
      >
        Tous
      </Link>
      {categories.map((category) => {
        const active = category.slug === activeSlug;
        return (
          <Link
            key={category.id}
            href={`/catalogue/${category.slug}`}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
              active
                ? "border-transparent text-[var(--store-primary-foreground)]"
                : "border-[var(--store-accent)]/30 bg-[var(--sand)] text-[var(--ink-soft)] hover:border-[var(--store-accent)] hover:bg-[var(--sand-line)]"
            )}
            style={active ? { backgroundColor: "var(--store-primary)" } : undefined}
          >
            {category.name}
          </Link>
        );
      })}
    </nav>
  );
}

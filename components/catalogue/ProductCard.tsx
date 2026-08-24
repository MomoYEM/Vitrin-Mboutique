"use client";

import Link from "next/link";
import Image from "next/image";
import type { ProductRow } from "@/types/database";
import { useSelection } from "@/providers/SelectionProvider";
import { shortIdFromUuid } from "@/lib/utils/shortId";
import { cn } from "@/lib/utils/cn";

export function ProductCard({
  product,
  categoryName,
  priority = false,
}: {
  product: ProductRow;
  categoryName: string;
  /** À réserver aux toutes premières cartes visibles sans défiler (LCP). */
  priority?: boolean;
}) {
  const { isSelected, toggleItem } = useSelection();
  const selected = isSelected(product.id);

  function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    toggleItem({
      id: product.id,
      shortId: shortIdFromUuid(product.id),
      categoryName,
      imageUrl: product.main_image_url,
      note: product.note,
    });
  }

  return (
    <Link
      href={`/article/${product.id}`}
      className="group block overflow-hidden rounded-2xl border-2 border-transparent bg-[var(--surface)] shadow-[0_1px_2px_rgba(34,27,23,0.06),0_4px_16px_rgba(34,27,23,0.05)] transition-[box-shadow,border-color] hover:border-[var(--store-accent)] hover:shadow-[0_2px_4px_rgba(34,27,23,0.08),0_8px_24px_rgba(34,27,23,0.09)]"
    >
      <div className="relative aspect-square overflow-hidden bg-[var(--sand)]">
        <Image
          src={product.main_image_url}
          alt={categoryName ? `Article de la catégorie ${categoryName}` : "Article du catalogue"}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          priority={priority}
        />
        {product.is_featured && (
          <span
            className="absolute left-2 top-2 flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm"
            style={{
              backgroundColor: "var(--store-secondary)",
              color: "var(--store-secondary-foreground)",
            }}
          >
            ★ En avant
          </span>
        )}
        <button
          type="button"
          onClick={handleQuickAdd}
          aria-label={selected ? "Retirer de la sélection" : "Ajouter à la sélection"}
          aria-pressed={selected}
          className={cn(
            "absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full text-lg font-medium shadow-md transition-colors",
            selected
              ? "bg-[var(--store-primary)] text-[var(--store-primary-foreground)]"
              : "bg-[var(--surface)]/95 text-[var(--ink)] hover:bg-[var(--surface)]"
          )}
        >
          {selected ? "✓" : "+"}
        </button>
      </div>
      <div className="flex flex-col gap-0.5 px-3 py-2.5">
        {categoryName && (
          <span className="text-[11px] font-medium uppercase tracking-wide text-[var(--muted)]">
            {categoryName}
          </span>
        )}
        <p className="truncate text-sm text-[var(--ink-soft)]">
          {product.note || "Voir l'article"}
        </p>
      </div>
    </Link>
  );
}

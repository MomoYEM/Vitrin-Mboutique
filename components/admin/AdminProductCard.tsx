"use client";

import Image from "next/image";
import { useState } from "react";
import type { ProductRow, ProductImageRow, CategoryRow } from "@/types/database";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils/cn";
import { setFeaturedAction } from "@/lib/products/actions";
import { useToast } from "@/components/ui/Toast";
import { ProductEditDialog } from "./ProductEditDialog";

type AdminProductCardProps = {
  product: ProductRow;
  images: ProductImageRow[];
  categories: CategoryRow[];
  selected: boolean;
  onToggleSelect: () => void;
  onChange: () => void;
};

export function AdminProductCard({
  product,
  images,
  categories,
  selected,
  onToggleSelect,
  onChange,
}: AdminProductCardProps) {
  const { showToast } = useToast();
  const [editOpen, setEditOpen] = useState(false);
  const [togglingFeatured, setTogglingFeatured] = useState(false);

  async function handleToggleFeatured() {
    setTogglingFeatured(true);
    const result = await setFeaturedAction(product.id, !product.is_featured);
    setTogglingFeatured(false);
    if (result.error) {
      showToast(result.error, "error");
      return;
    }
    onChange();
  }

  return (
    <>
      <div
        className={cn(
          "group relative overflow-hidden rounded-xl border bg-[var(--surface)] shadow-sm transition-shadow",
          selected
            ? "border-[var(--store-primary)] ring-2 ring-[var(--store-primary)]/30"
            : "border-[var(--sand-line)]"
        )}
      >
        <label className="absolute left-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-md bg-[var(--surface)]/90 shadow-sm">
          <span className="sr-only">Sélectionner cet article</span>
          <input
            type="checkbox"
            checked={selected}
            onChange={onToggleSelect}
            className="h-4 w-4 rounded border-[var(--sand-line)]"
          />
        </label>

        {product.is_featured && (
          <div className="absolute right-2 top-2 z-10">
            <Badge>En avant</Badge>
          </div>
        )}

        <button
          type="button"
          onClick={() => setEditOpen(true)}
          className="block aspect-square w-full"
        >
          <Image
            src={product.main_image_url}
            alt="Article du catalogue"
            width={400}
            height={400}
            className="h-full w-full object-cover"
          />
        </button>

        <div className="flex items-center justify-between gap-1 p-2">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="truncate text-xs text-[var(--ink-soft)] hover:text-[var(--ink)]"
          >
            {product.note ? product.note.slice(0, 40) : "Sans note"}
          </button>
          <button
            type="button"
            onClick={handleToggleFeatured}
            disabled={togglingFeatured}
            className="shrink-0 rounded p-1 text-[var(--muted)] hover:bg-[var(--sand)] hover:text-amber-500"
            aria-label={product.is_featured ? "Retirer des mises en avant" : "Mettre en avant"}
          >
            {product.is_featured ? "★" : "☆"}
          </button>
        </div>
      </div>

      <ProductEditDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        product={product}
        images={images}
        categories={categories}
        onChange={onChange}
      />
    </>
  );
}

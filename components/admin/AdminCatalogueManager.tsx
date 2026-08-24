"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { CategoryRow, ProductRow, ProductImageRow } from "@/types/database";
import { CategorySidebar } from "./CategorySidebar";
import { UploadDropzone } from "./UploadDropzone";
import { AdminProductCard } from "./AdminProductCard";
import { BulkActionsBar } from "./BulkActionsBar";

type AdminCatalogueManagerProps = {
  initialCategories: CategoryRow[];
  initialProducts: ProductRow[];
  initialImages: ProductImageRow[];
};

export function AdminCatalogueManager({
  initialCategories,
  initialProducts,
  initialImages,
}: AdminCatalogueManagerProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);

  function refresh() {
    startTransition(() => {
      router.refresh();
    });
  }

  const productCountByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const product of initialProducts) {
      counts[product.category_id] = (counts[product.category_id] ?? 0) + 1;
    }
    return counts;
  }, [initialProducts]);

  const visibleProducts = useMemo(() => {
    const filtered = selectedCategoryId
      ? initialProducts.filter((p) => p.category_id === selectedCategoryId)
      : initialProducts;
    return [...filtered].sort((a, b) => a.display_order - b.display_order);
  }, [initialProducts, selectedCategoryId]);

  const imagesByProduct = useMemo(() => {
    const map: Record<string, ProductImageRow[]> = {};
    for (const image of initialImages) {
      if (!map[image.product_id]) map[image.product_id] = [];
      map[image.product_id].push(image);
    }
    return map;
  }, [initialImages]);

  function toggleSelect(productId: string) {
    setSelectedProductIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-[240px_1fr]">
      <aside>
        <CategorySidebar
          categories={initialCategories}
          selectedCategoryId={selectedCategoryId}
          productCountByCategory={productCountByCategory}
          onSelectCategory={(id) => {
            setSelectedCategoryId(id);
            setSelectedProductIds([]);
          }}
          onCategoriesChange={refresh}
        />
      </aside>

      <div className="flex flex-col gap-6">
        {selectedCategoryId ? (
          <section className="rounded-xl border border-[var(--sand-line)] bg-[var(--surface)] p-4 shadow-sm">
            <h2 className="mb-3 font-display text-sm font-semibold text-[var(--ink)]">
              Ajouter des photos
            </h2>
            <UploadDropzone mode="main" categoryId={selectedCategoryId} onComplete={refresh} />
          </section>
        ) : (
          <p className="rounded-xl border border-dashed border-[var(--sand-line)] bg-[var(--sand)]/40 p-4 text-sm text-[var(--ink-soft)]">
            Sélectionnez une catégorie pour ajouter des photos, ou créez-en une nouvelle.
          </p>
        )}

        {visibleProducts.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[var(--sand-line)] bg-[var(--sand)]/40 p-8 text-center text-sm text-[var(--muted)]">
            Aucun article pour le moment.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {visibleProducts.map((product) => (
              <AdminProductCard
                key={product.id}
                product={product}
                images={imagesByProduct[product.id] ?? []}
                categories={initialCategories}
                selected={selectedProductIds.includes(product.id)}
                onToggleSelect={() => toggleSelect(product.id)}
                onChange={refresh}
              />
            ))}
          </div>
        )}
      </div>

      <BulkActionsBar
        selectedIds={selectedProductIds}
        categories={initialCategories}
        currentCategoryId={selectedCategoryId}
        onDeselectAll={() => setSelectedProductIds([])}
        onChange={refresh}
      />
    </div>
  );
}

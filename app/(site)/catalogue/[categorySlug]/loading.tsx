import { CategoryTabsSkeleton } from "@/components/catalogue/CategoryTabsSkeleton";
import { ProductGridSkeleton } from "@/components/catalogue/ProductGridSkeleton";

export default function CategoryLoading() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-4 h-8 w-40 animate-pulse rounded bg-[var(--sand)] sm:h-9 sm:w-56" />
      <div className="mb-6">
        <CategoryTabsSkeleton />
      </div>
      <ProductGridSkeleton />
    </main>
  );
}

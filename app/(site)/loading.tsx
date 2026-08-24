import { CategoryTabsSkeleton } from "@/components/catalogue/CategoryTabsSkeleton";
import { ProductGridSkeleton } from "@/components/catalogue/ProductGridSkeleton";

/**
 * Squelette affiché automatiquement par Next.js pendant que la page (Server
 * Component) charge ses données. Reprend le gabarit réel de l'accueil et
 * du catalogue pour que le passage au contenu final ne "saute" pas.
 */
export default function SiteLoading() {
  return (
    <main>
      <div className="border-b border-[var(--sand-line)] bg-[var(--sand)]/50">
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
          <div className="h-4 w-2/3 max-w-xs animate-pulse rounded bg-[var(--sand-line)]" />
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="mb-6">
          <CategoryTabsSkeleton />
        </div>
        <ProductGridSkeleton />
      </div>
    </main>
  );
}

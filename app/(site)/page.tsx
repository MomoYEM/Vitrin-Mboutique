import Link from "next/link";
import { getStoreSettings } from "@/lib/store/settings";
import { getVisibleCategories, getAllVisibleProducts } from "@/lib/catalogue/queries";
import { StoreHeroBanner } from "@/components/catalogue/StoreHeroBanner";
import { CategoryTabs } from "@/components/catalogue/CategoryTabs";
import { ProductCard } from "@/components/catalogue/ProductCard";
import { EmptyState } from "@/components/catalogue/EmptyState";

export default async function HomePage() {
  const settings = await getStoreSettings();

  if (!settings) {
    return (
      <main className="mx-auto flex max-w-lg flex-col items-center gap-4 px-4 py-24 text-center">
        <h1 className="font-display text-2xl font-semibold text-[var(--ink)]">
          Bienvenue sur Vitrin
        </h1>
        <p className="text-[var(--ink-soft)]">
          Cette boutique n&apos;a pas encore été configurée. Connectez-vous à
          l&apos;administration pour la configurer.
        </p>
        <Link href="/admin/login" className="text-sm font-medium underline">
          Accéder à l&apos;administration
        </Link>
      </main>
    );
  }

  const [categories, products] = await Promise.all([
    getVisibleCategories(),
    getAllVisibleProducts(),
  ]);

  const categoryNameById = Object.fromEntries(categories.map((c) => [c.id, c.name]));

  return (
    <main className="animate-fade-in">
      <StoreHeroBanner settings={settings} />

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="mb-6">
          <CategoryTabs categories={categories} activeSlug={null} />
        </div>

        {products.length === 0 ? (
          <EmptyState message="Aucun article n'est disponible pour le moment." />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                categoryName={categoryNameById[product.category_id] ?? ""}
                priority={index < 4}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

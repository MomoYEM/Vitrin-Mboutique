import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getVisibleCategories,
  getCategoryBySlug,
  getProductsByCategory,
} from "@/lib/catalogue/queries";
import { CategoryTabs } from "@/components/catalogue/CategoryTabs";
import { ProductCard } from "@/components/catalogue/ProductCard";
import { EmptyState } from "@/components/catalogue/EmptyState";

type PageProps = {
  params: Promise<{ categorySlug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { categorySlug } = await params;
  const category = await getCategoryBySlug(categorySlug);
  return { title: category?.name ?? "Catégorie introuvable" };
}

export default async function CategoryPage({ params }: PageProps) {
  const { categorySlug } = await params;
  const [categories, category] = await Promise.all([
    getVisibleCategories(),
    getCategoryBySlug(categorySlug),
  ]);

  if (!category) {
    notFound();
  }

  const products = await getProductsByCategory(category.id);

  return (
    <main className="mx-auto max-w-6xl animate-fade-in px-4 py-6 sm:px-6 sm:py-8">
      <h1 className="mb-4 font-display text-2xl font-semibold text-[var(--ink)] sm:text-3xl">
        {category.name}
      </h1>
      <div className="mb-6">
        <CategoryTabs categories={categories} activeSlug={category.slug} />
      </div>

      {products.length === 0 ? (
        <EmptyState message="Cette catégorie ne contient aucun article pour le moment." />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {products.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              categoryName={category.name}
              priority={index < 4}
            />
          ))}
        </div>
      )}
    </main>
  );
}

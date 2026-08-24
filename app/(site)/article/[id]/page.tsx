import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getProductById } from "@/lib/catalogue/queries";
import { ArticleGallery } from "@/components/catalogue/ArticleGallery";
import { ArticleSelectionActions } from "@/components/catalogue/ArticleSelectionActions";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const result = await getProductById(id);
  if (!result) return { title: "Article introuvable" };
  return { title: result.category?.name ? `Article — ${result.category.name}` : "Article" };
}

export default async function ArticlePage({ params }: PageProps) {
  const { id } = await params;
  const result = await getProductById(id);

  if (!result) {
    notFound();
  }

  const { product, category, images } = result;
  const categoryName = category?.name ?? "";
  const altText = categoryName ? `Article de la catégorie ${categoryName}` : "Article du catalogue";

  return (
    <main className="mx-auto max-w-3xl animate-fade-in px-4 py-8 sm:px-6">
      <Link
        href={category ? `/catalogue/${category.slug}` : "/"}
        className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-[var(--ink-soft)] hover:text-[var(--ink)]"
      >
        ← Retour au catalogue
      </Link>

      <ArticleGallery
        mainImageUrl={product.main_image_url}
        images={images}
        altText={altText}
      />

      <div className="mt-6 flex flex-col gap-4">
        {categoryName && (
          <span className="text-[11px] font-medium uppercase tracking-wide text-[var(--muted)]">
            {categoryName}
          </span>
        )}

        {product.note && (
          <p className="whitespace-pre-wrap font-display text-lg text-[var(--ink)]">
            {product.note}
          </p>
        )}

        <ArticleSelectionActions
          productId={product.id}
          categoryName={categoryName}
          imageUrl={product.main_image_url}
          note={product.note}
        />
      </div>
    </main>
  );
}

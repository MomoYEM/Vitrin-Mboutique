import type { MetadataRoute } from "next";
import { getVisibleCategories, getAllVisibleProducts } from "@/lib/catalogue/queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const [categories, products] = await Promise.all([
    getVisibleCategories(),
    getAllVisibleProducts(),
  ]);

  const staticEntries: MetadataRoute.Sitemap = [
    // Le catalogue complet vit à la racine ; /catalogue redirige vers "/".
    { url: siteUrl, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/selection`, changeFrequency: "monthly", priority: 0.3 },
  ];

  const categoryEntries: MetadataRoute.Sitemap = categories.map((category) => ({
    url: `${siteUrl}/catalogue/${category.slug}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const productEntries: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${siteUrl}/article/${product.id}`,
    lastModified: product.updated_at,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [...staticEntries, ...categoryEntries, ...productEntries];
}

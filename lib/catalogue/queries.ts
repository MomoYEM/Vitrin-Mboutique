import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { CategoryRow, ProductRow, ProductImageRow } from "@/types/database";

export async function getVisibleCategories(): Promise<CategoryRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("is_visible", true)
    .order("display_order", { ascending: true });

  if (error) {
    console.error("Erreur lors de la récupération des catégories:", error.message);
    return [];
  }
  return data ?? [];
}

export async function getCategoryBySlug(slug: string): Promise<CategoryRow | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("slug", slug)
    .eq("is_visible", true)
    .maybeSingle();

  if (error) return null;
  return data;
}

export async function getProductsByCategory(categoryId: string): Promise<ProductRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("category_id", categoryId)
    .order("display_order", { ascending: true });

  if (error) {
    console.error("Erreur lors de la récupération des articles:", error.message);
    return [];
  }
  return data ?? [];
}

export async function getAllVisibleProducts(): Promise<ProductRow[]> {
  const supabase = await createClient();
  // RLS restreint déjà aux catégories visibles pour un utilisateur anonyme.
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) {
    console.error("Erreur lors de la récupération des articles:", error.message);
    return [];
  }
  return data ?? [];
}

export async function getFeaturedProducts(): Promise<ProductRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("is_featured", true)
    .order("featured_order", { ascending: true });

  if (error) {
    console.error("Erreur lors de la récupération des articles mis en avant:", error.message);
    return [];
  }
  return data ?? [];
}

export async function getProductById(
  productId: string
): Promise<{ product: ProductRow; category: CategoryRow | null; images: ProductImageRow[] } | null> {
  const supabase = await createClient();

  const { data: product, error: productError } = await supabase
    .from("products")
    .select("*")
    .eq("id", productId)
    .maybeSingle();

  if (productError || !product) return null;

  const [{ data: category }, { data: images }] = await Promise.all([
    supabase.from("categories").select("*").eq("id", product.category_id).maybeSingle(),
    supabase
      .from("product_images")
      .select("*")
      .eq("product_id", productId)
      .order("display_order", { ascending: true }),
  ]);

  return { product, category: category ?? null, images: images ?? [] };
}

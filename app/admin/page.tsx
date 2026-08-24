import { createClient } from "@/lib/supabase/server";
import { AdminCatalogueManager } from "@/components/admin/AdminCatalogueManager";
import type { CategoryRow, ProductRow, ProductImageRow } from "@/types/database";

export default async function AdminHomePage() {
  const supabase = await createClient();

  const [{ data: categories }, { data: products }, { data: images }] = await Promise.all([
    supabase.from("categories").select("*").order("display_order", { ascending: true }),
    supabase.from("products").select("*").order("display_order", { ascending: true }),
    supabase.from("product_images").select("*").order("display_order", { ascending: true }),
  ]);

  return (
    <AdminCatalogueManager
      initialCategories={(categories ?? []) as CategoryRow[]}
      initialProducts={(products ?? []) as ProductRow[]}
      initialImages={(images ?? []) as ProductImageRow[]}
    />
  );
}

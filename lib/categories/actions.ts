"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getServerSession } from "@/lib/supabase/server";
import { categoryNameSchema } from "@/lib/validation/schemas";
import { uniqueSlug } from "@/lib/utils/slugify";

export type ActionResult = { error?: string; success?: boolean };

async function requireAdmin() {
  const user = await getServerSession();
  if (!user) return { error: "Session expirée. Veuillez vous reconnecter." } as const;
  return { user } as const;
}

export async function createCategoryAction(name: string): Promise<ActionResult> {
  const auth = await requireAdmin();
  if ("error" in auth) return auth;

  const parsedName = categoryNameSchema.safeParse(name);
  if (!parsedName.success) {
    return { error: parsedName.error.issues[0]?.message ?? "Nom invalide." };
  }

  const supabase = await createClient();

  const { data: existingCategories } = await supabase.from("categories").select("slug, display_order");
  const existingSlugs = new Set((existingCategories ?? []).map((c) => c.slug));
  const slug = uniqueSlug(parsedName.data, existingSlugs);
  const maxOrder = (existingCategories ?? []).reduce((max, c) => Math.max(max, c.display_order), -1);

  const { error } = await supabase.from("categories").insert({
    name: parsedName.data,
    slug,
    display_order: maxOrder + 1,
    is_visible: true,
  });

  if (error) return { error: "Échec de la création de la catégorie." };

  revalidatePath("/admin");
  revalidatePath("/catalogue");
  revalidatePath("/");
  return { success: true };
}

export async function renameCategoryAction(categoryId: string, name: string): Promise<ActionResult> {
  const auth = await requireAdmin();
  if ("error" in auth) return auth;

  const parsedName = categoryNameSchema.safeParse(name);
  if (!parsedName.success) {
    return { error: parsedName.error.issues[0]?.message ?? "Nom invalide." };
  }

  const supabase = await createClient();

  const { data: existingCategories } = await supabase
    .from("categories")
    .select("id, slug")
    .neq("id", categoryId);
  const existingSlugs = new Set((existingCategories ?? []).map((c) => c.slug));
  const slug = uniqueSlug(parsedName.data, existingSlugs);

  const { error } = await supabase
    .from("categories")
    .update({ name: parsedName.data, slug })
    .eq("id", categoryId);

  if (error) return { error: "Échec du renommage." };

  revalidatePath("/admin");
  revalidatePath("/catalogue");
  revalidatePath("/");
  return { success: true };
}

export async function toggleCategoryVisibilityAction(
  categoryId: string,
  isVisible: boolean
): Promise<ActionResult> {
  const auth = await requireAdmin();
  if ("error" in auth) return auth;

  const supabase = await createClient();
  const { error } = await supabase
    .from("categories")
    .update({ is_visible: isVisible })
    .eq("id", categoryId);

  if (error) return { error: "Échec de la mise à jour de la visibilité." };

  revalidatePath("/admin");
  revalidatePath("/catalogue");
  revalidatePath("/");
  return { success: true };
}

export async function reorderCategoriesAction(orderedIds: string[]): Promise<ActionResult> {
  const auth = await requireAdmin();
  if ("error" in auth) return auth;

  const supabase = await createClient();

  const updates = orderedIds.map((id, index) =>
    supabase.from("categories").update({ display_order: index }).eq("id", id)
  );
  const results = await Promise.all(updates);
  const failed = results.find((r) => r.error);
  if (failed) return { error: "Échec de la réorganisation." };

  revalidatePath("/admin");
  revalidatePath("/catalogue");
  revalidatePath("/");
  return { success: true };
}

export async function deleteCategoryAction(categoryId: string): Promise<ActionResult> {
  const auth = await requireAdmin();
  if ("error" in auth) return auth;

  const supabase = await createClient();

  const { count } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("category_id", categoryId);

  if (count && count > 0) {
    return {
      error:
        "Cette catégorie contient encore des articles. Déplacez ou supprimez-les avant de supprimer la catégorie.",
    };
  }

  const { error } = await supabase.from("categories").delete().eq("id", categoryId);
  if (error) return { error: "Échec de la suppression." };

  revalidatePath("/admin");
  revalidatePath("/catalogue");
  revalidatePath("/");
  return { success: true };
}

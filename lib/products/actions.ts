"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getServerSession } from "@/lib/supabase/server";
import { productNoteSchema } from "@/lib/validation/schemas";

export type ActionResult = { error?: string; success?: boolean };

async function requireAdmin() {
  const user = await getServerSession();
  if (!user) return { error: "Session expirée. Veuillez vous reconnecter." } as const;
  return { user } as const;
}

function revalidatePublicPaths() {
  revalidatePath("/admin");
  revalidatePath("/catalogue");
  revalidatePath("/");
}

export async function updateProductNoteAction(productId: string, note: string): Promise<ActionResult> {
  const auth = await requireAdmin();
  if ("error" in auth) return auth;

  const parsed = productNoteSchema.safeParse(note);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Note invalide." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .update({ note: parsed.data || null })
    .eq("id", productId);

  if (error) return { error: "Échec de la mise à jour de la note." };

  revalidatePublicPaths();
  return { success: true };
}

export async function setFeaturedAction(productId: string, isFeatured: boolean): Promise<ActionResult> {
  const auth = await requireAdmin();
  if ("error" in auth) return auth;

  const supabase = await createClient();

  if (isFeatured) {
    const { data: maxRow } = await supabase
      .from("products")
      .select("featured_order")
      .eq("is_featured", true)
      .order("featured_order", { ascending: false })
      .limit(1)
      .maybeSingle();

    const nextOrder = (maxRow?.featured_order ?? -1) + 1;
    const { error } = await supabase
      .from("products")
      .update({ is_featured: true, featured_order: nextOrder })
      .eq("id", productId);
    if (error) return { error: "Échec de la mise en avant." };
  } else {
    const { error } = await supabase
      .from("products")
      .update({ is_featured: false, featured_order: null })
      .eq("id", productId);
    if (error) return { error: "Échec du retrait de la mise en avant." };
  }

  revalidatePublicPaths();
  return { success: true };
}

export async function reorderFeaturedAction(orderedProductIds: string[]): Promise<ActionResult> {
  const auth = await requireAdmin();
  if ("error" in auth) return auth;

  const supabase = await createClient();
  const updates = orderedProductIds.map((id, index) =>
    supabase.from("products").update({ featured_order: index }).eq("id", id)
  );
  const results = await Promise.all(updates);
  if (results.find((r) => r.error)) return { error: "Échec de la réorganisation." };

  revalidatePublicPaths();
  return { success: true };
}

export async function reorderProductsAction(
  categoryId: string,
  orderedProductIds: string[]
): Promise<ActionResult> {
  const auth = await requireAdmin();
  if ("error" in auth) return auth;

  const supabase = await createClient();
  const updates = orderedProductIds.map((id, index) =>
    supabase
      .from("products")
      .update({ display_order: index })
      .eq("id", id)
      .eq("category_id", categoryId)
  );
  const results = await Promise.all(updates);
  if (results.find((r) => r.error)) return { error: "Échec de la réorganisation." };

  revalidatePublicPaths();
  return { success: true };
}

export async function moveProductsAction(
  productIds: string[],
  targetCategoryId: string
): Promise<ActionResult> {
  const auth = await requireAdmin();
  if ("error" in auth) return auth;

  if (productIds.length === 0) return { error: "Aucun article sélectionné." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .update({ category_id: targetCategoryId })
    .in("id", productIds);

  if (error) return { error: "Échec du déplacement." };

  revalidatePublicPaths();
  return { success: true };
}

async function deleteProductStorageFiles(productId: string) {
  const admin = createAdminClient();

  const { data: galleryFiles } = await admin.storage
    .from("products")
    .list(`${productId}/gallery`);

  const pathsToRemove: string[] = [`${productId}/main.webp`];
  if (galleryFiles) {
    pathsToRemove.push(...galleryFiles.map((f) => `${productId}/gallery/${f.name}`));
  }

  // Suppression au mieux : on ne bloque pas la suppression des lignes DB si
  // le nettoyage Storage échoue partiellement, mais on journalise l'erreur.
  const { error } = await admin.storage.from("products").remove(pathsToRemove);
  if (error) {
    console.error(`Nettoyage Storage partiel pour le produit ${productId}:`, error.message);
  }
}

export async function deleteProductsAction(productIds: string[]): Promise<ActionResult> {
  const auth = await requireAdmin();
  if ("error" in auth) return auth;

  if (productIds.length === 0) return { error: "Aucun article sélectionné." };

  const supabase = await createClient();

  // Supprime d'abord les fichiers Storage (photo principale + galerie) pour
  // éviter les fichiers orphelins, puis les enregistrements DB (product_images
  // est en cascade via la contrainte FK).
  await Promise.all(productIds.map((id) => deleteProductStorageFiles(id)));

  const { error } = await supabase.from("products").delete().in("id", productIds);
  if (error) return { error: "Échec de la suppression." };

  revalidatePublicPaths();
  return { success: true };
}

export async function deleteGalleryImageAction(
  productId: string,
  imageId: string,
  imagePath: string
): Promise<ActionResult> {
  const auth = await requireAdmin();
  if ("error" in auth) return auth;

  const supabase = await createClient();
  const admin = createAdminClient();

  const { error: removeError } = await admin.storage.from("products").remove([imagePath]);
  if (removeError) {
    console.error(`Échec suppression Storage image ${imagePath}:`, removeError.message);
  }

  const { error } = await supabase
    .from("product_images")
    .delete()
    .eq("id", imageId)
    .eq("product_id", productId);

  if (error) return { error: "Échec de la suppression de la photo." };

  revalidatePublicPaths();
  return { success: true };
}

export async function reorderGalleryAction(
  productId: string,
  orderedImageIds: string[]
): Promise<ActionResult> {
  const auth = await requireAdmin();
  if ("error" in auth) return auth;

  const supabase = await createClient();
  const updates = orderedImageIds.map((id, index) =>
    supabase
      .from("product_images")
      .update({ display_order: index })
      .eq("id", id)
      .eq("product_id", productId)
  );
  const results = await Promise.all(updates);
  if (results.find((r) => r.error)) return { error: "Échec de la réorganisation." };

  revalidatePublicPaths();
  return { success: true };
}

import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { StoreSettingsRow } from "@/types/database";

/**
 * Récupère la configuration unique de la boutique, ou null si la
 * configuration initiale n'a pas encore été effectuée.
 */
export async function getStoreSettings(): Promise<StoreSettingsRow | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("store_settings")
    .select("*")
    .eq("singleton", true)
    .maybeSingle();

  if (error) {
    console.error("Erreur lors de la récupération de la configuration boutique:", error.message);
    return null;
  }

  return data as StoreSettingsRow | null;
}

export async function isStoreConfigured(): Promise<boolean> {
  const settings = await getStoreSettings();
  return settings !== null;
}

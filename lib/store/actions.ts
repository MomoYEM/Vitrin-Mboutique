"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { getServerSession } from "@/lib/supabase/server";
import { storeSettingsSchema } from "@/lib/validation/schemas";
import { processLogoImage, isAcceptedImageType, MAX_UPLOAD_BYTES } from "@/lib/images/process";
import { logoImagePath } from "@/lib/images/filename";
import { isValidWhatsappNumber } from "@/lib/whatsapp/sanitizeNumber";
import type { SocialLinks } from "@/types/database";

export type SaveStoreSettingsState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

export async function saveStoreSettingsAction(
  _prevState: SaveStoreSettingsState,
  formData: FormData
): Promise<SaveStoreSettingsState> {
  try {
    return await doSaveStoreSettings(formData);
  } catch (err) {
    // Filet de sécurité : toute exception imprévue (client Supabase non
    // configuré, erreur réseau, etc.) doit se traduire par un message
    // affiché dans le formulaire, jamais par un plantage de l'application.
    console.error("[CONFIG] Erreur inattendue lors de l'enregistrement:", err);
    return { error: "Une erreur inattendue est survenue. Veuillez réessayer." };
  }
}

async function doSaveStoreSettings(formData: FormData): Promise<SaveStoreSettingsState> {
  const user = await getServerSession();
  if (!user) {
    return { error: "Session expirée. Veuillez vous reconnecter." };
  }

  const socialLinks: SocialLinks = {
    instagram: String(formData.get("social_instagram") ?? "").trim() || undefined,
    facebook: String(formData.get("social_facebook") ?? "").trim() || undefined,
    tiktok: String(formData.get("social_tiktok") ?? "").trim() || undefined,
    whatsappChannel: String(formData.get("social_whatsapp_channel") ?? "").trim() || undefined,
  };

  const raw = {
    store_name: String(formData.get("store_name") ?? ""),
    welcome_text: String(formData.get("welcome_text") ?? ""),
    whatsapp_number: String(formData.get("whatsapp_number") ?? ""),
    primary_color: String(formData.get("primary_color") ?? "#111111"),
    secondary_color: String(formData.get("secondary_color") ?? ""),
    accent_color: String(formData.get("accent_color") ?? ""),
    address: String(formData.get("address") ?? ""),
    currency: String(formData.get("currency") ?? ""),
    order_button_text: String(formData.get("order_button_text") ?? "Commander sur WhatsApp"),
    show_featured_section: formData.get("show_featured_section") === "on",
    social_links: socialLinks,
  };

  const parsed = storeSettingsSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { error: "Veuillez corriger les champs indiqués.", fieldErrors };
  }

  if (!isValidWhatsappNumber(parsed.data.whatsapp_number)) {
    return {
      error: "Numéro WhatsApp invalide.",
      fieldErrors: { whatsapp_number: "Format invalide (indicatif + numéro, chiffres uniquement)." },
    };
  }

  // La session admin est vérifiée en début d'action (getServerSession).
  // Toutes les écritures passent ensuite par le client service_role : le
  // client basé sur les cookies n'est pas reconnu comme `authenticated` par
  // PostgREST ici, ce qui faisait échouer l'enregistrement (RLS, code 42501)
  // et donc, entre autres, le changement de logo.
  const admin = createAdminClient();

  // Récupère la config existante (au plus une ligne, contrainte singleton)
  const { data: existing } = await admin
    .from("store_settings")
    .select("id, logo_url, logo_path")
    .eq("singleton", true)
    .maybeSingle();

  let logoUrl = existing?.logo_url ?? null;
  let logoPath = existing?.logo_path ?? null;

  const logoFile = formData.get("logo");
  if (logoFile instanceof File && logoFile.size > 0) {
    if (logoFile.size > MAX_UPLOAD_BYTES) {
      return { error: "Le logo dépasse la taille maximale autorisée." };
    }
    if (!isAcceptedImageType(logoFile.type)) {
      return { error: "Format de logo non pris en charge (JPEG, PNG, WebP ou HEIC attendu)." };
    }

    try {
      const arrayBuffer = await logoFile.arrayBuffer();
      const processed = await processLogoImage(Buffer.from(arrayBuffer));
      const path = logoImagePath();

      const { error: uploadError } = await admin.storage
        .from("store-assets")
        .upload(path, processed.buffer, {
          contentType: processed.contentType,
          upsert: false,
        });

      if (uploadError) {
        console.error("[LOGO] Échec upload Storage:", uploadError.message, uploadError);
        return { error: "Échec de l'envoi du logo. Veuillez réessayer." };
      }

      // Supprime l'ancien logo une fois le nouveau envoyé avec succès.
      if (logoPath) {
        await admin.storage.from("store-assets").remove([logoPath]);
      }

      const { data: publicUrlData } = admin.storage.from("store-assets").getPublicUrl(path);
      logoUrl = publicUrlData.publicUrl;
      logoPath = path;
    } catch (err) {
      console.error("[LOGO] Erreur de traitement de l'image:", err);
      return { error: "Le fichier fourni n'est pas une image valide." };
    }
  }

  const payload = {
    singleton: true as const,
    store_name: parsed.data.store_name,
    welcome_text: parsed.data.welcome_text || null,
    whatsapp_number: parsed.data.whatsapp_number,
    primary_color: parsed.data.primary_color,
    secondary_color: parsed.data.secondary_color || null,
    accent_color: parsed.data.accent_color || null,
    address: parsed.data.address || null,
    currency: parsed.data.currency || null,
    order_button_text: parsed.data.order_button_text,
    show_featured_section: parsed.data.show_featured_section,
    social_links: parsed.data.social_links,
    logo_url: logoUrl,
    logo_path: logoPath,
  };

  const { error: upsertError } = existing
    ? await admin.from("store_settings").update(payload).eq("id", existing.id)
    : await admin.from("store_settings").insert(payload);

  if (upsertError) {
    console.error(
      "[CONFIG] Échec enregistrement store_settings:",
      upsertError.message,
      `code=${upsertError.code}`,
      `details=${upsertError.details}`
    );
    return { error: "Échec de l'enregistrement. Veuillez réessayer." };
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin");

  return { success: true };
}

"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { saveStoreSettingsAction } from "@/lib/store/actions";
import type { StoreSettingsRow } from "@/types/database";
import { Input, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export function StoreSettingsForm({
  settings,
  isOnboarding,
}: {
  settings: StoreSettingsRow | null;
  isOnboarding: boolean;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [state, formAction, pending] = useActionState(saveStoreSettingsAction, {});
  const [logoPreview, setLogoPreview] = useState<string | null>(settings?.logo_url ?? null);

  async function handleSubmit(formData: FormData) {
    const result = await formAction(formData);
    return result;
  }

  // Effectué une seule fois par soumission réussie (pas à chaque rendu) :
  // `state.success` reste `true` tant que useActionState ne reçoit pas une
  // nouvelle soumission, donc naviguer/afficher un toast pendant le rendu
  // (plutôt que dans cet effet) provoquait une boucle de redirection.
  useEffect(() => {
    if (!state.success) return;
    showToast(
      isOnboarding ? "Boutique configurée avec succès !" : "Configuration enregistrée.",
      "success"
    );
    if (isOnboarding) {
      router.push("/admin");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- ne doit se déclencher que sur un nouveau `state`
  }, [state]);

  return (
    <form action={handleSubmit} className="flex flex-col gap-6">
      {state.error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {state.error}
        </p>
      )}

      <section className="flex flex-col gap-4 rounded-xl border border-[var(--sand-line)] bg-[var(--surface)] p-5 shadow-sm">
        <h2 className="font-display text-sm font-semibold text-[var(--ink)]">Identité</h2>
        <Input
          label="Nom de la boutique"
          name="store_name"
          defaultValue={settings?.store_name ?? ""}
          required
          error={state.fieldErrors?.store_name}
        />
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-[var(--ink-soft)]">Logo</span>
          <div className="flex items-center gap-4">
            {logoPreview ? (
              // eslint-disable-next-line @next/next/no-img-element -- prévisualisation locale avant upload
              <img
                src={logoPreview}
                alt="Aperçu du logo"
                className="h-16 w-16 shrink-0 rounded-lg border border-[var(--sand-line)] object-cover"
              />
            ) : (
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-dashed border-[var(--sand-line)] text-xs text-[var(--muted)]">
                Aucun
              </span>
            )}
            <div className="flex min-w-0 flex-col gap-1">
              <label
                htmlFor="logo"
                className="inline-flex w-fit cursor-pointer items-center rounded-full border border-[var(--sand-line)] px-4 py-2 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--store-accent)] hover:text-[var(--store-accent)]"
              >
                {logoPreview ? "Changer le logo" : "Choisir un logo"}
              </label>
              <input
                id="logo"
                name="logo"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setLogoPreview(URL.createObjectURL(file));
                }}
                className="sr-only"
              />
              <p className="text-xs text-[var(--muted)]">
                Carré de préférence. JPEG, PNG, WebP ou HEIC, 15 Mo max. L&apos;image est
                automatiquement redimensionnée à 512 px.
              </p>
            </div>
          </div>
        </div>
        <Textarea
          label="Texte de présentation"
          name="welcome_text"
          rows={3}
          maxLength={500}
          defaultValue={settings?.welcome_text ?? ""}
          hint="Une courte présentation affichée sur la page d'accueil."
        />
      </section>

      <section className="flex flex-col gap-4 rounded-xl border border-[var(--sand-line)] bg-[var(--surface)] p-5 shadow-sm">
        <h2 className="font-display text-sm font-semibold text-[var(--ink)]">WhatsApp</h2>
        <Input
          label="Numéro WhatsApp"
          name="whatsapp_number"
          defaultValue={settings?.whatsapp_number ?? ""}
          placeholder="+509 1234 5678"
          hint="Indicatif international requis. Les espaces et symboles sont acceptés."
          required
          error={state.fieldErrors?.whatsapp_number}
        />
        <Input
          label="Texte du bouton de commande"
          name="order_button_text"
          defaultValue={settings?.order_button_text ?? "Commander sur WhatsApp"}
          required
          error={state.fieldErrors?.order_button_text}
        />
      </section>

      <section className="flex flex-col gap-4 rounded-xl border border-[var(--sand-line)] bg-[var(--surface)] p-5 shadow-sm">
        <h2 className="font-display text-sm font-semibold text-[var(--ink)]">Apparence</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="primary_color" className="text-sm font-medium text-[var(--ink-soft)]">
              Couleur principale
            </label>
            <input
              id="primary_color"
              name="primary_color"
              type="color"
              defaultValue={settings?.primary_color ?? "#111111"}
              className="h-11 w-full cursor-pointer rounded-lg border border-[var(--sand-line)]"
            />
            <p className="text-xs text-[var(--muted)]">
              Ambiance générale du site, boutons, filtres actifs, bouton WhatsApp
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="secondary_color" className="text-sm font-medium text-[var(--ink-soft)]">
              Couleur secondaire
            </label>
            <input
              id="secondary_color"
              name="secondary_color"
              type="color"
              defaultValue={settings?.secondary_color ?? "#6b7280"}
              className="h-11 w-full cursor-pointer rounded-lg border border-[var(--sand-line)]"
            />
            <p className="text-xs text-[var(--muted)]">
              Badge « En avant », mises en évidence
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="accent_color" className="text-sm font-medium text-[var(--ink-soft)]">
              Couleur d&apos;accent
            </label>
            <input
              id="accent_color"
              name="accent_color"
              type="color"
              defaultValue={settings?.accent_color ?? "#b45309"}
              className="h-11 w-full cursor-pointer rounded-lg border border-[var(--sand-line)]"
            />
            <p className="text-xs text-[var(--muted)]">
              Liens, focus, petites touches de couleur
            </p>
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-[var(--ink-soft)]">
          <input
            type="checkbox"
            name="show_featured_section"
            defaultChecked={settings?.show_featured_section ?? true}
            className="h-4 w-4 rounded border-[var(--sand-line)]"
          />
          Afficher la section des articles mis en avant sur l&apos;accueil
        </label>
      </section>

      <section className="flex flex-col gap-4 rounded-xl border border-[var(--sand-line)] bg-[var(--surface)] p-5 shadow-sm">
        <h2 className="font-display text-sm font-semibold text-[var(--ink)]">
          Informations complémentaires (facultatif)
        </h2>
        <Input label="Adresse" name="address" defaultValue={settings?.address ?? ""} />
        <Input
          label="Devise"
          name="currency"
          defaultValue={settings?.currency ?? ""}
          placeholder="HTG, USD..."
        />
        <Input
          label="Instagram"
          name="social_instagram"
          type="url"
          defaultValue={settings?.social_links?.instagram ?? ""}
          placeholder="https://instagram.com/..."
        />
        <Input
          label="Facebook"
          name="social_facebook"
          type="url"
          defaultValue={settings?.social_links?.facebook ?? ""}
          placeholder="https://facebook.com/..."
        />
        <Input
          label="TikTok"
          name="social_tiktok"
          type="url"
          defaultValue={settings?.social_links?.tiktok ?? ""}
          placeholder="https://tiktok.com/@..."
        />
      </section>

      <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto sm:self-start">
        {pending ? "Enregistrement..." : isOnboarding ? "Créer ma boutique" : "Enregistrer"}
      </Button>
    </form>
  );
}

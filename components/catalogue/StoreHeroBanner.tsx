import type { StoreSettingsRow } from "@/types/database";

/**
 * Ligne de présentation discrète affichée sous le header, sur l'accueil
 * uniquement. Le logo et le nom de la boutique vivent déjà dans le Header
 * sticky (components/layout/Header.tsx) : ce bandeau ne les répète pas,
 * il apporte seulement le contexte (présentation, adresse).
 */
export function StoreHeroBanner({ settings }: { settings: StoreSettingsRow }) {
  if (!settings.welcome_text && !settings.address) return null;

  return (
    <section
      className="border-b border-[var(--sand-line)]"
      style={{ backgroundColor: "color-mix(in srgb, var(--store-secondary) 10%, var(--paper))" }}
    >
      <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
        {settings.welcome_text && (
          <p className="max-w-xl text-sm text-[var(--ink-soft)] sm:text-base">
            {settings.welcome_text}
          </p>
        )}
        {settings.address && (
          <p className="mt-1 text-xs text-[var(--muted)]">📍 {settings.address}</p>
        )}
      </div>
    </section>
  );
}

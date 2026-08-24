import { getStoreSettings } from "@/lib/store/settings";
import { StoreSettingsForm } from "@/components/admin/StoreSettingsForm";

export default async function AdminConfigurationPage({
  searchParams,
}: {
  searchParams: Promise<{ onboarding?: string }>;
}) {
  const { onboarding } = await searchParams;
  const settings = await getStoreSettings();
  const isOnboarding = onboarding === "1" || !settings;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-semibold text-[var(--ink)]">
          {isOnboarding ? "Bienvenue sur Vitrin" : "Configuration de la boutique"}
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          {isOnboarding
            ? "Avant de commencer, configurez les informations essentielles de votre boutique."
            : "Modifiez les informations et l'apparence de votre boutique."}
        </p>
      </div>

      <StoreSettingsForm settings={settings} isOnboarding={isOnboarding} />
    </div>
  );
}

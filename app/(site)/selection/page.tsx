import type { Metadata } from "next";
import { getStoreSettings } from "@/lib/store/settings";
import { SelectionView } from "@/components/selection/SelectionView";

export const metadata: Metadata = {
  title: "Ma sélection",
};

export default async function SelectionPage() {
  const settings = await getStoreSettings();

  return (
    <main className="mx-auto max-w-3xl animate-fade-in px-4 py-8 sm:px-6">
      <h1 className="mb-6 font-display text-2xl font-semibold text-[var(--ink)] sm:text-3xl">
        Ma sélection
      </h1>
      <SelectionView
        storeName={settings?.store_name ?? "Vitrin"}
        whatsappNumber={settings?.whatsapp_number ?? ""}
        orderButtonText={settings?.order_button_text ?? "Commander sur WhatsApp"}
      />
    </main>
  );
}

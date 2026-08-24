import { getStoreSettings } from "@/lib/store/settings";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FloatingWhatsappBar } from "@/components/selection/FloatingWhatsappBar";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getStoreSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <Header settings={settings} />
      {/* pb-24 réserve l'espace occupé par la barre WhatsApp flottante
          quand elle est visible, pour qu'elle ne recouvre jamais le
          dernier rang de produits ou le footer. */}
      <div className="flex-1 pb-24">{children}</div>
      <Footer settings={settings} />
      {settings && <FloatingWhatsappBar orderButtonText={settings.order_button_text} />}
    </div>
  );
}

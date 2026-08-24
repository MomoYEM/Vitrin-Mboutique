import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import { getStoreSettings } from "@/lib/store/settings";
import { readableTextColor } from "@/lib/utils/color";
import { deriveLightPalette, deriveDarkPalette } from "@/lib/utils/theme";
import { SelectionProvider } from "@/providers/SelectionProvider";
import { ToastProvider } from "@/components/ui/Toast";

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStoreSettings();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  if (!settings) {
    return {
      title: "Vitrin",
      description: "Montrez vos produits. Recevez vos commandes sur WhatsApp.",
      metadataBase: new URL(siteUrl),
    };
  }

  const title = settings.store_name;
  const description =
    settings.welcome_text || "Montrez vos produits. Recevez vos commandes sur WhatsApp.";

  return {
    title: { default: title, template: `%s — ${title}` },
    description,
    metadataBase: new URL(siteUrl),
    openGraph: {
      title,
      description,
      images: settings.logo_url ? [{ url: settings.logo_url }] : undefined,
      type: "website",
    },
    icons: settings.logo_url ? { icon: settings.logo_url } : undefined,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getStoreSettings();
  const primaryColor = settings?.primary_color ?? "#111111";
  const secondaryColor = settings?.secondary_color ?? "#6b7280";
  const accentColor = settings?.accent_color ?? "#b45309";

  // Toute la palette de neutres (fonds, cartes, bordures, texte) est
  // dérivée de la teinte de la couleur principale : deux boutiques avec
  // des couleurs de marque différentes ont une ambiance visuelle
  // distincte, pas seulement un bouton de couleur différente sur un
  // design identique. Voir lib/utils/theme.ts pour le détail du calcul.
  const light = deriveLightPalette(primaryColor);
  const dark = deriveDarkPalette(primaryColor);

  return (
    <html
      lang="fr"
      className={`${fraunces.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--paper)] font-body text-[var(--ink)]">
        <style>{`
        :root {
          --store-primary: ${primaryColor};
          --store-primary-foreground: ${readableTextColor(primaryColor)};
          --store-secondary: ${secondaryColor};
          --store-secondary-foreground: ${readableTextColor(secondaryColor)};
          --store-accent: ${accentColor};
          --store-accent-foreground: ${readableTextColor(accentColor)};

          --paper: ${light.paper};
          --surface: ${light.surface};
          --sand: ${light.sand};
          --sand-line: ${light.sandLine};
          --ink: ${light.ink};
          --ink-soft: ${light.inkSoft};
          --muted: ${light.muted};
        }
        @media (prefers-color-scheme: dark) {
          :root {
            --paper: ${dark.paper};
            --surface: ${dark.surface};
            --sand: ${dark.sand};
            --sand-line: ${dark.sandLine};
            --ink: ${dark.ink};
            --ink-soft: ${dark.inkSoft};
            --muted: ${dark.muted};
          }
        }
        `}</style>
        <ToastProvider>
          <SelectionProvider>{children}</SelectionProvider>
        </ToastProvider>
      </body>
    </html>
  );
}

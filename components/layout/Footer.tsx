import type { StoreSettingsRow } from "@/types/database";
import { InstagramIcon, FacebookIcon, TikTokIcon, WhatsappIcon } from "./SocialIcons";

const SOCIAL_ICONS: Record<string, { icon: React.ReactNode; label: string }> = {
  instagram: { icon: <InstagramIcon />, label: "Instagram" },
  facebook: { icon: <FacebookIcon />, label: "Facebook" },
  tiktok: { icon: <TikTokIcon />, label: "TikTok" },
  whatsappChannel: { icon: <WhatsappIcon />, label: "Chaîne WhatsApp" },
};

export function Footer({ settings }: { settings: StoreSettingsRow | null }) {
  if (!settings) return null;

  const socialEntries = Object.entries(settings.social_links ?? {}).filter(([, url]) => url);

  return (
    <footer
      className="mt-auto border-t border-[var(--sand-line)]"
      style={{ backgroundColor: "color-mix(in srgb, var(--store-secondary) 8%, var(--paper))" }}
    >
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-2 text-sm text-[var(--ink-soft)]">
          <p className="font-display font-medium text-[var(--ink)]">{settings.store_name}</p>
          {settings.address && <p>{settings.address}</p>}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--sand-line)] pt-4">
          {socialEntries.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {socialEntries.map(([key, url]) => {
                const social = SOCIAL_ICONS[key];
                if (!social) return null;
                return (
                  <a
                    key={key}
                    href={url as string}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    title={social.label}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--sand-line)] text-[var(--ink-soft)] transition-colors hover:border-[var(--store-accent)] hover:text-[var(--store-accent)]"
                  >
                    {social.icon}
                  </a>
                );
              })}
            </div>
          ) : (
            <span />
          )}

          <p className="shrink-0 text-xs text-[var(--muted)]">Propulsé par Vitrin</p>
        </div>
      </div>
    </footer>
  );
}

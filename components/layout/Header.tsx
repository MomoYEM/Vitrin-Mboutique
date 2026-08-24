import Link from "next/link";
import Image from "next/image";
import type { StoreSettingsRow } from "@/types/database";
import { SelectionButton } from "@/components/selection/SelectionButton";
import { buildWhatsappLink, buildWhatsappMessage } from "@/lib/whatsapp/buildMessage";

export function Header({ settings }: { settings: StoreSettingsRow | null }) {
  const storeName = settings?.store_name ?? "Vitrin";
  const whatsappLink = settings
    ? buildWhatsappLink(settings.whatsapp_number, buildWhatsappMessage([]))
    : null;

  return (
    <header
      className="sticky top-0 z-30 border-b-[3px] bg-[var(--paper)]/95 backdrop-blur-sm"
      style={{ borderBottomColor: "var(--store-secondary)" }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          {settings?.logo_url ? (
            <Image
              src={settings.logo_url}
              alt={storeName}
              width={32}
              height={32}
              className="h-8 w-8 shrink-0 rounded-lg object-cover"
            />
          ) : (
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold"
              style={{
                backgroundColor: "var(--store-primary)",
                color: "var(--store-primary-foreground)",
              }}
            >
              {storeName.charAt(0).toUpperCase()}
            </span>
          )}
          <span className="truncate font-display text-lg font-semibold text-[var(--ink)]">
            {storeName}
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-2">
          {whatsappLink && (
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium shadow-sm transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "var(--store-primary)",
                color: "var(--store-primary-foreground)",
              }}
              aria-label="Contacter la boutique sur WhatsApp"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.13h-.01c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.18 8.18 0 0 1-1.25-4.36c0-4.53 3.69-8.22 8.23-8.22a8.18 8.18 0 0 1 5.82 2.41 8.18 8.18 0 0 1 2.41 5.82c0 4.53-3.7 8.21-8.21 8.21Zm4.51-6.16c-.25-.12-1.46-.72-1.68-.8-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.96-.14.16-.29.18-.53.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.23-1.46-1.37-1.7-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.43-.06-.12-.56-1.35-.77-1.85-.2-.48-.4-.42-.56-.43-.14 0-.31-.01-.47-.01-.16 0-.43.06-.66.31-.23.24-.86.85-.86 2.07s.89 2.4 1.01 2.56c.12.16 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.55.1.47-.07 1.46-.6 1.67-1.18.2-.58.2-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z" />
              </svg>
              <span className="hidden sm:inline">Contacter</span>
            </a>
          )}
          <SelectionButton />
        </div>
      </div>
    </header>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSelection } from "@/providers/SelectionProvider";

/**
 * Élément signature du thème "Boutique de poche" : une barre toujours
 * accessible en bas d'écran dès qu'un article est sélectionné.
 *
 * Elle renvoie vers /selection plutôt que d'ouvrir WhatsApp directement :
 * la page sélection propose d'abord de partager l'image récapitulative,
 * puis d'ouvrir WhatsApp — sauter cette étape depuis la barre flottante
 * privait le visiteur de ce choix.
 *
 * Elle se masque sur /selection elle-même, qui a déjà son propre bouton
 * de commande en bas de page (éviter la redondance de deux boutons
 * identiques visibles en même temps).
 */
export function FloatingWhatsappBar({
  orderButtonText,
}: {
  orderButtonText: string;
}) {
  const { count } = useSelection();
  const pathname = usePathname();

  if (count === 0 || pathname === "/selection") return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex sm:justify-center">
      <Link
        href="/selection"
        className="mx-auto flex w-full max-w-md items-center justify-between gap-3 rounded-2xl px-4 py-3 shadow-[0_8px_30px_rgba(34,27,23,0.25)] transition-opacity hover:opacity-95"
        style={{
          backgroundColor: "var(--store-primary)",
          color: "var(--store-primary-foreground)",
        }}
      >
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium opacity-90">
            {count} article{count > 1 ? "s" : ""} sélectionné{count > 1 ? "s" : ""}
          </span>
          <span className="block truncate text-xs opacity-75">Voir la sélection</span>
        </span>

        <span className="shrink-0 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur-sm">
          💬 {orderButtonText}
        </span>
      </Link>
    </div>
  );
}

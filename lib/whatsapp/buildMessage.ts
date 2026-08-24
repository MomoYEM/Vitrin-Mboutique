import type { SelectedProduct } from "@/types/domain";
import { sanitizeWhatsappNumber } from "./sanitizeNumber";

/**
 * Construit le message WhatsApp récapitulant la sélection du visiteur.
 * Format : une ligne par article avec catégorie + identifiant court.
 */
export function buildWhatsappMessage(items: SelectedProduct[]): string {
  if (items.length === 0) {
    return "Bonjour, je suis intéressé(e) par vos produits.";
  }

  const lines = items.map((item, index) => {
    const label = `${item.categoryName} — Article ${item.shortId}`;
    return `${index + 1}. ${label}`;
  });

  return [
    "Bonjour, je suis intéressé(e) par ces articles de votre catalogue Vitrin :",
    "",
    ...lines,
    "",
    "Pouvez-vous me confirmer leur disponibilité et les détails ?",
  ].join("\n");
}

/**
 * Construit le lien wa.me complet à partir du numéro configuré et du
 * message. Retourne null si le numéro configuré est invalide.
 */
export function buildWhatsappLink(
  whatsappNumber: string,
  message: string
): string | null {
  const number = sanitizeWhatsappNumber(whatsappNumber);
  if (!number) return null;

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

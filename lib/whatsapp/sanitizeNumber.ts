/**
 * Nettoie un numéro WhatsApp pour l'URL wa.me : retire espaces, tirets,
 * parenthèses et le symbole "+", conserve l'indicatif international.
 * Retourne null si le résultat n'est pas un numéro plausible.
 */
export function sanitizeWhatsappNumber(raw: string): string | null {
  const cleaned = raw.replace(/[\s\-()+.]/g, "");

  // Doit être uniquement des chiffres, longueur raisonnable pour un numéro
  // international (entre 8 et 15 chiffres selon la norme E.164).
  if (!/^\d{8,15}$/.test(cleaned)) {
    return null;
  }

  return cleaned;
}

export function isValidWhatsappNumber(raw: string): boolean {
  return sanitizeWhatsappNumber(raw) !== null;
}

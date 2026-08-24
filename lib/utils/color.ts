/**
 * Détermine si un texte blanc ou noir offre un meilleur contraste sur une
 * couleur de fond donnée (formule de luminance relative simplifiée, WCAG).
 */
export function readableTextColor(hexColor: string): "#ffffff" | "#000000" {
  const hex = hexColor.replace("#", "");
  const normalized =
    hex.length === 3
      ? hex
          .split("")
          .map((c) => c + c)
          .join("")
      : hex;

  const r = parseInt(normalized.slice(0, 2), 16) || 0;
  const g = parseInt(normalized.slice(2, 4), 16) || 0;
  const b = parseInt(normalized.slice(4, 6), 16) || 0;

  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? "#000000" : "#ffffff";
}

/**
 * Dérive une palette de neutres complète à partir de la couleur principale
 * de la boutique, pour que chaque installation Vitrin ait une ambiance
 * visuelle distincte plutôt qu'un simple bouton coloré sur un design
 * identique partout.
 *
 * Principe (même technique que Stripe/Linear/Radix) : on ne touche jamais à
 * la structure de luminosité/saturation des neutres — le fond reste très
 * clair, le texte reste très sombre, la lisibilité est donc garantie quelle
 * que soit la couleur choisie par le commerçant. Seule la TEINTE (hue) des
 * neutres est reprise de la couleur de marque ; la saturation des neutres
 * reste volontairement basse (6-14%) même si la couleur de marque est très
 * saturée (ex: rose fluo), pour éviter tout fond agressif ou illisible.
 */

type Hsl = { h: number; s: number; l: number };

function hexToHsl(hex: string): Hsl {
  const normalized = hex.replace("#", "");
  const full =
    normalized.length === 3
      ? normalized
          .split("")
          .map((c) => c + c)
          .join("")
      : normalized;

  const r = (parseInt(full.slice(0, 2), 16) || 0) / 255;
  const g = (parseInt(full.slice(2, 4), 16) || 0) / 255;
  const b = (parseInt(full.slice(4, 6), 16) || 0) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;
  if (delta !== 0) {
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
    h *= 60;
    if (h < 0) h += 360;
  }

  const l = (max + min) / 2;
  const s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));

  return { h, s: s * 100, l: l * 100 };
}

function hsl(h: number, s: number, l: number): string {
  return `hsl(${h.toFixed(1)} ${s.toFixed(1)}% ${l.toFixed(1)}%)`;
}

export type DerivedPalette = {
  paper: string;
  surface: string;
  sand: string;
  sandLine: string;
  ink: string;
  inkSoft: string;
  muted: string;
};

/**
 * Palette claire (mode jour) dérivée du hue de la couleur de marque.
 * Les valeurs de S/L sont calées sur la palette "Boutique de poche"
 * d'origine (voir historique de app/globals.css) pour garder la même
 * ambiance chaude et le même niveau de contraste.
 */
export function deriveLightPalette(primaryHex: string): DerivedPalette {
  const { h } = hexToHsl(primaryHex);

  return {
    paper: hsl(h, 12, 99),
    surface: hsl(h, 8, 100),
    sand: hsl(h, 22, 91),
    sandLine: hsl(h, 24, 86),
    ink: hsl(h, 14, 12),
    inkSoft: hsl(h, 10, 27),
    muted: hsl(h, 8, 52),
  };
}

/** Équivalent sombre, calé sur les valeurs actuelles de globals.css. */
export function deriveDarkPalette(primaryHex: string): DerivedPalette {
  const { h } = hexToHsl(primaryHex);

  return {
    paper: hsl(h, 14, 8),
    surface: hsl(h, 10, 11),
    sand: hsl(h, 10, 14),
    sandLine: hsl(h, 12, 19),
    ink: hsl(h, 18, 94),
    inkSoft: hsl(h, 12, 82),
    muted: hsl(h, 8, 58),
  };
}

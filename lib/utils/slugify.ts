/**
 * Transforme un nom de catégorie en slug URL-safe.
 * "Robes Longues" -> "robes-longues"
 * "Été 2026 !!" -> "ete-2026"
 */
export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // retire les accents
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Génère un slug unique en ajoutant un suffixe numérique si nécessaire.
 * `existingSlugs` doit contenir les slugs déjà utilisés (hors l'élément en cours d'édition).
 */
export function uniqueSlug(base: string, existingSlugs: Set<string>): string {
  const root = slugify(base) || "categorie";
  if (!existingSlugs.has(root)) return root;

  let counter = 2;
  let candidate = `${root}-${counter}`;
  while (existingSlugs.has(candidate)) {
    counter += 1;
    candidate = `${root}-${counter}`;
  }
  return candidate;
}

import { randomUUID } from "crypto";

/**
 * Génère des chemins de stockage sécurisés, indépendants du nom de fichier
 * fourni par l'utilisateur (jamais de nom de fichier original utilisé
 * directement) et indépendants du nom de la catégorie (voir section 11 du
 * cahier des charges : un article déplacé ne doit pas exiger de déplacer
 * physiquement ses fichiers).
 *
 * Ces chemins sont relatifs à l'intérieur du bucket "products" (voir
 * supabase/migrations/0009_storage.sql) : ne pas préfixer par "products/"
 * ici, sinon l'URL publique générée contient le nom du bucket en double
 * (ex: .../object/public/products/products/{id}/main.webp).
 */
export function mainImagePath(productId: string): string {
  return `${productId}/main.webp`;
}

export function galleryImagePath(productId: string): string {
  return `${productId}/gallery/${randomUUID()}.webp`;
}

export function logoImagePath(): string {
  return `logo/${randomUUID()}.webp`;
}

import "server-only";

import sharp from "sharp";

export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
] as const;

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 Mo par fichier source

const MAIN_IMAGE_MAX_WIDTH = 1600;
const GALLERY_IMAGE_MAX_WIDTH = 1600;
const WEBP_QUALITY = 82;

export type ProcessedImage = {
  buffer: Uint8Array;
  contentType: "image/webp";
  width: number;
  height: number;
};

/**
 * Redimensionne, corrige l'orientation EXIF et convertit une image en WebP.
 * Ne dégrade pas excessivement la qualité (qualité 82, sans upscale).
 *
 * Le résultat est recopié dans un Uint8Array autonome : les Buffer renvoyés
 * par sharp peuvent partager un ArrayBuffer de pool interne, que le client
 * Supabase Storage rejette avec "ArrayBuffer: SharedArrayBuffer is not
 * allowed." lors de l'envoi (visible seulement au-delà d'une certaine
 * taille, quand Node recourt au pool).
 */
export async function processUploadedImage(
  input: Buffer,
  options?: { maxWidth?: number }
): Promise<ProcessedImage> {
  const maxWidth = options?.maxWidth ?? MAIN_IMAGE_MAX_WIDTH;

  const pipeline = sharp(input)
    .rotate() // applique l'orientation EXIF puis la retire
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality: WEBP_QUALITY });

  const buffer = await pipeline.toBuffer();
  const metadata = await sharp(buffer).metadata();

  const detached = new Uint8Array(buffer.byteLength);
  detached.set(buffer);

  return {
    buffer: detached,
    contentType: "image/webp",
    width: metadata.width ?? maxWidth,
    height: metadata.height ?? 0,
  };
}

export async function processGalleryImage(input: Buffer): Promise<ProcessedImage> {
  return processUploadedImage(input, { maxWidth: GALLERY_IMAGE_MAX_WIDTH });
}

export async function processLogoImage(input: Buffer): Promise<ProcessedImage> {
  return processUploadedImage(input, { maxWidth: 512 });
}

export function isAcceptedImageType(mimeType: string): boolean {
  return (ACCEPTED_IMAGE_TYPES as readonly string[]).includes(mimeType);
}

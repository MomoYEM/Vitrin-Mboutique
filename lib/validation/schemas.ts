import { z } from "zod";

// Couleur hexadécimale (#fff ou #ffffff)
const hexColor = z
  .string()
  .trim()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Couleur invalide (ex: #111111)");

export const socialLinksSchema = z.object({
  instagram: z.string().trim().url("URL Instagram invalide").optional().or(z.literal("")),
  facebook: z.string().trim().url("URL Facebook invalide").optional().or(z.literal("")),
  tiktok: z.string().trim().url("URL TikTok invalide").optional().or(z.literal("")),
  whatsappChannel: z
    .string()
    .trim()
    .url("URL de chaîne WhatsApp invalide")
    .optional()
    .or(z.literal("")),
});

export const storeSettingsSchema = z.object({
  store_name: z
    .string()
    .trim()
    .min(1, "Le nom de la boutique est obligatoire")
    .max(120, "120 caractères maximum"),
  welcome_text: z.string().trim().max(500, "500 caractères maximum").optional().or(z.literal("")),
  whatsapp_number: z
    .string()
    .trim()
    .min(6, "Numéro WhatsApp invalide")
    .max(20, "Numéro WhatsApp invalide"),
  primary_color: hexColor,
  secondary_color: hexColor.optional().or(z.literal("")),
  accent_color: hexColor.optional().or(z.literal("")),
  address: z.string().trim().max(250, "250 caractères maximum").optional().or(z.literal("")),
  currency: z.string().trim().max(10, "10 caractères maximum").optional().or(z.literal("")),
  order_button_text: z
    .string()
    .trim()
    .min(1, "Le texte du bouton est obligatoire")
    .max(60, "60 caractères maximum"),
  show_featured_section: z.boolean(),
  social_links: socialLinksSchema,
});

export type StoreSettingsInput = z.infer<typeof storeSettingsSchema>;

export const categoryNameSchema = z
  .string()
  .trim()
  .min(1, "Le nom de la catégorie est obligatoire")
  .max(80, "80 caractères maximum");

export const productNoteSchema = z
  .string()
  .trim()
  .max(1000, "1000 caractères maximum")
  .optional()
  .or(z.literal(""));

export const uuidSchema = z.string().uuid("Identifiant invalide");

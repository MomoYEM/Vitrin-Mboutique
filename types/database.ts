// Vitrin — Types correspondant au schéma Supabase (supabase/migrations/*.sql).
// Tenus à jour manuellement en synchronisation avec les migrations.

export type SocialLinks = {
  instagram?: string;
  facebook?: string;
  tiktok?: string;
  whatsappChannel?: string;
};

export type StoreSettingsRow = {
  id: string;
  singleton: boolean;
  store_name: string;
  logo_url: string | null;
  logo_path: string | null;
  welcome_text: string | null;
  whatsapp_number: string;
  primary_color: string;
  secondary_color: string | null;
  accent_color: string | null;
  address: string | null;
  social_links: SocialLinks;
  currency: string | null;
  order_button_text: string;
  show_featured_section: boolean;
  created_at: string;
  updated_at: string;
};

export type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  display_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
};

export type ProductRow = {
  id: string;
  category_id: string;
  main_image_url: string;
  main_image_path: string;
  note: string | null;
  is_featured: boolean;
  featured_order: number | null;
  display_order: number;
  created_at: string;
  updated_at: string;
};

export type ProductImageRow = {
  id: string;
  product_id: string;
  image_url: string;
  image_path: string;
  display_order: number;
  created_at: string;
};

export type ProductWithRelations = ProductRow & {
  category: Pick<CategoryRow, "id" | "name" | "slug"> | null;
  images: ProductImageRow[];
};

// Forme exacte attendue par @supabase/postgrest-js (GenericTable /
// GenericSchema) : chaque table doit inclure Row / Insert / Update /
// Relationships, et le schéma doit inclure Tables / Views / Functions,
// même vides. Sans cela, le client typé retombe silencieusement sur
// `never` pour toutes les opérations (voir types/common/common.ts du
// package pour la définition de référence).
export type Database = {
  public: {
    Tables: {
      store_settings: {
        Row: StoreSettingsRow;
        Insert: Partial<StoreSettingsRow> &
          Pick<StoreSettingsRow, "store_name" | "whatsapp_number">;
        Update: Partial<StoreSettingsRow>;
        Relationships: [];
      };
      categories: {
        Row: CategoryRow;
        Insert: Partial<CategoryRow> & Pick<CategoryRow, "name" | "slug">;
        Update: Partial<CategoryRow>;
        Relationships: [];
      };
      products: {
        Row: ProductRow;
        Insert: Partial<ProductRow> &
          Pick<ProductRow, "category_id" | "main_image_url" | "main_image_path">;
        Update: Partial<ProductRow>;
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      product_images: {
        Row: ProductImageRow;
        Insert: Partial<ProductImageRow> &
          Pick<ProductImageRow, "product_id" | "image_url" | "image_path">;
        Update: Partial<ProductImageRow>;
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};

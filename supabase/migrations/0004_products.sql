-- Vitrin — Table products
-- Un "produit" est avant tout une image. Aucun champ métier (nom, prix,
-- référence, stock) n'est obligatoire : la seule information textuelle est
-- la note libre facultative, limitée à 1000 caractères.

create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references categories(id) on delete restrict,
  main_image_url text not null,
  main_image_path text not null,
  note text check (char_length(note) <= 1000),
  is_featured boolean not null default false,
  featured_order integer,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table products is
  'Articles du catalogue. Un article = une photo principale + note facultative.';
comment on column products.note is
  'Note libre facultative (prix, tailles, couleurs, disponibilité...). Texte brut, jamais interprété comme HTML.';

-- category_id référence "on delete restrict" : on empêche la suppression
-- d'une catégorie tant qu'elle contient des articles (section 16.2 du cahier
-- des charges : la suppression d'une catégorie non vide doit être bloquée).

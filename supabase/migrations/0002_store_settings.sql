-- Vitrin — Table store_settings
-- Contient la configuration de LA boutique de cette installation.
-- Une seule installation = une seule boutique : cette table ne doit jamais
-- contenir plus d'une ligne. On l'impose avec une colonne "singleton" fixe
-- contrainte à une valeur unique (norme habituelle pour un "singleton table"
-- en PostgreSQL, plus simple et plus fiable qu'un trigger de comptage).

create table if not exists store_settings (
  id uuid primary key default gen_random_uuid(),
  singleton boolean not null default true,
  store_name text not null,
  logo_url text,
  logo_path text,
  welcome_text text,
  whatsapp_number text not null,
  primary_color text not null default '#111111',
  secondary_color text,
  address text,
  social_links jsonb not null default '{}'::jsonb,
  currency text,
  order_button_text text not null default 'Commander sur WhatsApp',
  show_featured_section boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint store_settings_singleton_unique unique (singleton),
  constraint store_settings_singleton_true check (singleton = true)
);

comment on table store_settings is
  'Configuration unique de la boutique. Une seule ligne autorisée (contrainte singleton).';

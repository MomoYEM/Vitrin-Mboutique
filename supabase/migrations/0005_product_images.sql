-- Vitrin — Table product_images
-- Photos supplémentaires d'un article. Ne deviennent jamais des articles
-- séparés : elles sont uniquement rattachées à un product existant.

create table if not exists product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  image_url text not null,
  image_path text not null,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

comment on table product_images is 'Photos supplémentaires associées à un article.';

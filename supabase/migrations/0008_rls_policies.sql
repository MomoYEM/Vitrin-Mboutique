-- Vitrin — Row Level Security
--
-- Règle générale : les visiteurs anonymes peuvent uniquement LIRE les
-- données publiques (config boutique, catégories visibles, articles, photos
-- supplémentaires). Toute écriture (création, modification, suppression)
-- est réservée aux utilisateurs authentifiés Supabase (l'unique
-- administrateur de cette installation — il n'existe qu'un seul rôle admin,
-- donc "authenticated" suffit comme critère, sans table de rôles).

alter table store_settings enable row level security;
alter table categories enable row level security;
alter table products enable row level security;
alter table product_images enable row level security;

-- store_settings ---------------------------------------------------------

drop policy if exists "store_settings_public_read" on store_settings;
create policy "store_settings_public_read"
  on store_settings for select
  to anon, authenticated
  using (true);

drop policy if exists "store_settings_admin_insert" on store_settings;
create policy "store_settings_admin_insert"
  on store_settings for insert
  to authenticated
  with check (true);

drop policy if exists "store_settings_admin_update" on store_settings;
create policy "store_settings_admin_update"
  on store_settings for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "store_settings_admin_delete" on store_settings;
create policy "store_settings_admin_delete"
  on store_settings for delete
  to authenticated
  using (true);

-- categories ---------------------------------------------------------------
-- Le visiteur ne voit que les catégories visibles. L'administrateur (via une
-- session authentifiée) voit tout, y compris les catégories masquées, afin
-- de pouvoir les gérer dans l'interface d'administration.

drop policy if exists "categories_public_read_visible" on categories;
create policy "categories_public_read_visible"
  on categories for select
  to anon
  using (is_visible = true);

drop policy if exists "categories_admin_read_all" on categories;
create policy "categories_admin_read_all"
  on categories for select
  to authenticated
  using (true);

drop policy if exists "categories_admin_insert" on categories;
create policy "categories_admin_insert"
  on categories for insert
  to authenticated
  with check (true);

drop policy if exists "categories_admin_update" on categories;
create policy "categories_admin_update"
  on categories for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "categories_admin_delete" on categories;
create policy "categories_admin_delete"
  on categories for delete
  to authenticated
  using (true);

-- products -------------------------------------------------------------
-- Le visiteur ne voit que les articles dont la catégorie est visible.
-- L'administrateur voit tous les articles.

drop policy if exists "products_public_read" on products;
create policy "products_public_read"
  on products for select
  to anon
  using (
    exists (
      select 1 from categories c
      where c.id = products.category_id
        and c.is_visible = true
    )
  );

drop policy if exists "products_admin_read_all" on products;
create policy "products_admin_read_all"
  on products for select
  to authenticated
  using (true);

drop policy if exists "products_admin_insert" on products;
create policy "products_admin_insert"
  on products for insert
  to authenticated
  with check (true);

drop policy if exists "products_admin_update" on products;
create policy "products_admin_update"
  on products for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "products_admin_delete" on products;
create policy "products_admin_delete"
  on products for delete
  to authenticated
  using (true);

-- product_images ----------------------------------------------------------

drop policy if exists "product_images_public_read" on product_images;
create policy "product_images_public_read"
  on product_images for select
  to anon
  using (
    exists (
      select 1 from products p
      join categories c on c.id = p.category_id
      where p.id = product_images.product_id
        and c.is_visible = true
    )
  );

drop policy if exists "product_images_admin_read_all" on product_images;
create policy "product_images_admin_read_all"
  on product_images for select
  to authenticated
  using (true);

drop policy if exists "product_images_admin_insert" on product_images;
create policy "product_images_admin_insert"
  on product_images for insert
  to authenticated
  with check (true);

drop policy if exists "product_images_admin_update" on product_images;
create policy "product_images_admin_update"
  on product_images for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "product_images_admin_delete" on product_images;
create policy "product_images_admin_delete"
  on product_images for delete
  to authenticated
  using (true);

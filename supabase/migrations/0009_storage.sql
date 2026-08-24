-- Vitrin — Buckets Storage et politiques
--
-- Deux buckets :
--   store-assets : logo de la boutique et images générales
--   products     : photos principales et photos supplémentaires des articles
--
-- Lecture publique (le catalogue doit être visible sans authentification),
-- écriture/modification/suppression réservées aux utilisateurs authentifiés.

insert into storage.buckets (id, name, public)
values ('store-assets', 'store-assets', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('products', 'products', true)
on conflict (id) do nothing;

-- Lecture publique des deux buckets ----------------------------------------

drop policy if exists "store_assets_public_read" on storage.objects;
create policy "store_assets_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'store-assets');

drop policy if exists "products_public_read" on storage.objects;
create policy "products_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'products');

-- Écriture réservée aux administrateurs authentifiés -----------------------

drop policy if exists "store_assets_admin_insert" on storage.objects;
create policy "store_assets_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'store-assets');

drop policy if exists "store_assets_admin_update" on storage.objects;
create policy "store_assets_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'store-assets')
  with check (bucket_id = 'store-assets');

drop policy if exists "store_assets_admin_delete" on storage.objects;
create policy "store_assets_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'store-assets');

drop policy if exists "products_admin_insert" on storage.objects;
create policy "products_admin_insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'products');

drop policy if exists "products_admin_update" on storage.objects;
create policy "products_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'products')
  with check (bucket_id = 'products');

drop policy if exists "products_admin_delete" on storage.objects;
create policy "products_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'products');

-- Vitrin — Trigger générique de mise à jour de updated_at

create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_updated_at on store_settings;
create trigger set_updated_at
  before update on store_settings
  for each row
  execute function set_updated_at();

drop trigger if exists set_updated_at on categories;
create trigger set_updated_at
  before update on categories
  for each row
  execute function set_updated_at();

drop trigger if exists set_updated_at on products;
create trigger set_updated_at
  before update on products
  for each row
  execute function set_updated_at();

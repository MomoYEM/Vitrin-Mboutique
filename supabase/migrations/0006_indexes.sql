-- Vitrin — Index

create index if not exists products_category_id_idx
  on products(category_id);

create index if not exists products_featured_idx
  on products(is_featured, featured_order);

create index if not exists products_display_order_idx
  on products(category_id, display_order);

create index if not exists categories_display_order_idx
  on categories(display_order);

create index if not exists categories_slug_idx
  on categories(slug);

create index if not exists product_images_product_id_idx
  on product_images(product_id, display_order);

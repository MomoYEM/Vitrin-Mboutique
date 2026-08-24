-- Vitrin — Données d'exemple facultatives
--
-- Ce fichier n'est PAS exécuté automatiquement par les migrations.
-- Il sert uniquement à vérifier rapidement qu'une nouvelle installation
-- fonctionne, ou comme point de départ pour un nouveau client.
--
-- Exécution manuelle (après les migrations) :
--   supabase db execute -f supabase/seed.sql
-- ou via l'éditeur SQL du dashboard Supabase.
--
-- La configuration de la boutique (store_settings) N'EST PAS incluse ici :
-- elle doit être créée par l'administrateur via l'écran de configuration
-- initiale de l'application (voir section 9 du cahier des charges), pas par
-- un script SQL, car elle inclut l'upload du logo.

insert into categories (name, slug, display_order, is_visible)
values
  ('Nouveautés', 'nouveautes', 0, true),
  ('Bientôt disponible', 'bientot-disponible', 1, true)
on conflict (slug) do nothing;

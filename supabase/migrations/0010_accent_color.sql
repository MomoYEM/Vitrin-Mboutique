-- Vitrin — Ajout d'une troisième couleur de marque configurable.
-- primary : actions (boutons, pills actives, barre WhatsApp)
-- secondary : statuts (badge "En avant")
-- accent : détails (liens actifs, focus, petites touches de couleur)

alter table store_settings
  add column if not exists accent_color text;

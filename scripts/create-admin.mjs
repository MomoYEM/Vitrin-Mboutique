#!/usr/bin/env node
/**
 * Vitrin — Création du compte administrateur.
 *
 * Vitrin n'a volontairement aucune page d'inscription publique (voir
 * section 8 du cahier des charges) : le compte administrateur unique de
 * cette installation doit être créé soit depuis le dashboard Supabase
 * (Authentication > Users > Add user), soit avec ce script.
 *
 * Utilisation :
 *   NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... \
 *     node scripts/create-admin.mjs admin@example.com "mot-de-passe-solide"
 *
 * Ou, si un fichier .env.local existe déjà à la racine, chargez-le avant :
 *   node --env-file=.env.local scripts/create-admin.mjs admin@example.com "mot-de-passe-solide"
 */

import { createClient } from "@supabase/supabase-js";

const [, , email, password] = process.argv;

if (!email || !password) {
  console.error("Usage: node scripts/create-admin.mjs <email> <mot-de-passe>");
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey) {
  console.error(
    "Variables manquantes : NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY doivent être définies dans l'environnement."
  );
  process.exit(1);
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data, error } = await supabase.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
});

if (error) {
  console.error("Échec de la création du compte administrateur :", error.message);
  process.exit(1);
}

console.log(`Compte administrateur créé avec succès : ${data.user.email} (${data.user.id})`);

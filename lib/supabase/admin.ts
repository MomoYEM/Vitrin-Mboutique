import "server-only";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

/**
 * Client Supabase avec la clé "service_role" — contourne toutes les
 * politiques RLS. Réservé aux Route Handlers / Server Actions qui ont DÉJÀ
 * vérifié la session admin côté serveur (voir lib/supabase/server.ts).
 *
 * `import "server-only"` fait échouer le build si ce module est jamais
 * importé, même indirectement, dans un Client Component.
 *
 * Ne jamais exposer ce client ou sa clé au navigateur.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY ou NEXT_PUBLIC_SUPABASE_URL manquant côté serveur."
    );
  }

  return createSupabaseClient<Database>(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

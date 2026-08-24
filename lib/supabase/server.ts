import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database";

/**
 * Client Supabase pour Server Components, Server Actions et Route Handlers.
 * Lit/écrit la session via les cookies Next.js. `cookies()` est
 * asynchrone (Next.js 16) : ce client doit donc être `await`é à l'appel.
 *
 * Utilise la clé publique "anon" + la session de l'utilisateur : les
 * politiques RLS s'appliquent normalement (contrairement au client admin).
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Appelé depuis un Server Component : cookies() y est en
            // lecture seule. Sans effet si le proxy (middleware) rafraîchit
            // déjà la session à chaque requête — voir proxy.ts.
          }
        },
      },
    }
  );
}

/**
 * Récupère la session admin courante côté serveur, ou `null`.
 * À utiliser pour protéger toute opération sensible : ne jamais faire
 * confiance uniquement à un contrôle côté client.
 */
export async function getServerSession() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

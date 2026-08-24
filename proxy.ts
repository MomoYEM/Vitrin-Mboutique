import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

// Renommé de middleware.ts vers proxy.ts (Next.js 16). Voir
// lib/supabase/proxy.ts pour la logique de rafraîchissement de session et
// de protection des routes /admin/*.
export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Exécute sur toutes les routes sauf les assets statiques et
     * l'optimisation d'images, pour éviter de bloquer inutilement le
     * chargement de CSS/JS/images.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|gif|ico)$).*)",
  ],
};

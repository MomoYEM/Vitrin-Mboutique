import type { NextConfig } from "next";

// Autorise l'optimisation d'images pour les fichiers hébergés sur le
// Storage Supabase de cette installation. Le sous-domaine du projet
// Supabase varie selon le client (une installation = un projet Supabase
// indépendant), donc on autorise tout hôte *.supabase.co plutôt qu'un
// domaine fixe. Voir supabase/migrations/0009_storage.sql pour les buckets.
const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;

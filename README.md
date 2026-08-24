# Vitrin

**Montrez vos produits. Recevez vos commandes sur WhatsApp.**

Vitrin est un catalogue numérique administrable qui permet à un commerçant de présenter ses produits par catégories et de recevoir les sélections de ses clients directement sur WhatsApp.

Vitrin n'est **pas** une marketplace, **pas** une plateforme e-commerce complète et **pas** un logiciel de gestion commerciale. C'est une vitrine numérique indépendante avec commande par WhatsApp : le commerçant présente ses articles, le visiteur les sélectionne, la conversation et la commande continuent sur WhatsApp. Aucune commande n'est enregistrée dans la base de données de l'application.

---

## Sommaire

1. [Fonctionnalités](#1-fonctionnalités)
2. [Technologies](#2-technologies)
3. [Prérequis](#3-prérequis)
4. [Installation locale](#4-installation-locale)
5. [Création du projet Supabase](#5-création-du-projet-supabase)
6. [Exécution des migrations](#6-exécution-des-migrations)
7. [Création des buckets Storage](#7-création-des-buckets-storage)
8. [Politiques RLS](#8-politiques-rls)
9. [Création de l'administrateur](#9-création-de-ladministrateur)
10. [Variables d'environnement](#10-variables-denvironnement)
11. [Lancement en développement](#11-lancement-en-développement)
12. [Build de production](#12-build-de-production)
13. [Déploiement sur Netlify](#13-déploiement-sur-netlify)
14. [Déploiement sur Vercel](#14-déploiement-sur-vercel)
15. [Personnaliser une nouvelle boutique](#15-personnaliser-une-nouvelle-boutique)
16. [Cloner le modèle pour un nouveau client](#16-cloner-le-modèle-pour-un-nouveau-client)
17. [Sauvegarde et restauration](#17-sauvegarde-et-restauration)
18. [Sécurité](#18-sécurité)
19. [Résolution des erreurs fréquentes](#19-résolution-des-erreurs-fréquentes)
20. [Checklist de livraison pour un nouveau client](#20-checklist-de-livraison-pour-un-nouveau-client)

---

## 1. Fonctionnalités

**Visiteur (sans compte) :**
accueil, catalogue filtrable par catégorie, page article (photo principale + photos supplémentaires + note libre), ajout/retrait d'articles à une sélection conservée dans le navigateur, envoi de la sélection sur WhatsApp, génération facultative d'une image récapitulative partageable.

**Administrateur (compte unique par installation) :**
connexion sécurisée, configuration de la boutique (nom, logo, couleurs, WhatsApp, réseaux sociaux...), gestion des catégories (créer, renommer, réorganiser, masquer, supprimer si vide), ajout de photos en masse (chaque photo principale = un nouvel article), édition de note, gestion des photos supplémentaires, mise en avant d'articles, déplacement entre catégories, sélection multiple et actions groupées, suppression avec nettoyage du stockage.

**Ce que Vitrin ne fait jamais :** stock, prix obligatoire, variantes structurées (tailles/couleurs en tables séparées), paiement en ligne, livraison intégrée, facture, statistiques de vente, CRM, compte visiteur, programme de fidélité, super-administrateur, tableau de bord multi-boutiques.

## 2. Technologies

- [Next.js](https://nextjs.org/) 16 (App Router, Turbopack) + React 19 + TypeScript strict
- Tailwind CSS 4
- [Supabase](https://supabase.com/) : PostgreSQL, Authentication, Storage
- Zod pour la validation des données
- `sharp` pour le traitement d'images côté serveur (redimensionnement, conversion WebP, correction EXIF)

Tout le projet (frontend, logique serveur, accès Supabase) vit dans ce seul dépôt Next.js — pas de backend séparé.

> **Note technique** : ce projet a été initialisé avec Next.js 16, qui renomme `middleware.ts` en `proxy.ts` et rend les API `cookies()`/`params`/`searchParams` entièrement asynchrones. Si vous mettez à jour Next.js, consultez le guide de migration officiel avant de modifier `proxy.ts` ou les fichiers `lib/supabase/*`.

## 3. Prérequis

- Node.js 20.9 ou supérieur
- npm 10 ou supérieur
- Un compte [Supabase](https://supabase.com/) (gratuit pour démarrer)
- Un compte [Netlify](https://www.netlify.com/) ou [Vercel](https://vercel.com/) pour le déploiement
- Le [Supabase CLI](https://supabase.com/docs/guides/cli) (recommandé pour exécuter les migrations) ou simplement l'éditeur SQL du dashboard Supabase

## 4. Installation locale

```bash
git clone <url-de-votre-dépôt> vitrin
cd vitrin
npm install
cp .env.example .env.local
```

Renseignez ensuite `.env.local` (voir [section 10](#10-variables-denvironnement)) une fois votre projet Supabase créé.

## 5. Création du projet Supabase

1. Rendez-vous sur [supabase.com](https://supabase.com/) et créez un nouveau projet.
2. Notez l'URL du projet et les clés API (`Project Settings` → `API`) :
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (⚠️ secrète, jamais côté client)

Chaque installation Vitrin doit avoir **son propre** projet Supabase indépendant — voir [section 15](#15-personnaliser-une-nouvelle-boutique).

## 6. Exécution des migrations

Les migrations SQL se trouvent dans `supabase/migrations/`, numérotées et à exécuter dans l'ordre :

| Fichier | Contenu |
|---|---|
| `0001_extensions.sql` | Extension `pgcrypto` (UUID) |
| `0002_store_settings.sql` | Table de configuration boutique (singleton) |
| `0003_categories.sql` | Table des catégories |
| `0004_products.sql` | Table des articles |
| `0005_product_images.sql` | Table des photos supplémentaires |
| `0006_indexes.sql` | Index de performance |
| `0007_triggers.sql` | Trigger `updated_at` |
| `0008_rls_policies.sql` | Politiques Row Level Security |
| `0009_storage.sql` | Buckets Storage + politiques |

**Option A — via le Supabase CLI (recommandé) :**

```bash
supabase link --project-ref <votre-project-ref>
supabase db push
```

**Option B — via le dashboard :**

Ouvrez `SQL Editor` dans le dashboard Supabase et exécutez chaque fichier de `supabase/migrations/` dans l'ordre numérique (copier-coller le contenu, exécuter, passer au suivant).

Un fichier `supabase/seed.sql` optionnel ajoute deux catégories d'exemple — à exécuter manuellement si utile pour tester rapidement une nouvelle installation.

## 7. Création des buckets Storage

La migration `0009_storage.sql` crée automatiquement les deux buckets nécessaires (`store-assets` et `products`) avec leurs politiques de lecture publique / écriture authentifiée. Si vous préférez les créer manuellement dans le dashboard (`Storage` → `New bucket`) :

- `store-assets` : bucket **public**, pour le logo de la boutique
- `products` : bucket **public**, pour les photos des articles

Dans ce cas, appliquez ensuite manuellement les politiques décrites dans `0009_storage.sql`.

## 8. Politiques RLS

Row Level Security est activé sur les quatre tables (`0008_rls_policies.sql`). Résumé :

- **Lecture publique (rôle `anon`)** : configuration boutique, catégories visibles, articles et photos des catégories visibles.
- **Écriture (rôle `authenticated`)** : toutes les opérations de création/modification/suppression. Comme il n'existe qu'un seul rôle administrateur par installation, être authentifié suffit — aucune table de rôles n'est nécessaire.

Ne désactivez jamais RLS sur ces tables : c'est le mécanisme de sécurité principal de l'application (voir [section 18](#18-sécurité)).

## 9. Création de l'administrateur

Vitrin n'a pas de page d'inscription publique. Deux façons de créer le compte administrateur :

**Option A — dashboard Supabase :**
`Authentication` → `Users` → `Add user` → renseignez email + mot de passe → cochez « Auto Confirm User ».

**Option B — script fourni :**

```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co \
SUPABASE_SERVICE_ROLE_KEY=eyJ... \
node scripts/create-admin.mjs admin@exemple.com "mot-de-passe-solide"
```

(ou `node --env-file=.env.local scripts/create-admin.mjs ...` si `.env.local` est déjà rempli.)

## 10. Variables d'environnement

Copiez `.env.example` vers `.env.local` et renseignez :

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

`SUPABASE_SERVICE_ROLE_KEY` contourne toutes les politiques RLS : elle n'est utilisée que côté serveur (Route Handlers protégés par une vérification de session) et ne doit **jamais** être exposée dans un composant client ni committée dans le dépôt.

## 11. Lancement en développement

```bash
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000). Connectez-vous sur `/admin/login` avec le compte créé en section 9 — vous serez automatiquement redirigé vers la configuration initiale si la boutique n'est pas encore configurée.

## 12. Build de production

```bash
npm run build
npm start
```

Le build échoue si TypeScript ou le lint relèvent une erreur bloquante — c'est voulu.

## 13. Déploiement sur Netlify

1. Connectez le dépôt à Netlify (`Add new site` → `Import an existing project`).
2. Le fichier `netlify.toml` fourni configure automatiquement `@netlify/plugin-nextjs`, requis pour que les Route Handlers (dont l'upload d'images utilisant `sharp`) tournent en fonctions Node.js plutôt qu'en Edge.
3. Renseignez les 4 variables d'environnement (section 10) dans `Site settings` → `Environment variables`, avec `NEXT_PUBLIC_SITE_URL` égal à l'URL Netlify finale (ou votre domaine personnalisé).
4. Déployez.

## 14. Déploiement sur Vercel

1. Importez le dépôt sur [vercel.com](https://vercel.com/new).
2. Next.js est détecté automatiquement (voir `vercel.json`), aucune configuration supplémentaire n'est nécessaire pour `sharp` (Vercel gère nativement le runtime Node des Route Handlers).
3. Renseignez les 4 variables d'environnement dans `Project Settings` → `Environment Variables`.
4. Déployez.

## 15. Personnaliser une nouvelle boutique

Vitrin est conçu pour que **chaque commerçant ait sa propre installation indépendante** : son propre dépôt, son propre projet Supabase, son propre déploiement, son propre domaine. Il n'existe aucun super-administrateur ni lien technique entre les installations.

Toute la personnalisation d'une boutique (nom, logo, couleurs, texte de présentation, numéro WhatsApp, réseaux sociaux, devise, adresse...) se fait **sans toucher au code**, via `/admin/configuration`.

## 16. Cloner le modèle pour un nouveau client

```bash
git clone <url-du-dépôt-modèle> vitrin-nom-du-client
cd vitrin-nom-du-client
rm -rf .git && git init
```

Puis suivez les sections 5 à 10 de ce README avec un **nouveau** projet Supabase dédié à ce client, et déployez sur un **nouveau** projet Netlify/Vercel. Voir la [checklist complète](#20-checklist-de-livraison-pour-un-nouveau-client) ci-dessous.

## 17. Sauvegarde et restauration

**Base de données** : utilisez les sauvegardes automatiques de Supabase (`Database` → `Backups`, disponible selon le plan), ou exportez manuellement :

```bash
supabase db dump --data-only -f backup.sql
```

**Fichiers (Storage)** : téléchargez les buckets `store-assets` et `products` depuis le dashboard Supabase, ou via l'API Storage / le CLI selon vos besoins d'automatisation.

**Restauration** : recréez un projet Supabase, réappliquez les migrations (section 6), réimportez le dump SQL puis les fichiers Storage.

## 18. Sécurité

- RLS activé sur toutes les tables ; le frontend n'est jamais la seule ligne de défense.
- Toute vérification de session administrateur se fait côté serveur (`lib/supabase/server.ts`, `proxy.ts`), jamais uniquement côté client.
- `SUPABASE_SERVICE_ROLE_KEY` n'est importée que dans des fichiers marqués `import "server-only"` — toute tentative d'import côté client fait échouer le build.
- Les notes d'articles sont toujours affichées comme texte brut (jamais interprétées comme HTML).
- Aucune inscription publique, aucun choix de rôle, aucune sélection de boutique après connexion.
- La sélection du visiteur ne quitte jamais son navigateur (`localStorage`) — rien n'est stocké côté serveur à son sujet.

## 19. Résolution des erreurs fréquentes

**« Cette boutique n'a pas encore été configurée »** : connectez-vous à `/admin/login` puis complétez `/admin/configuration`.

**Upload d'image qui échoue** : vérifiez le format (JPEG, PNG, WebP, HEIC/HEIF) et la taille (15 Mo max par fichier). Un échec sur un fichier n'annule pas les autres.

**« Numéro WhatsApp invalide »** : le numéro doit contenir l'indicatif international et uniquement des chiffres après nettoyage (espaces, tirets, parenthèses et `+` sont retirés automatiquement).

**Images qui ne s'affichent pas en développement/production** : vérifiez que `next.config.ts` autorise bien le domaine de votre projet Supabase (`*.supabase.co` par défaut — adaptez si vous utilisez un domaine personnalisé Supabase).

**Erreur 401 lors de la gestion du catalogue** : la session a expiré — reconnectez-vous sur `/admin/login`.

**Impossible de supprimer une catégorie** : elle contient encore des articles ; déplacez-les ou supprimez-les d'abord (suppression volontairement bloquée pour éviter les orphelins).

**`fetch failed` / `unable to get local issuer certificate` lors de `npm run dev` ou du script `create-admin.mjs`** : ceci arrive sur certaines machines d'entreprise dont le trafic HTTPS est intercepté par un proxy/antivirus avec un certificat que Node.js ne reconnaît pas (mais que Windows/curl reconnaissent). Corrigez en définissant `NODE_OPTIONS=--use-system-ca` (Node 22+) avant de lancer la commande, pour que Node utilise le magasin de certificats système plutôt que le sien :

```bash
# Windows (PowerShell)
$env:NODE_OPTIONS="--use-system-ca"; npm run dev

# macOS / Linux / Git Bash
NODE_OPTIONS="--use-system-ca" npm run dev
```

Ce correctif est spécifique à la machine locale (proxy d'entreprise) — il n'est **pas** nécessaire sur Netlify/Vercel en production.

## 20. Checklist de livraison pour un nouveau client

- [ ] Cloner le dépôt Vitrin
- [ ] Créer un nouveau dépôt Git pour le client
- [ ] Créer un nouveau projet Supabase dédié
- [ ] Exécuter les migrations (`supabase/migrations/`)
- [ ] Vérifier la création des buckets Storage (`store-assets`, `products`)
- [ ] Vérifier que les politiques RLS sont actives
- [ ] Créer le compte administrateur du client
- [ ] Créer le projet Netlify ou Vercel
- [ ] Renseigner les 4 variables d'environnement
- [ ] Déployer
- [ ] Connecter le domaine personnalisé du client
- [ ] Envoyer les identifiants de connexion au propriétaire
- [ ] Lui demander de réaliser la configuration initiale (`/admin/configuration`)
- [ ] Tester la création d'une catégorie
- [ ] Tester l'envoi d'une photo
- [ ] Tester l'ajout d'un article à la sélection (côté visiteur)
- [ ] Tester l'ouverture du lien WhatsApp depuis la sélection

Chaque client conserve une indépendance technique totale : aucune donnée, aucun accès et aucune dépendance de déploiement partagés avec une autre installation Vitrin.

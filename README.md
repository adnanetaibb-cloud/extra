# AGAFAY HAMDAN DESERT — site touristique + espace d'administration

Site web professionnel (public, multilingue FR/EN/AR avec RTL) et panneau d'administration complet
pour une entreprise d'activités touristiques dans le désert d'Agafay, près de Marrakech.

## Stack

- **Next.js 16 (App Router) + TypeScript + React 19**
- **Tailwind CSS v4** (design system sable / brun / noir / or)
- **PostgreSQL + Drizzle ORM** (base de données réelle et persistante)
- **Authentification maison côté serveur** : mot de passe hashé avec `scrypt`, cookie de session signé
  (HMAC-SHA256, `httpOnly`, `SameSite=Lax`, expiration 7 jours). Aucune dépendance externe, aucun mot de
  passe en clair, aucune fausse authentification.
- **Stockage d'images** : Supabase Storage si les variables sont renseignées, sinon disque local
  (`./public/uploads`) servi par Next.js.

## Démarrage

```bash
npm install
npx drizzle-kit push        # crée les 13 tables
npx tsx src/db/seed.ts      # contenu initial + compte administrateur
npm run build && npm start  # ou npm run dev
```

Réinitialiser le contenu (réservations, avis et messages sont conservés) :

```bash
npx tsx src/db/seed.ts --reset
```

## Variables d'environnement (`.env`)

| Variable | Obligatoire | Rôle |
| --- | --- | --- |
| `DATABASE_URL` | oui | Connexion PostgreSQL (ex. `postgresql://postgres:postgres@127.0.0.1:5432/app_db`) |
| `AUTH_SECRET` | recommandé | Secret de signature du cookie de session admin |
| `ADMIN_EMAIL` | oui | E-mail du compte administrateur (`iissma42@gmail.com`) |
| `ADMIN_PASSWORD` | oui | Mot de passe initial (défaut du seed : `Agafay@2025`) — **à changer dans Admin → Profil** |
| `ADMIN_NAME` | non | Nom affiché du compte |
| `NEXT_PUBLIC_SITE_URL` | recommandé | Utilisé par `sitemap.xml`, `robots.txt` et les balises Open Graph |
| `SUPABASE_URL` | non | Active Supabase Storage pour les images |
| `SUPABASE_SERVICE_ROLE_KEY` | non | Clé **serveur** Supabase (jamais exposée au navigateur) |
| `SUPABASE_STORAGE_BUCKET` | non | Bucket utilisé (défaut : `agafay`) |

> La base de données utilisée ici est le PostgreSQL local fourni par l'environnement (Drizzle ORM).
> Pour basculer sur Supabase, remplacez simplement `DATABASE_URL` par l'URL Supabase et renseignez les
> trois variables `SUPABASE_*` : le schéma et le code restent identiques.

## Accès administrateur

- URL : `/admin` (protégé — redirection vers `/admin/login` sans session valide)
- Identifiant : `iissma42@gmail.com`
- Mot de passe : valeur de `ADMIN_PASSWORD` (seed par défaut : `Agafay@2025`)

### Modules

| Module | URL | Fonctions |
| --- | --- | --- |
| Tableau de bord | `/admin` | Statistiques, alertes (prix manquants, carte non configurée…), dernières demandes |
| Réservations | `/admin/bookings` | Recherche, filtres par statut, détail client, changement de statut, note interne, contact WhatsApp, suppression |
| Activités | `/admin/activities` | CRUD illimité, prix MAD, durée, icône, photos multiples, mise en avant, publication, ordre |
| Forfaits | `/admin/packages` | CRUD illimité, prix + prix promo (remise calculée), badge, activités incluses, accueil, ordre |
| Restaurant & thé | `/admin/menu` | Plats (CRUD, prix, photo, catégorie) et catégories (CRUD, ordre) |
| Galerie | `/admin/gallery` | Upload multiple avec aperçu, titres/descriptions traduits, catégories, réorganisation |
| Avis clients | `/admin/reviews` | Modération (approuver/refuser), mise en avant, suppression |
| Page d'accueil | `/admin/home` | Bannière (titre, sous-titre, image), présentation, textes/titres/images de chaque section |
| FAQ | `/admin/faq` | Questions/réponses trilingues, ordre, publication |
| Boîte de réception | `/admin/messages` | Messages du formulaire de contact, lu/non lu, réponse e-mail, suppression |
| Paramètres | `/admin/settings` | Nom, WhatsApp, e-mail, localisation, carte Google Maps, logo, réseaux sociaux, SEO |
| Profil | `/admin/profile` | Nom/e-mail, changement de mot de passe, déconnexion |

Toutes les écritures passent par `/api/admin/*` qui **vérifie la session administrateur côté serveur**
(401 sinon). Les routes publiques n'exposent que le contenu actif (`active = true`) et les avis approuvés.

## Base de données (13 tables)

`admin_users`, `activities`, `packages`, `package_activities`, `food_categories`, `food_items`,
`gallery_images`, `bookings`, `customer_reviews`, `website_settings`, `contact_messages`,
`home_sections`, `faqs`.

Chaque table contient clés primaires, clés étrangères (`ON DELETE CASCADE`/`SET NULL`),
`created_at` / `updated_at` et des index sur les colonnes filtrées (`slug`, `active`, `status`,
`created_at`, `package_id`, `category_id`). Les contenus éditoriaux sont traduits en colonnes
`*_fr`, `*_en`, `*_ar` (l'arabe bascule automatiquement le site en RTL).

Schéma SQL appliqué par `npx drizzle-kit push` (définition dans `src/db/schema.ts`).

## Site public

`/` · `/about` · `/activities` · `/packages` · `/dining` · `/gallery` · `/contact` · `/booking`
+ `sitemap.xml`, `robots.txt`, `not-found`, données structurées JSON-LD (`TouristAttraction`, `FAQPage`).

- Sélecteur de langue FR / EN / AR (préférence conservée dans le cookie `ahd_locale`, RTL automatique).
- WhatsApp intégré partout : bouton flottant, menu, pied de page, chaque activité, chaque forfait,
  contact, réservation — messages pré-remplis et encodés (`https://wa.me/212626227796?text=…`).
- Réservation : validation, référence unique (`AHD-YYMMDD-XXXXX`), statut **en attente** par défaut,
  bouton « envoyer la demande sur WhatsApp » après validation.

## Choix éditoriaux assumés

Conformément au cahier des charges, **aucun prix réel, aucun avis client et aucune réservation n'ont
été inventés** : les prix sont `NULL` (le site affiche « Prix sur demande » tant que l'administrateur
ne les a pas définis), la liste des avis est vide et la table `bookings` ne contient que les vraies
demandes. De même, l'adresse exacte et l'URL d'intégration Google Maps sont à renseigner dans
`/admin/settings`.

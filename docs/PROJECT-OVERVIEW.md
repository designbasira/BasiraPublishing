# BasiraPublishing - Vue d'Ensemble Complète du Projet

> Version 3.0 | Dernière mise à jour : 2025-11-19

## Description

**BasiraPublishing** est une application SaaS de gestion et publication multi-plateformes de contenu sur les réseaux sociaux. Elle permet aux utilisateurs de connecter leurs comptes sociaux, créer du contenu, le publier sur plusieurs plateformes simultanément, et suivre les performances.

**URL Production** : https://basirapublishing.com
**Email contact** : contact@basirapublishing.com

---

## Stack Technique

### Frontend
| Technologie | Version | Usage |
|-------------|---------|-------|
| React | 18.3.1 | Framework UI |
| TypeScript | - | Typage statique |
| Vite | 6.3.5 | Build tool |
| React Router | 7.9.5 | Navigation SPA |
| Tailwind CSS | - | Styling utility-first |
| Radix UI | Divers | Composants UI accessibles (49 composants) |
| Lucide React | 0.487.0 | Icônes |
| i18next | 25.6.1 | Internationalisation (9 langues) |
| Recharts | 2.15.2 | Graphiques analytics |

### Backend
| Technologie | Usage |
|-------------|-------|
| Supabase | BaaS (Auth, Database, Storage) |
| PostgreSQL | Base de données (via Supabase) |
| Row Level Security | Sécurité niveau ligne |

### Déploiement
| Service | Usage |
|---------|-------|
| Vercel | Hébergement frontend |
| Supabase Cloud | Backend as a Service |

---

## Structure du Projet

```
BasiraPublishing/
├── src/
│   ├── api/                    # Clients API (Supabase, connexions)
│   ├── components/             # Composants React
│   │   ├── figma/              # Composants Figma
│   │   ├── landing/            # Composants landing page
│   │   └── ui/                 # Composants UI shadcn/radix (49)
│   ├── config/                 # Configuration (OAuth, company-info)
│   ├── constants/              # Constantes (plateformes sociales)
│   ├── hooks/                  # Hooks React personnalisés
│   ├── lib/                    # Bibliothèques (supabase, i18n)
│   ├── locales/                # Traductions (9 langues)
│   ├── pages/                  # Pages de l'application
│   │   └── legal/              # Pages légales
│   ├── services/               # Services métier
│   │   ├── analytics/          # Services analytics
│   │   ├── keywords/           # Service mots-clés
│   │   ├── oauth/              # Gestionnaire OAuth
│   │   └── publishers/         # Publishers par plateforme
│   ├── styles/                 # Styles globaux
│   ├── types/                  # Types TypeScript
│   ├── utils/                  # Utilitaires
│   └── validators/             # Validateurs d'input
├── supabase/                   # Migrations et configuration BDD
│   └── migrations/             # Scripts SQL de migration
├── config/                     # Configuration externe (Google OAuth)
├── public/                     # Assets statiques
├── docs/                       # Documentation
└── build/                      # Output de build
```

---

## Fonctionnalités Principales

### 1. Authentification
- Connexion via Supabase Auth
- Support email/password
- Session persistante
- Protection des routes (`ProtectedRoute`)

### 2. Gestion des Connexions Sociales (12 plateformes)

| Plateforme | Statut | Type d'accès |
|------------|--------|--------------|
| Facebook | Fonctionnel | OAuth 2.0 (Dev mode) |
| Instagram | Fonctionnel | Via Facebook OAuth |
| TikTok | Sandbox | OAuth 2.0 (Dev mode) |
| YouTube | Fonctionnel | Google OAuth 2.0 |
| Twitter/X | Fonctionnel | OAuth 2.0 (Plan Free - lecture seule) |
| LinkedIn | Configuration | OAuth 2.0 |
| Pinterest | Configuration | OAuth 2.0 |
| Telegram | Configuration | Bot API |
| Snapchat | Configuration | OAuth 2.0 |
| WhatsApp | Configuration | Business API |
| Threads | Configuration | Meta API |
| Reddit | Configuration | OAuth 2.0 |

### 3. Système de Projets
- Regroupement thématique des comptes sociaux
- Couleurs personnalisables (8 prédéfinies)
- Statistiques par projet
- Gestion des associations compte/projet

### 4. Création de Contenu
- Éditeur de posts multi-plateformes
- Adaptation automatique par plateforme (limites caractères, formats)
- Prévisualisation
- Gestion des médias

### 5. Bibliothèque Média
- Upload et stockage d'images/vidéos
- Organisation par projet
- Sélection lors de la création de posts

### 6. Analytics
- Statistiques Facebook
- Statistiques Instagram
- Graphiques interactifs (Recharts)

### 7. Recherche de Mots-clés
- Service de recherche de mots-clés SEO
- Analyse de tendances
- Suggestions de hashtags

### 8. Internationalisation (i18n)
**9 langues supportées** :
- Français (fr) - Principal
- English (en)
- Español (es)
- Italiano (it)
- Português brasileiro (pt-BR)
- 中文 (zh)
- 日本語 (ja)
- 한국어 (ko)
- Bahasa Indonesia (id)

---

## Routes de l'Application

### Routes Protégées (authentification requise)
| Route | Page | Description |
|-------|------|-------------|
| `/dashboard` | DashboardPage | Tableau de bord principal |
| `/creer` | CreatePostPage | Création de publication |
| `/media` | MediaLibraryPage | Bibliothèque média |
| `/comptes` | ConnectedAccountsPage | Gestion comptes sociaux |
| `/analytics` | AnalyticsPage | Statistiques et analytics |
| `/mots-cles` | KeywordResearchPage | Recherche mots-clés |
| `/parametres` | SettingsPage | Paramètres utilisateur |
| `/auth/callback/:platform` | OAuthCallback | Callback OAuth |

### Routes Publiques
| Route | Page | Description |
|-------|------|-------------|
| `/` | LandingPage | Page d'accueil |
| `/privacy-policy` | PrivacyPolicyPage | Politique de confidentialité |
| `/terms-of-service` | TermsOfServicePage | Conditions d'utilisation |
| `/cookies` | CookiePolicyPage | Politique cookies |
| `/data-deletion-instructions` | DataDeletionInstructionsPage | Instructions suppression données |
| `/data-deletion` | DataDeletionCallbackPage | Callback suppression |
| `/support` | SupportPage | Page support |
| `/about` | AboutPage | À propos |
| `/roadmap` | RoadmapPage | Feuille de route |
| `/changelog` | ChangelogPage | Historique des versions |
| `/documentation` | DocumentationPage | Documentation |
| `/guides` | GuidesPage | Guides utilisateur |
| `/api` | APIPage | Documentation API |

---

## Base de Données

### Tables Principales

#### `social_connections`
Stocke les connexions OAuth des utilisateurs.
- `id` (UUID) - Clé primaire
- `user_id` (UUID) - Référence auth.users
- `platform` (TEXT) - Nom de la plateforme
- `username` (TEXT) - Nom d'utilisateur
- `access_token` (TEXT) - Token d'accès (chiffré)
- `refresh_token` (TEXT) - Token de rafraîchissement
- `expires_at` (TIMESTAMPTZ) - Expiration du token
- `followers_count` (TEXT) - Nombre d'abonnés
- `profile_data` (JSONB) - Données de profil
- `connected` (BOOLEAN) - État de connexion

#### `projects`
Gestion des projets thématiques.
- `id` (UUID) - Clé primaire
- `user_id` (UUID) - Propriétaire
- `name` (TEXT) - Nom (2-100 caractères)
- `description` (TEXT) - Description
- `color` (TEXT) - Couleur hex (#D4AF37 par défaut)
- `created_at`, `updated_at` (TIMESTAMPTZ)

#### `project_social_accounts`
Association projet/compte social (many-to-many).
- `id` (UUID) - Clé primaire
- `project_id` (UUID) - Référence projects
- `social_connection_id` (UUID) - Référence social_connections
- `added_at` (TIMESTAMPTZ)

#### `keyword_queries`
Historique des recherches de mots-clés.

---

## Services et APIs

### Services Internes

#### `OAuthManager`
Gestion complète du flux OAuth pour toutes les plateformes.
- Génération d'URLs d'autorisation
- Échange de codes contre tokens
- Stockage sécurisé des tokens

#### `MediaService`
Gestion des médias (upload, stockage, récupération).

#### `KeywordService`
Recherche et analyse de mots-clés SEO.

#### `FacebookAnalytics` / `InstagramAnalytics`
Récupération et formatage des statistiques.

#### `FacebookPublisher`
Publication de contenu sur Facebook.

### APIs Supabase

#### `supabaseClient.ts`
Client singleton avec gestion d'erreurs.

#### `socialConnectionsApi.ts`
CRUD pour les connexions sociales.

#### `projectsApi.ts`
CRUD pour les projets.

---

## Configuration OAuth

### Plateformes Configurées

Les credentials sont gérés via :
1. Variables d'environnement (`env.example`)
2. Constantes hardcodées dans `src/config/oauth.ts`

### Flux OAuth Standard
1. Génération URL avec `generateAuthUrl(platform)`
2. Redirection utilisateur vers la plateforme
3. Callback sur `/auth/callback/:platform`
4. Échange code → tokens
5. Stockage en base de données

### Sécurité OAuth
- Protection CSRF via state
- PKCE pour Twitter (plain method)
- Validation des tokens
- Stockage chiffré (pgcrypto prévu)

---

## Déploiement

### Vercel
Configuration dans `vercel.json` :
- Build command : `npm run build`
- Output : `build/`
- Rewrites SPA pour toutes les routes
- Headers de sécurité (X-Frame-Options, X-XSS-Protection)

### Variables d'Environnement Requises
```env
# Supabase
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=

# App
VITE_APP_URL=https://basirapublishing.com

# OAuth (12 plateformes)
VITE_INSTAGRAM_CLIENT_ID=
VITE_INSTAGRAM_CLIENT_SECRET=
VITE_TIKTOK_CLIENT_KEY=
VITE_TIKTOK_CLIENT_SECRET=
# ... (voir env.example pour la liste complète)
```

---

## Thème et Design

### Palette de Couleurs
- **Background** : Noir/Gris foncé (dark mode)
- **Accent principal** : Or (#D4AF37)
- **Texte** : Blanc/Gris clair
- **Bordures** : Gris (border)

### Composants UI
49 composants Radix UI/shadcn incluant :
- Boutons, Inputs, Selects
- Dialogs, Sheets, Drawers
- Tables, Cards, Accordions
- Tabs, Navigation menus
- Toast notifications (Sonner)

---

## Scripts NPM

```bash
npm run dev      # Démarre le serveur de développement (port 3000)
npm run build    # Build de production (output: build/)
```

---

## Fichiers Clés

| Fichier | Description |
|---------|-------------|
| `src/App.tsx` | Routeur principal et gestion auth |
| `src/main.tsx` | Point d'entrée avec i18n |
| `src/config/oauth.ts` | Configuration OAuth 12 plateformes |
| `src/api/supabaseClient.ts` | Client Supabase singleton |
| `src/types/social.ts` | Types plateformes et tokens |
| `src/types/project.ts` | Types système de projets |
| `vite.config.ts` | Configuration Vite |
| `vercel.json` | Configuration déploiement |
| `index.html` | Template HTML avec meta Facebook |

---

## Prochaines Étapes

1. **App Review Facebook** - Soumettre pour accès aux permissions de production
2. **App Review TikTok** - Passer du mode sandbox à production
3. **Système de files d'attente** - Implémentation pg_boss pour publications planifiées
4. **Chiffrement tokens** - Implémenter pgcrypto pour les access_tokens
5. **Tests automatisés** - Ajouter tests unitaires et E2E
6. **CI/CD** - Pipeline automatisé

---

## Voir Aussi

- [ARCHITECTURE.md](./ARCHITECTURE.md) - Architecture technique détaillée
- [FEATURES.md](./FEATURES.md) - Liste des fonctionnalités
- [SECURITY.md](./SECURITY.md) - Guide de sécurité
- [SETUP-GUIDE.md](./SETUP-GUIDE.md) - Guide d'installation
- [PROJECTS-SYSTEM.md](./PROJECTS-SYSTEM.md) - Système de projets
- [INTERNATIONALIZATION.md](./INTERNATIONALIZATION.md) - Système i18n
- [oauth-guides/](./oauth-guides/) - Guides OAuth par plateforme

# Documentation du Projet BasiraPublishing

## Vue d'ensemble
Application de gestion multi-réseaux sociaux permettant de publier des posts sur plusieurs plateformes simultanément.

## Architecture Technique

### Stack Technologique
- **Frontend**: React 18 + TypeScript
- **Framework**: Vite 6.3.5
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI + shadcn/ui
- **Animations**: Motion (Framer Motion)
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **Déploiement**: Vercel

### Structure du Projet

```
BasiraPublishing/
├── src/
│   ├── components/
│   │   ├── ui/              # Composants UI réutilisables
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx   # Dialogue modale
│   │   │   ├── input.tsx
│   │   │   └── ...
│   │   ├── DashboardPage.tsx
│   │   ├── CreatePostPage.tsx
│   │   ├── MediaLibraryPage.tsx
│   │   ├── ConnectedAccountsPage.tsx  # Page de connexion comptes sociaux
│   │   ├── AnalyticsPage.tsx
│   │   ├── KeywordResearchPage.tsx
│   │   └── SettingsPage.tsx
│   ├── lib/
│   │   └── supabase.ts      # Configuration client Supabase
│   ├── App.tsx              # Composant racine
│   └── main.tsx             # Point d'entrée
├── docs/                    # Documentation (ce dossier)
├── public/
├── index.html
├── vite.config.ts
├── package.json
└── vercel.json              # Configuration Vercel
```

## Configuration Supabase

### Variables d'Environnement

Créer un fichier `.env` à la racine du projet :

```env
VITE_SUPABASE_URL=https://cyyahmwjvfnyqjbekaom.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Tables Supabase

#### `social_connections`
Stocke les connexions aux réseaux sociaux.

```sql
- id: uuid (PK)
- user_id: uuid (FK to auth.users)
- platform: text (Instagram, TikTok, YouTube, etc.)
- username: text
- access_token: text
- refresh_token: text
- expires_at: timestamptz
- followers_count: text
- profile_data: jsonb
- connected: boolean
- last_sync_at: timestamptz
- created_at: timestamptz
- updated_at: timestamptz
```

**Contraintes**:
- `unique(user_id, platform)` - Un seul compte par plateforme par utilisateur
- RLS activé - Les utilisateurs ne voient que leurs propres connexions

## Déploiement

### Local
```bash
npm install
npm run dev
```

### Vercel
1. Connecter le repository GitHub
2. Ajouter les variables d'environnement dans Project Settings
3. Le build se fait automatiquement sur chaque push

Configuration dans `vercel.json`:
```json
{
  "version": 2,
  "builds": [
    { "src": "package.json", "use": "@vercel/static-build", "config": { "distDir": "build" } }
  ],
  "routes": [
    { "src": "/(.*)", "dest": "/index.html" }
  ]
}
```

## Pages de l'Application

1. **Dashboard** - Vue d'ensemble des statistiques
2. **Créer** - Création de posts
3. **Média** - Gestion de la bibliothèque média
4. **Comptes** - Connexion des comptes sociaux
5. **Analytics** - Statistiques et analyses
6. **Mots-Clés** - Recherche de mots-clés
7. **Paramètres** - Configuration du profil


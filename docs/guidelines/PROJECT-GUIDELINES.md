# BasiraPublishing - Guidelines du Projet

## 📋 Table des matières

1. [Vue d'ensemble](#vue-densemble)
2. [Architecture](#architecture)
3. [Standards de code](#standards-de-code)
4. [Internationalisation (i18n)](#internationalisation-i18n)
5. [Authentification](#authentification)
6. [Intégrations OAuth](#intégrations-oauth)
7. [Déploiement](#déploiement)
8. [Sécurité](#sécurité)

---

## 🎯 Vue d'ensemble

**BasiraPublishing** est une plateforme SaaS de gestion et publication sur les réseaux sociaux permettant de publier du contenu sur 12 plateformes simultanément.

### Fonctionnalités principales

- ✅ Publication multi-plateformes (Instagram, TikTok, YouTube, Facebook, etc.)
- ✅ Système de projets pour organiser les comptes
- ✅ Bibliothèque média avec upload d'images et vidéos
- ✅ Analytics et statistiques de performance
- ✅ Recherche de mots-clés
- ✅ Support de 9 langues (EN, FR, ES, ID, IT, JA, KO, PT-BR, ZH)
- ✅ Authentification Supabase (Email/Password + OAuth Google)

### Technologies utilisées

- **Frontend**: React 18 + TypeScript + Vite
- **UI**: Tailwind CSS + Framer Motion
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **Déploiement**: Vercel
- **Internationalisation**: i18next
- **OAuth**: Services natifs des plateformes sociales

---

## 🏗️ Architecture

### Structure des dossiers

```
BasiraPublishing/
├── docs/                          # Documentation complète
│   ├── guidelines/               # Guidelines et bonnes pratiques
│   ├── oauth-guides/            # Guides OAuth par plateforme
│   └── *.md                     # Documentation technique
├── public/                       # Fichiers statiques
│   ├── tiktok*.txt              # Fichiers de vérification
│   └── locales/                 # Fichiers de traduction (legacy)
├── src/
│   ├── api/                     # Appels API et services
│   ├── components/              # Composants React (Dashboard)
│   │   ├── landing/            # Composants landing page
│   │   ├── ui/                 # Composants UI réutilisables
│   │   ├── DashboardLayout.tsx # Layout principal dashboard
│   │   ├── CreatePostPage.tsx  # Page de création de posts
│   │   ├── MediaLibraryPage.tsx # Bibliothèque média
│   │   ├── ConnectedAccountsPage.tsx # Gestion des comptes
│   │   ├── AnalyticsPage.tsx   # Analytics
│   │   ├── ProjectManager.tsx  # Gestionnaire de projets
│   │   └── SettingsPage.tsx    # Page paramètres
│   ├── config/                  # Configuration OAuth
│   ├── lib/                     # Bibliothèques (Supabase, i18n)
│   ├── locales/                 # Fichiers de traduction JSON
│   ├── pages/                   # Pages principales
│   ├── services/                # Services métier
│   │   ├── analytics/          # Services analytics
│   │   ├── oauth/              # Gestionnaire OAuth
│   │   └── MediaService.ts     # Service média
│   ├── types/                   # Types TypeScript
│   └── App.tsx                  # Point d'entrée
├── supabase/                    # Configuration Supabase
│   └── migrations/              # Migrations SQL
├── vercel.json                  # Configuration Vercel
└── package.json
```

### Composants clés

#### Dashboard

Le dashboard utilise un système de navigation à page unique avec un `DashboardLayout` principal qui contient:

- **Sidebar** avec navigation (traduite)
- **Sélecteur de langue** persistant
- **Info utilisateur** avec bouton de déconnexion
- **Contenu dynamique** basé sur la page active

#### Pages du Dashboard

1. **DashboardPage**: Vue d'ensemble avec stats KPI
2. **CreatePostPage**: Création et publication de posts
3. **MediaLibraryPage**: Gestion des médias
4. **ConnectedAccountsPage**: Connexion des comptes sociaux
5. **AnalyticsPage**: Statistiques et analyses
6. **KeywordResearchPage**: Recherche de mots-clés
7. **SettingsPage**: Paramètres utilisateur

---

## 💻 Standards de code

### Conventions de nommage

- **Composants**: PascalCase (`CreatePostPage.tsx`)
- **Fonctions**: camelCase (`handleSubmit`)
- **Constants**: UPPER_SNAKE_CASE (`GOLD_COLOR`)
- **Fichiers**: kebab-case pour utilitaires (`media-service.ts`)

### Structure de composant type

```typescript
import { useTranslation } from "react-i18next";

export function MyComponent() {
  const { t } = useTranslation();

  // États
  const [data, setData] = useState();

  // Effets
  useEffect(() => {
    // ...
  }, []);

  // Handlers
  const handleAction = () => {
    // ...
  };

  // Render
  return (
    <div>
      <h1>{t('key.title')}</h1>
      {/* ... */}
    </div>
  );
}
```

### Règles importantes

1. **TOUJOURS** utiliser `useTranslation` pour les textes visibles
2. **JAMAIS** de textes codés en dur dans les composants
3. **TOUJOURS** gérer les erreurs avec try/catch
4. **TOUJOURS** afficher un loading state
5. **PRÉFÉRER** les composants fonctionnels aux class components

---

## 🌍 Internationalisation (i18n)

### Configuration

Fichier: `src/lib/i18n.ts`

```typescript
i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: enTranslations },
      fr: { translation: frTranslations },
      // ... 7 autres langues
    },
    lng: localStorage.getItem('language') || 'fr',
    fallbackLng: 'fr',
    interpolation: { escapeValue: false }
  });
```

### Structure des traductions

Fichiers: `src/locales/{lang}.json`

```json
{
  "landing": {
    "hero": {
      "title_line1": "Publiez sur 12 réseaux sociaux",
      "title_line2": "en un seul clic"
    }
  },
  "dashboard": {
    "nav": {
      "dashboard": "Tableau de bord",
      "create": "Créer"
    },
    "pages": {
      "create_post": {
        "title": "Créer une publication",
        "content": {
          "placeholder": "Écrivez votre message..."
        }
      }
    }
  }
}
```

### Ajout de traductions

1. **Ajouter les clés** dans tous les 9 fichiers JSON
2. **Utiliser dans le composant**:

```typescript
const { t } = useTranslation();
<h1>{t('dashboard.pages.create_post.title')}</h1>
```

3. **Avec interpolation**:

```typescript
t('dashboard.followers_count', { count: 1234 })
// "1234 abonnés"
```

### Langues supportées

| Code | Langue | Fichier |
|------|--------|---------|
| en | English | en.json |
| fr | Français | fr.json |
| es | Español | es.json |
| id | Bahasa Indonesia | id.json |
| it | Italiano | it.json |
| ja | 日本語 | ja.json |
| ko | 한국어 | ko.json |
| pt-BR | Português (Brasil) | pt-BR.json |
| zh | 中文 | zh.json |

---

## 🔐 Authentification

### Configuration Supabase

Fichier: `src/lib/supabase.ts`

```typescript
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);
```

### Variables d'environnement requises

```env
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJxxx...
VITE_APP_URL=https://basirapublishing.com
```

### Flux d'authentification

```
Landing Page
    ↓
Clic "Se connecter" → Modal AuthModal
    ↓
Email/Password OU Google OAuth
    ↓
onAuthStateChange détecte SIGNED_IN
    ↓
Redirection automatique → /dashboard
    ↓
Dashboard (utilisateur authentifié)
    ↓
Clic "Déconnexion"
    ↓
supabase.auth.signOut()
    ↓
Retour → Landing Page
```

### Protection des routes

```typescript
// App.tsx
<Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <DashboardLayout />
    </ProtectedRoute>
  }
/>
```

---

## 🔌 Intégrations OAuth

### Plateformes supportées

1. **Instagram** (Meta) - ✅ Fonctionnel
2. **Facebook** (Meta) - ✅ Fonctionnel
3. **TikTok** - 🚧 En cours de configuration
4. **YouTube** - 📋 Planifié
5. **Twitter/X** - 📋 Planifié
6. **LinkedIn** - 📋 Planifié
7. + 6 autres plateformes

### Configuration TikTok

**Problème actuel**: Vérification du domaine échoue

**Cause**: TikTok ne peut pas accéder au fichier de vérification car il redirige 307 vers www

**Solutions**:

1. **Option 1** (Recommandée): Utiliser `www.basirapublishing.com` dans TikTok
2. **Option 2**: Configurer Vercel pour ne pas rediriger

**Fichier de vérification**:
- Emplacement: `public/tiktokOFDOnxPFEr52vN1vlXMfBJ0caHyXx3kY.txt`
- Contenu: `tiktok-developers-site-verification=OFDOnxPFEr52vN1vlXMfBJ0caHyXx3kY`
- Accessible: https://www.basirapublishing.com/tiktokOFDOnxPFEr52vN1vlXMfBJ0caHyXx3kY.txt ✅

**Credentials TikTok**:
- Client Key: `aw6p0ajx3j6setlx`
- Client Secret: `Eq8DWS3JjADt6w10wKyhnyO2TVgkb5Kp`

### Gestionnaire OAuth

Fichier: `src/services/oauth/OAuthManager.ts`

```typescript
const oauthManager = new OAuthManager();

// Initier connexion
await oauthManager.initiateConnection('instagram');

// Callback
await oauthManager.handleCallback('instagram', code);
```

---

## 🚀 Déploiement

### Vercel

Configuration: `vercel.json`

```json
{
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "build",
  "rewrites": [
    {
      "source": "/((?!tiktok.*\\.txt$|.*\\.txt$|.*\\.json$|.*\\.xml$).*)",
      "destination": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/tiktok(.*).txt",
      "headers": [
        { "key": "Content-Type", "value": "text/plain; charset=utf-8" }
      ]
    }
  ]
}
```

### Commandes

```bash
# Développement local
npm run dev

# Build production
npm run build

# Déploiement Vercel
vercel --prod

# Preview
vercel
```

### Variables d'environnement Vercel

```
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJxxx...
VITE_APP_URL=https://basirapublishing.com
VITE_INSTAGRAM_APP_ID=xxx
VITE_INSTAGRAM_APP_SECRET=xxx
VITE_FACEBOOK_APP_ID=xxx
VITE_FACEBOOK_APP_SECRET=xxx
VITE_TIKTOK_CLIENT_KEY=aw6p0ajx3j6setlx
VITE_TIKTOK_CLIENT_SECRET=Eq8DWS3JjADt6w10wKyhnyO2TVgkb5Kp
```

---

## 🔒 Sécurité

### Row Level Security (RLS)

Toutes les tables Supabase ont RLS activé:

```sql
-- social_connections
CREATE POLICY "Users can read own connections"
ON social_connections FOR SELECT
USING (auth.uid() = user_id);

-- projects
CREATE POLICY "Users can manage own projects"
ON projects FOR ALL
USING (auth.uid() = user_id);
```

### Bonnes pratiques

1. **JAMAIS** exposer les secrets dans le code
2. **TOUJOURS** utiliser des variables d'environnement
3. **TOUJOURS** valider les entrées utilisateur
4. **TOUJOURS** utiliser HTTPS
5. **JAMAIS** stocker les tokens en localStorage (sauf langue)

### Gestion des tokens OAuth

Les tokens sont stockés dans Supabase (`social_connections.access_token`) avec chiffrement au repos.

---

## 📝 Ressources

- [Documentation Architecture](../ARCHITECTURE.md)
- [Guide Authentification](../AUTHENTICATION-SETUP.md)
- [Guide Internationalisation](../INTERNATIONALIZATION.md)
- [Guide Déploiement](../DEPLOYMENT-GUIDE.md)
- [Guides OAuth](../oauth-guides/)
- [Changelog](../CHANGELOG.md)

---

**Dernière mise à jour**: 12 novembre 2025
**Version**: 1.0.0
**Mainteneur**: BasiraPublishing Team

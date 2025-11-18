# Routes et Navigation

> Version 1.0 | Dernière mise à jour : 2025-11-19

## Vue d'Ensemble

BasiraPublishing utilise **React Router v7** pour la navigation SPA. L'application distingue les routes publiques et les routes protégées nécessitant une authentification.

---

## Configuration du Routeur

Le routeur est configuré dans `src/App.tsx` avec un `BrowserRouter`.

```tsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
```

---

## Toutes les Routes

### Routes Protégées (Authentification Requise)

Ces routes sont encapsulées dans le composant `ProtectedRoute` qui vérifie la session Supabase.

| Route | Composant | Description |
|-------|-----------|-------------|
| `/dashboard` | `DashboardLayout` → `DashboardPage` | Tableau de bord principal |
| `/creer` | `DashboardLayout` → `CreatePostPage` | Créer une publication |
| `/media` | `DashboardLayout` → `MediaLibraryPage` | Bibliothèque de médias |
| `/comptes` | `DashboardLayout` → `ConnectedAccountsPage` | Gestion des comptes sociaux |
| `/analytics` | `DashboardLayout` → `AnalyticsPage` | Statistiques et analytics |
| `/mots-cles` | `DashboardLayout` → `KeywordResearchPage` | Recherche de mots-clés |
| `/parametres` | `DashboardLayout` → `SettingsPage` | Paramètres utilisateur |
| `/auth/callback/:platform` | `DashboardLayout` → `OAuthCallback` | Callback OAuth |

### Routes Publiques

Accessibles sans authentification.

| Route | Composant | Description |
|-------|-----------|-------------|
| `/` | `LandingPage` | Page d'accueil |
| `/privacy-policy` | `PrivacyPolicyPage` | Politique de confidentialité |
| `/terms-of-service` | `TermsOfServicePage` | Conditions d'utilisation |
| `/cookies` | `CookiePolicyPage` | Politique des cookies |
| `/data-deletion-instructions` | `DataDeletionInstructionsPage` | Instructions suppression données |
| `/data-deletion` | `DataDeletionCallbackPage` | Callback suppression Meta |
| `/support` | `SupportPage` | Page de support |
| `/about` | `AboutPage` | À propos |
| `/roadmap` | `RoadmapPage` | Feuille de route |
| `/changelog` | `ChangelogPage` | Journal des modifications |
| `/documentation` | `DocumentationPage` | Documentation |
| `/guides` | `GuidesPage` | Guides utilisateur |
| `/api` | `APIPage` | Documentation API |

### Redirections

| Ancienne URL | Nouvelle URL |
|--------------|--------------|
| `/privacy` | `/privacy-policy` |
| `/terms` | `/terms-of-service` |
| `/*` (catch-all) | `/` |

---

## Composant ProtectedRoute

Vérifie l'authentification avant d'afficher le contenu.

```tsx
// src/components/ProtectedRoute.tsx
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

export function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return children;
}
```

**Utilisation :**

```tsx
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

## DashboardLayout

Le `DashboardLayout` gère l'affichage des différentes pages du dashboard selon la route actuelle.

```tsx
// src/components/DashboardLayout.tsx
import { useLocation } from "react-router-dom";

function DashboardLayout() {
  const location = useLocation();

  const renderContent = () => {
    switch (location.pathname) {
      case "/dashboard":
        return <DashboardPage />;
      case "/creer":
        return <CreatePostPage />;
      case "/media":
        return <MediaLibraryPage />;
      case "/comptes":
        return <ConnectedAccountsPage />;
      case "/analytics":
        return <AnalyticsPage />;
      case "/mots-cles":
        return <KeywordResearchPage />;
      case "/parametres":
        return <SettingsPage />;
      default:
        if (location.pathname.startsWith("/auth/callback/")) {
          return <OAuthCallback />;
        }
        return <DashboardPage />;
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main>{renderContent()}</main>
    </div>
  );
}
```

---

## Navigation Programmatique

```tsx
import { useNavigate } from "react-router-dom";

function MyComponent() {
  const navigate = useNavigate();

  const goToDashboard = () => {
    navigate("/dashboard");
  };

  const goBack = () => {
    navigate(-1);
  };

  const replaceHistory = () => {
    navigate("/new-page", { replace: true });
  };
}
```

---

## Liens de Navigation

```tsx
import { Link, NavLink } from "react-router-dom";

// Lien simple
<Link to="/dashboard">Dashboard</Link>

// NavLink avec style actif
<NavLink
  to="/dashboard"
  className={({ isActive }) =>
    isActive ? "active" : ""
  }
>
  Dashboard
</NavLink>
```

---

## Gestion des Paramètres de Route

### Paramètre de route (`:platform`)

```tsx
// Définition
<Route path="/auth/callback/:platform" element={<OAuthCallback />} />

// Récupération
import { useParams } from "react-router-dom";

function OAuthCallback() {
  const { platform } = useParams<{ platform: string }>();
  // platform = 'instagram', 'tiktok', etc.
}
```

### Query parameters

```tsx
import { useSearchParams } from "react-router-dom";

function MyComponent() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Lire
  const code = searchParams.get("code");
  const state = searchParams.get("state");

  // Écrire
  setSearchParams({ filter: "active" });
}
```

---

## Configuration Vercel (vercel.json)

Pour que le routing SPA fonctionne en production, toutes les routes sont redirigées vers `index.html` :

```json
{
  "rewrites": [
    { "source": "/dashboard", "destination": "/index.html" },
    { "source": "/creer", "destination": "/index.html" },
    { "source": "/media", "destination": "/index.html" },
    { "source": "/comptes", "destination": "/index.html" },
    { "source": "/analytics", "destination": "/index.html" },
    { "source": "/mots-cles", "destination": "/index.html" },
    { "source": "/parametres", "destination": "/index.html" },
    { "source": "/auth/callback/:platform", "destination": "/index.html" },
    { "source": "/privacy-policy", "destination": "/index.html" },
    { "source": "/terms-of-service", "destination": "/index.html" },
    { "source": "/cookies", "destination": "/index.html" },
    { "source": "/data-deletion-instructions", "destination": "/index.html" },
    { "source": "/data-deletion", "destination": "/index.html" },
    { "source": "/support", "destination": "/index.html" },
    { "source": "/about", "destination": "/index.html" },
    { "source": "/roadmap", "destination": "/index.html" },
    { "source": "/changelog", "destination": "/index.html" },
    { "source": "/documentation", "destination": "/index.html" },
    { "source": "/guides", "destination": "/index.html" },
    { "source": "/api", "destination": "/index.html" }
  ]
}
```

---

## Flux d'Authentification

### Connexion

1. Utilisateur sur `/` (LandingPage)
2. Clic sur "Connexion" → Modal d'auth
3. Authentification Supabase réussie
4. `onAuthStateChange` détecte `SIGNED_IN`
5. Redirection automatique vers `/dashboard`

### Déconnexion

1. Clic sur "Déconnexion" dans les paramètres
2. `supabase.auth.signOut()`
3. `onAuthStateChange` détecte `SIGNED_OUT`
4. Redirection vers `/`

### Accès non autorisé

1. Utilisateur non connecté accède à `/dashboard`
2. `ProtectedRoute` vérifie la session
3. Session absente → `<Navigate to="/" />`

---

## Flux OAuth Callback

1. Utilisateur clique "Connecter Instagram"
2. Redirection vers Facebook OAuth
3. Autorisation accordée
4. Redirection vers `/auth/callback/instagram?code=xxx&state=xxx`
5. `OAuthCallback` :
   - Valide le state
   - Échange le code contre des tokens
   - Sauvegarde la connexion
   - Redirige vers `/comptes`

---

## Bonnes Pratiques

1. **Toujours utiliser `ProtectedRoute`** pour les routes nécessitant une auth
2. **Utiliser `replace`** pour les redirections post-auth
3. **Vérifier les paramètres** avant utilisation
4. **Gérer les états de chargement** dans les composants

---

## Voir Aussi

- [COMPONENTS-REFERENCE.md](./COMPONENTS-REFERENCE.md) - Composants
- [AUTHENTICATION-SETUP.md](./AUTHENTICATION-SETUP.md) - Authentification
- [OAUTH-IMPLEMENTATION.md](./OAUTH-IMPLEMENTATION.md) - OAuth

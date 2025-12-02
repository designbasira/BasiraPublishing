# Fonctionnalités - BasiraPublishing

## Vue d'ensemble
BasiraPublishing est une plateforme de gestion multi-réseaux sociaux permettant de publier sur 12 plateformes en un seul clic, avec un système d'authentification multilingue et de gestion de projets.

---

## 🌍 Internationalisation (i18n)

### Support Multilingue Complet
BasiraPublishing supporte **9 langues** à travers toute l'interface :
- 🇫🇷 **Français** (langue par défaut)
- 🇬🇧 **Anglais**
- 🇪🇸 **Espagnol**
- 🇮🇹 **Italien**
- 🇧🇷 **Portugais (Brésil)**
- 🇨🇳 **Chinois**
- 🇯🇵 **Japonais**
- 🇰🇷 **Coréen**
- 🇮🇩 **Indonésien**

### Composants Traduits
#### Landing Page
- Header et navigation
- Hero section (titre, CTA, etc.)
- Section Features
- Section Pricing
- Témoignages
- FAQ
- Footer

#### Authentification (AuthModal)
- **Modal de connexion**
  - Titre : "Connexion" / "Login" / "ログイン" etc.
  - Sous-titre : "Bienvenue sur BasiraPublishing"
  - Bouton Google : "Continuer avec Google"
  - Labels des champs : Email, Mot de passe
  - Lien "Mot de passe oublié"
  - Bouton "Se connecter"

- **Modal d'inscription**
  - Titre : "Créer un compte"
  - Sous-titre : "Commencez gratuitement dès aujourd'hui"
  - Champs : Prénom, Nom, Email, Mot de passe
  - Case à cocher CGU et Politique de confidentialité
  - Bouton "Créer mon compte"

- **Navigation entre modes**
  - "Pas encore de compte ? S'inscrire"
  - "Vous avez déjà un compte ? Se connecter"

### Architecture i18n

**Bibliothèque**: `react-i18next`

**Fichiers de traduction**: `src/locales/[langue].json`
```json
{
  "landing": {
    "auth": {
      "login": {
        "title": "...",
        "subtitle": "..."
      },
      "signup": {
        "title": "...",
        "subtitle": "..."
      },
      "fields": { ... },
      "google_signin": "...",
      ...
    }
  }
}
```

**Hook d'utilisation**:
```typescript
import { useTranslation } from "react-i18next";

const { t } = useTranslation();
t("landing.auth.login.title"); // "Connexion" en français
```

**Changement de langue dynamique**:
- Sélecteur de langue dans le Header
- Sélecteur de langue dans le Footer
- Changement instantané de toute l'interface
- Persistance dans localStorage

---

## 🔐 Système d'Authentification

### Connexion Comptes Sociaux
Système de connexion aux réseaux sociaux permettant aux utilisateurs de lier leurs comptes Instagram, TikTok, YouTube, Twitter (X), et Telegram.

## Architecture de la Fonctionnalité

### Composant Principal
**Fichier**: `src/components/ConnectedAccountsPage.tsx`

### Fonctionnalités Implémentées

#### 1. Affichage des Plateformes
- Liste de toutes les plateformes supportées
- Statut de connexion (Connecté/Déconnecté)
- Informations du compte (username, followers)
- Design avec icônes colorées spécifiques à chaque plateforme

#### 2. Connexion des Comptes

**Processus**:
1. L'utilisateur clique sur "Connecter" sur une plateforme
2. Un dialog s'ouvre avec un formulaire élégant
3. L'utilisateur entre son nom d'utilisateur
4. Les données sont sauvegardées dans Supabase
5. L'interface se met à jour pour afficher le statut "Connecté"

**Dialog de Connexion**:
- Design élégant avec overlay sombre
- Icône de la plateforme sélectionnée
- Champ de saisie pour le nom d'utilisateur
- Boutons "Annuler" et "Connecter"
- Animation d'apparition/fondu
- Support du clavier (Entrée pour valider)

#### 3. Gestion des États

**États**:
- `accounts`: Liste des comptes sociaux
- `loading`: État de chargement pour chaque compte
- `dialogOpen`: État d'ouverture du dialog
- `selectedAccount`: Compte actuellement sélectionné
- `username`: Nom d'utilisateur saisi dans le dialog

#### 4. Intégration Supabase

**Fonctions**:
- `loadConnections()`: Charge les connexions depuis Supabase
- `handleConnect()`: Connecte un compte (insert ou update)
- `handleDisconnect()`: Déconnecte un compte (delete)
- `handleRefresh()`: Met à jour la date de dernière synchronisation

**Gestion d'Erreurs**:
- Vérification de la configuration Supabase
- Mode démo si Supabase non configuré
- Messages d'erreur utilisateur-friendly
- Logs détaillés dans la console

### Sauvegarde des Données

**Dans Supabase**:
- Platform: Nom de la plateforme (Instagram, TikTok, etc.)
- Username: Nom d'utilisateur du compte
- Connected: Statut de connexion (true/false)
- Followers_count: Nombre d'abonnés (format texte)
- Last_sync_at: Date de dernière synchronisation

**RLS (Row Level Security)**:
- Les utilisateurs ne voient que leurs propres connexions
- Séparation des données par user_id

### Interface Utilisateur

**Design**:
- Thème sombre avec accents dorés
- Cards avec bordures élégantes et effets hover
- Badges de statut (vert = connecté, rouge = déconnecté)
- Boutons avec effets de glow doré
- Animations fluides avec Motion

**Responsive**:
- Adaptation mobile avec navigation en bas
- Dialog adaptable aux petits écrans
- Grille responsive pour les informations

## Roadmap - Intégration OAuth Complète

### Phase Actuelle (MVP)
✅ Interface de connexion
✅ Stockage local dans Supabase
✅ Simulation de connexion avec username

### Phase 2 (Production)
- [ ] Intégration OAuth réel (Instagram Basic Display API)
- [ ] Intégration TikTok API
- [ ] Intégration YouTube Data API
- [ ] Intégration Twitter API v2
- [ ] Stockage sécurisé des tokens OAuth
- [ ] Refresh automatique des tokens expirés

### Phase 3 (Avancé)
- [ ] Synchronisation automatique des followers
- [ ] Récupération des statistiques en temps réel
- [ ] Gestion de multiples comptes par plateforme
- [ ] Vérification du statut de connexion API

---

## ⚙️ Paramètres & Notifications (Mise à jour Novembre 2025)

### Page Paramètres
La page des paramètres (`/parametres`) permet aux utilisateurs de gérer leur profil, préférences et notifications.

#### Onglets disponibles
1. **Profil** - Informations personnelles et avatar
2. **Notifications** - Préférences de notifications email et push
3. **Sécurité** - Changement de mot de passe et 2FA (à venir)
4. **Abonnement** - Gestion du plan et facturation (à venir)

### Système de Notifications Auto-Save

#### Fonctionnalités
- **Sauvegarde automatique** : Les préférences sont sauvegardées 500ms après chaque changement
- **Feedback visuel** : Toast notification "Préférences sauvegardées"
- **Indicateur de statut** : Affiche "Sauvegarde en cours..." ou "Les modifications sont sauvegardées automatiquement"
- **Persistance** : Données stockées dans Supabase ET localStorage (fallback)

#### Notifications disponibles
**Email :**
- Publications programmées
- Nouveaux commentaires
- Mentions sur les réseaux
- Rapports hebdomadaires
- Mises à jour de l'application

**Push :**
- Alertes en temps réel
- Statistiques importantes
- Rappels de publication

#### Architecture technique
```typescript
// Debounce de 500ms pour éviter les sauvegardes multiples
const autoSaveNotifications = useCallback(async (newPreferences) => {
  if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

  saveTimeoutRef.current = setTimeout(async () => {
    // Sauvegarde localStorage + Supabase
    localStorage.setItem('user_preferences', JSON.stringify(newPreferences));
    await supabase.from("user_preferences").upsert({...});
    toast.success("Préférences sauvegardées");
  }, 500);
}, [user]);
```

---

## 🔍 Recherche de Mots-Clés (Mise à jour Novembre 2025)

### Intégration avec la Création de Posts

#### Nouvelles fonctionnalités
- **Sélection multiple** : Cases à cocher pour sélectionner plusieurs hashtags/mots-clés
- **Bouton "Tout sélectionner"** : Sélectionne tous les hashtags en un clic
- **Envoi vers CreatePost** : Bouton "Utiliser dans un post" pour transférer les sélections
- **Barre de recherche blanche** en mode clair pour meilleure lisibilité

#### Flux utilisateur
1. Rechercher des mots-clés/hashtags sur la page `/mots-cles`
2. Cocher les éléments souhaités
3. Cliquer sur "Utiliser dans un post"
4. Être redirigé vers `/creer` avec les hashtags pré-remplis

#### Implémentation
```typescript
// Navigation avec state vers CreatePost
navigate("/creer", {
  state: {
    hashtags: hashtagsText,  // String: "#tag1 #tag2"
    keywords: keywordsArray  // Array: ["#tag1", "#tag2"]
  }
});

// Réception dans CreatePost
useEffect(() => {
  if (location.state?.hashtags) {
    setContent(location.state.hashtags);
    toast.success(`${keywords.length} hashtag(s) reçu(s)`);
  }
}, [location.state]);
```

---

## 📊 Analytics (Mise à jour Novembre 2025)

### Améliorations Facebook Analytics
- Utilisation du **Page Access Token** au lieu du User Access Token
- Support correct de l'API Graph Facebook v21.0
- Récupération automatique du token de page via `/me/accounts`

### Export CSV
- Bouton d'export fonctionnel dans la page Analytics
- Export des données : followers, engagement, impressions par compte
- Désactivé automatiquement si aucun compte connecté

### Bouton Actualiser
- Rafraîchissement manuel des données analytics
- Animation de chargement pendant le refresh

---

## 🎨 Thème & UI (Mise à jour Novembre 2025)

### Système de Thème Clair/Sombre
- Toggle dans les paramètres pour basculer entre les thèmes
- Persistance du choix dans localStorage
- Variables CSS dynamiques pour une cohérence globale

### ProjectSelector - Z-Index Fix
- Menu déroulant avec z-index dynamique (`isOpen ? 9999 : 50`)
- Backdrop avec z-index 9998 pour fermeture au clic extérieur
- Fonctionne correctement au-dessus des cards dans CreatePost

---

## 🔐 Sécurité Avancée (Mise à jour Décembre 2025)

### Authentification à Deux Facteurs (2FA)

#### Fonctionnalités
- **Activation dans Paramètres** : Interface simple avec QR Code
- **Support TOTP** : Compatible Google Authenticator, Microsoft Authenticator, Authy
- **Codes de secours** : 8 codes générés pour la récupération
- **Vérification à la connexion** : Modal automatique si 2FA activé

#### Composants impliqués
| Fichier | Description |
|---------|-------------|
| `SettingsPage.tsx` | Activation 2FA avec QR Code |
| `TwoFactorVerification.tsx` | Modal de vérification au login |
| `ProtectedRoute.tsx` | Logique de vérification 2FA |

#### Librairies utilisées
- `otpauth` - Génération et validation TOTP
- `qrcode` - Génération QR Code

### Clés API

#### Gestion des clés
- **Création** : Nom personnalisé + sélection des scopes
- **Format** : `bp_` + 32 caractères aléatoires
- **Stockage** : Hash SHA-256 (clé jamais stockée en clair)
- **Scopes** : `read`, `write`, `delete`

#### Interface utilisateur
- Liste des clés avec date de création
- Suivi de la dernière utilisation
- Bouton de copie animé avec feedback visuel
- Suppression individuelle

---

## 🌐 API REST Publique (Mise à jour Décembre 2025)

### Vue d'ensemble
BasiraPublishing expose une API REST complète pour l'intégration avec des applications tierces.

### Endpoint
```
https://cyyahmwjvfnyqjbekaom.supabase.co/functions/v1/api
```

### Authentification
```bash
# Header x-api-key
curl -H "x-api-key: bp_votre_cle" /api/projects

# Bearer token
curl -H "Authorization: Bearer bp_votre_cle" /api/projects
```

### Endpoints disponibles

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/me` | Informations utilisateur |
| GET | `/api/projects` | Liste des projets |
| GET | `/api/projects/:id` | Détails d'un projet |
| POST | `/api/projects` | Créer un projet |
| PUT | `/api/projects/:id` | Modifier un projet |
| DELETE | `/api/projects/:id` | Supprimer un projet |
| GET | `/api/accounts` | Comptes sociaux connectés |
| GET | `/api/posts` | Posts programmés |
| POST | `/api/posts` | Créer un post programmé |
| DELETE | `/api/posts/:id` | Supprimer un post |
| GET | `/api/analytics` | Statistiques globales |

### Documentation
Page `/api-docs` accessible depuis Paramètres > Sécurité > Documentation API

### Cas d'usage
- Automatisation de la publication
- Intégration avec des outils de workflow (Zapier, Make, n8n)
- Applications mobiles personnalisées
- Scripts de synchronisation


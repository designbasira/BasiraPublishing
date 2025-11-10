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


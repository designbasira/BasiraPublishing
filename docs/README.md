# Documentation BasiraPublishing

Bienvenue dans la documentation complète de **BasiraPublishing**, la plateforme de gestion multi-réseaux sociaux.

> **Version** : 4.1 | **Dernière mise à jour** : 2025-11-28

---

## Table des Matières

### Vue d'Ensemble
- **[PROJECT-OVERVIEW.md](PROJECT-OVERVIEW.md)** - Vue d'ensemble complète du projet
- **[ARCHITECTURE.md](ARCHITECTURE.md)** - Architecture technique
- **[FEATURES.md](FEATURES.md)** - Liste des fonctionnalités

### Mise en Route
- **[SETUP-GUIDE.md](SETUP-GUIDE.md)** - Guide de configuration pas à pas
- **[ENVIRONMENT-CONFIG.md](ENVIRONMENT-CONFIG.md)** - Variables d'environnement
- **[DEPLOYMENT-GUIDE.md](DEPLOYMENT-GUIDE.md)** - Déploiement Supabase et Vercel

### Base de Données
- **[DATABASE-SCHEMA.md](DATABASE-SCHEMA.md)** - Schéma complet de la BDD
- **[PROJECTS-SYSTEM.md](PROJECTS-SYSTEM.md)** - Système de gestion des projets

### Composants et Services
- **[COMPONENTS-REFERENCE.md](COMPONENTS-REFERENCE.md)** - Référence des composants UI
- **[SERVICES-API.md](SERVICES-API.md)** - Documentation des services et APIs
- **[ROUTES-NAVIGATION.md](ROUTES-NAVIGATION.md)** - Routes et navigation

### Intégrations OAuth
- **[OAUTH-SETUP.md](OAUTH-SETUP.md)** - Configuration OAuth globale
- **[OAUTH-IMPLEMENTATION.md](OAUTH-IMPLEMENTATION.md)** - Implémentation technique
- **[oauth-guides/](oauth-guides/)** - Guides par plateforme (12 guides)

### Internationalisation
- **[INTERNATIONALIZATION.md](INTERNATIONALIZATION.md)** - Système i18n (9 langues)

### Développement
- **[CODE-STANDARDS.md](CODE-STANDARDS.md)** - Standards de code
- **[CONTRIBUTING.md](CONTRIBUTING.md)** - Guide de contribution
- **[TESTING-GUIDE.md](TESTING-GUIDE.md)** - Guide de tests

### Sécurité
- **[SECURITY.md](SECURITY.md)** - Politiques de sécurité et RLS

### Historique et Roadmap
- **[CHANGELOG.md](CHANGELOG.md)** - Journal des modifications
- **[NEXT-STEPS.md](NEXT-STEPS.md)** - Prochaines étapes
- **[INTEGRATION-ROADMAP.md](INTEGRATION-ROADMAP.md)** - Roadmap d'intégration

### Résolution de Problèmes
- **[VERCEL-FIX.md](VERCEL-FIX.md)** - Corrections Vercel
- **[INSTAGRAM-ERROR-FIX.md](INSTAGRAM-ERROR-FIX.md)** - Erreurs Instagram
- **[FIX_RLS_INSTRUCTIONS.md](FIX_RLS_INSTRUCTIONS.md)** - Instructions RLS

### Crédits
- **[ATTRIBUTIONS.md](ATTRIBUTIONS.md)** - Crédits et attributions

---

## Démarrage Rapide

### Pour les Développeurs

```bash
# Cloner le projet
git clone https://github.com/votre-org/basira-publishing.git
cd basira-publishing

# Installer les dépendances
npm install

# Configurer l'environnement
cp env.example .env
# Éditer .env avec vos credentials Supabase

# Lancer en développement
npm run dev
```

### Pour les Utilisateurs

1. **Visitez** [basirapublishing.com](https://basirapublishing.com)
2. **Créez un compte** (Essai gratuit)
3. **Connectez vos réseaux sociaux**
4. **Créez vos projets** pour organiser vos comptes
5. **Publiez** sur tous vos réseaux en un clic !

---

## Plateformes Supportées

BasiraPublishing supporte **12 plateformes sociales** :

| Plateforme | Statut | Publication | Documentation |
|------------|--------|-------------|---------------|
| Facebook | ✅ Fonctionnel | Mode Dev | [Guide](oauth-guides/FACEBOOK.md) |
| Instagram | ⚠️ App Review requis | Non | [Guide](oauth-guides/INSTAGRAM.md) |
| TikTok | ✅ Sandbox | App Review requis | [Guide](oauth-guides/TIKTOK.md) |
| YouTube | ✅ Fonctionnel | Vérification Google | [Guide](oauth-guides/YOUTUBE.md) |
| Twitter/X | ✅ Fonctionnel | Plan payant ($100/mois) | [Guide](oauth-guides/TWITTER.md) |
| LinkedIn | ✅ Fonctionnel | ✅ Oui | [Guide](oauth-guides/LINKEDIN.md) |
| Pinterest | ✅ Prêt | À configurer | [Guide](oauth-guides/PINTEREST.md) |
| Telegram | ⚠️ Configuration | Bot API | [Guide](oauth-guides/TELEGRAM.md) |
| WhatsApp | ⚠️ Configuration complexe | Business API | [Guide](oauth-guides/WHATSAPP.md) |
| Snapchat | ⚠️ Configuration | Marketing API | [Guide](oauth-guides/SNAPCHAT.md) |
| Reddit | ✅ Prêt | À configurer | [Guide](oauth-guides/REDDIT.md) |
| Threads | ⚠️ App Review requis | Non | [Guide](oauth-guides/THREADS.md) |

---

## Fonctionnalités Clés

### Disponibles Maintenant

- Landing Page Professionnelle
- Authentification Supabase
- Gestion des Projets (thématiques)
- Création de Publications multi-plateformes
- Bibliothèque Média
- Connexion des Comptes Sociaux
- Analytics (interface)
- Recherche de Mots-Clés (interface)
- Paramètres utilisateur
- Internationalisation (9 langues)

### Fonctionnalités IA (Nouveau!)

- Assistant IA pour génération de contenu (OpenAI/Claude)
- Suggestions de hashtags intelligentes
- Analyse de sentiment des commentaires
- Prédiction du meilleur moment pour poster
- Adaptation automatique par plateforme

### En Développement

- Intégration Stripe (facturation)
- Application mobile

---

## Stack Technique

| Catégorie | Technologies |
|-----------|-------------|
| **Frontend** | React 18, TypeScript, Vite |
| **UI** | Tailwind CSS, Radix UI (49 composants), Lucide Icons |
| **Backend** | Supabase (PostgreSQL, Auth, Storage) |
| **Routing** | React Router v7 |
| **i18n** | i18next (9 langues) |
| **Charts** | Recharts |
| **Déploiement** | Vercel |

---

## Architecture

```
BasiraPublishing/
├── src/
│   ├── api/                  # Clients API (Supabase)
│   ├── components/           # Composants React
│   │   ├── ai/               # Composants IA
│   │   ├── animations/       # Transitions animées
│   │   ├── calendar/         # Calendrier
│   │   ├── collaboration/    # Collaboration équipe
│   │   ├── keyboard/         # Raccourcis clavier
│   │   ├── landing/          # Landing page
│   │   ├── media/            # Gestion médias
│   │   ├── offline/          # Mode hors-ligne
│   │   ├── onboarding/       # Tutoriels
│   │   └── ui/               # 49+ composants UI
│   ├── config/               # Configuration (OAuth)
│   ├── hooks/                # Hooks (useAI, useOffline, etc.)
│   ├── locales/              # Traductions (9 langues)
│   ├── pages/                # Pages de l'application
│   ├── services/             # Services métier
│   │   ├── ai/               # IA (Content, Hashtags, Sentiment)
│   │   ├── analytics/        # Multi-plateforme analytics
│   │   ├── calendar/         # Planification
│   │   ├── collaboration/    # Équipes et rôles
│   │   ├── integrations/     # Canva, Drive, Unsplash
│   │   ├── media/            # Images et vidéos
│   │   ├── oauth/            # Gestion OAuth
│   │   └── publishers/       # 11 plateformes
│   ├── types/                # Types TypeScript
│   └── App.tsx               # Routeur principal
├── supabase/
│   ├── functions/            # Edge Functions
│   └── migrations/           # Scripts SQL
├── e2e/                      # Tests Playwright
├── docs/                     # Documentation
└── build/                    # Output de build
```

---

## Recherche Rapide

### Je veux...

| Objectif | Document |
|----------|----------|
| Comprendre le projet | [PROJECT-OVERVIEW.md](PROJECT-OVERVIEW.md) |
| Installer le projet | [SETUP-GUIDE.md](SETUP-GUIDE.md) |
| Configurer l'environnement | [ENVIRONMENT-CONFIG.md](ENVIRONMENT-CONFIG.md) |
| Comprendre la BDD | [DATABASE-SCHEMA.md](DATABASE-SCHEMA.md) |
| Utiliser les composants | [COMPONENTS-REFERENCE.md](COMPONENTS-REFERENCE.md) |
| Utiliser les services | [SERVICES-API.md](SERVICES-API.md) |
| Configurer OAuth | [oauth-guides/](oauth-guides/) |
| Ajouter des traductions | [INTERNATIONALIZATION.md](INTERNATIONALIZATION.md) |
| Contribuer au projet | [CONTRIBUTING.md](CONTRIBUTING.md) |
| Tester l'application | [TESTING-GUIDE.md](TESTING-GUIDE.md) |
| Déployer | [DEPLOYMENT-GUIDE.md](DEPLOYMENT-GUIDE.md) |
| Résoudre un problème | [VERCEL-FIX.md](VERCEL-FIX.md) |

---

## Nouveautés Version 4.1 (28 Nov 2025)

### Système de Refresh Automatique des Tokens

Infrastructure complète pour éviter les expirations de tokens :

- **Edge Function `refresh-tokens`** - Refresh automatique côté serveur
- **Cron Job Supabase** - Exécution toutes les 30 minutes
- **TokenStatusAlert** - Composant d'alerte dans le dashboard
- **Buffer de 5 minutes** - Refresh avant expiration effective

### Comptes Indépendants par Projet

Nouvelle architecture où chaque projet a ses propres comptes sociaux :

- **Colonne `project_id`** dans `social_connections`
- **Vue `projects_with_stats`** - Compte des comptes par projet
- **Fonction `get_project_accounts`** - Récupération des comptes d'un projet

### Intégration Pinterest & Reddit

- Support complet OAuth pour Pinterest et Reddit
- Basic Auth pour l'échange de tokens
- Extraction du profil utilisateur

### Amélioration UX Projets

- Loader "Ouverture du projet..." au lieu du rebond visuel
- Navigation fluide entre projets

---

## Nouveautés Version 4.0

### Assistant IA Complet

Nouvelle suite d'outils IA pour la création de contenu :

- **AIContentService** - Génération de contenu avec OpenAI/Claude
- **HashtagService** - Suggestions intelligentes de hashtags
- **SentimentService** - Analyse de sentiment des commentaires
- **OptimalTimeService** - Prédiction des meilleurs horaires

### Composants UI IA

- `AIContentGenerator` - Interface de génération avec prompts
- `HashtagSuggestions` - Sélecteur de hashtags avec tendances
- `SentimentDashboard` - Dashboard d'analyse des commentaires
- `OptimalTimePicker` - Calendrier des créneaux optimaux

### Hooks React

```typescript
import { useContentGeneration, useHashtags, useSentimentAnalysis, useOptimalTimes } from '@/hooks/useAI';
```

### Fonctionnalités Précédentes (v3.0)

- Documentation complète
- Tests unitaires et E2E
- Mode hors-ligne avec sync
- Raccourcis clavier
- Tutoriels interactifs
- Intégrations externes (Canva, Drive, Unsplash)

---

## Contribution

Pour contribuer au projet :

1. Lisez [CONTRIBUTING.md](CONTRIBUTING.md)
2. Consultez [CODE-STANDARDS.md](CODE-STANDARDS.md)
3. Créez une branche pour votre feature
4. Testez vos modifications
5. Mettez à jour la documentation
6. Créez une Pull Request

---

## Support

- **Documentation** : Vous êtes au bon endroit !
- **Issues** : GitHub Issues
- **Email** : contact@basirapublishing.com
- **Site** : [basirapublishing.com](https://basirapublishing.com)

---

## Licence

Ce projet est sous licence propriétaire. Tous droits réservés.

---

**Auteur** : BasiraPublishing Team

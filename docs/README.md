# Documentation BasiraPublishing

Bienvenue dans la documentation complète de **BasiraPublishing**, la plateforme de gestion multi-réseaux sociaux.

> **Version** : 3.0 | **Dernière mise à jour** : 2025-11-19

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

| Plateforme | Statut | Documentation |
|------------|--------|---------------|
| Facebook | Fonctionnel | [Guide](oauth-guides/FACEBOOK.md) |
| Instagram | Fonctionnel | [Guide](oauth-guides/INSTAGRAM.md) |
| TikTok | Sandbox | [Guide](oauth-guides/TIKTOK.md) |
| YouTube | Fonctionnel | [Guide](oauth-guides/YOUTUBE.md) |
| Twitter/X | Fonctionnel | [Guide](oauth-guides/TWITTER.md) |
| LinkedIn | Configuration | [Guide](oauth-guides/LINKEDIN.md) |
| Pinterest | Configuration | [Guide](oauth-guides/PINTEREST.md) |
| Telegram | Configuration | [Guide](oauth-guides/TELEGRAM.md) |
| WhatsApp | Configuration | [Guide](oauth-guides/WHATSAPP.md) |
| Snapchat | Configuration | [Guide](oauth-guides/SNAPCHAT.md) |
| Reddit | Configuration | [Guide](oauth-guides/REDDIT.md) |
| Threads | Configuration | [Guide](oauth-guides/THREADS.md) |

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

### En Développement

- Planification (Scheduler)
- IA pour génération de contenu
- Analytics en temps réel
- Collaboration d'équipe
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
│   ├── api/                # Clients API (Supabase)
│   ├── components/         # Composants React
│   │   ├── landing/        # Landing page
│   │   └── ui/             # 49 composants UI
│   ├── config/             # Configuration (OAuth)
│   ├── locales/            # Traductions (9 langues)
│   ├── pages/              # Pages de l'application
│   ├── services/           # Services métier
│   │   ├── analytics/      # Facebook/Instagram analytics
│   │   ├── keywords/       # Recherche mots-clés
│   │   ├── oauth/          # Gestion OAuth
│   │   └── publishers/     # Publication
│   ├── types/              # Types TypeScript
│   └── App.tsx             # Routeur principal
├── supabase/
│   └── migrations/         # Scripts SQL
├── docs/                   # Documentation
└── build/                  # Output de build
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

## Nouveautés Version 3.0

### Documentation Complète

Ajout de 8 nouveaux documents pour une couverture exhaustive :

- **PROJECT-OVERVIEW.md** - Vue d'ensemble complète
- **DATABASE-SCHEMA.md** - Schéma BDD détaillé
- **COMPONENTS-REFERENCE.md** - Référence des 49+ composants
- **SERVICES-API.md** - Documentation des services
- **ROUTES-NAVIGATION.md** - Routes et navigation
- **ENVIRONMENT-CONFIG.md** - Configuration environnement
- **TESTING-GUIDE.md** - Guide de tests
- **CONTRIBUTING.md** - Guide de contribution

### Couverture Complète

- Toutes les fonctionnalités documentées
- Tous les fichiers de configuration expliqués
- Tous les services et APIs documentés
- Procédures de test détaillées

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

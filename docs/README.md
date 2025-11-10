# Documentation BasiraPublishing

Bienvenue dans la documentation complète de **BasiraPublishing**, la plateforme de gestion multi-réseaux sociaux.

## 📚 Table des Matières

### 🚀 Mise en Route
- **[SETUP.md](SETUP.md)** - Configuration initiale et architecture
- **[SETUP-GUIDE.md](SETUP-GUIDE.md)** - Guide de configuration pas à pas
- **[DEPLOYMENT-GUIDE.md](DEPLOYMENT-GUIDE.md)** - Guide de déploiement Supabase et Vercel

### 📖 Fonctionnalités
- **[FEATURES.md](FEATURES.md)** - Vue d'ensemble des fonctionnalités
- **[LANDING-PAGE-INTEGRATION.md](LANDING-PAGE-INTEGRATION.md)** - Landing page et authentification (NOUVEAU ✨)
- **[PROJECTS-SYSTEM.md](PROJECTS-SYSTEM.md)** - Système de gestion des projets (NOUVEAU ✨)

### 🔗 Intégrations OAuth
- **[OAUTH-SETUP.md](OAUTH-SETUP.md)** - Configuration OAuth pour chaque plateforme
- **[OAUTH-IMPLEMENTATION.md](OAUTH-IMPLEMENTATION.md)** - Implémentation technique OAuth
- **[INSTAGRAM-READY.md](INSTAGRAM-READY.md)** - Instagram prêt pour OAuth
- **[INSTAGRAM-ERROR-FIX.md](INSTAGRAM-ERROR-FIX.md)** - Résolution des erreurs Instagram

### 🛠️ Développement
- **[ARCHITECTURE.md](ARCHITECTURE.md)** - Architecture technique de l'application
- **[CODE-STANDARDS.md](CODE-STANDARDS.md)** - Standards de code et bonnes pratiques
- **[GUIDELINES.md](GUIDELINES.md)** - Guidelines du projet
- **[FEATURE-INLINE-CONNECT.md](FEATURE-INLINE-CONNECT.md)** - Connexion inline des comptes

### 🔐 Sécurité
- **[SECURITY.md](SECURITY.md)** - Politiques de sécurité et RLS

### 📝 Historique
- **[CHANGELOG.md](CHANGELOG.md)** - Journal des modifications
- **[NEXT-STEPS.md](NEXT-STEPS.md)** - Prochaines étapes du développement
- **[INTEGRATION-ROADMAP.md](INTEGRATION-ROADMAP.md)** - Roadmap d'intégration

### 🐛 Résolution de Problèmes
- **[VERCEL-FIX.md](VERCEL-FIX.md)** - Corrections liées à Vercel

### 📜 Crédits
- **[ATTRIBUTIONS.md](ATTRIBUTIONS.md)** - Crédits et attributions

## 🆕 Nouveautés Version 2.0 (2025-11-10)

### 🎨 Landing Page Complète
Une landing page professionnelle avec :
- Section Hero "1 publication = 12 plateformes"
- Présentation des fonctionnalités
- Visualisation multi-plateformes
- Plans tarifaires (Gratuit, Premium, Entreprise)
- Témoignages clients
- FAQ
- Authentification intégrée

👉 [Lire la documentation complète](LANDING-PAGE-INTEGRATION.md)

### 🔐 Authentification Supabase
- Système de connexion/inscription
- Routes protégées avec React Router
- Gestion de session en temps réel
- Résolution de l'erreur RLS ✅

### 🗂️ Système de Projets
Organisation des comptes sociaux par thématiques :
- Créer des projets (ex: Parfums, Sport, Mode)
- Assigner des comptes aux projets
- Publier uniquement sur les comptes d'un projet
- Gestion CRUD complète

👉 [Lire la documentation complète](PROJECTS-SYSTEM.md)

## 🎯 Démarrage Rapide

### 1. Pour les Développeurs

```bash
# Cloner le projet
git clone https://github.com/saidousoule/BasiraPublishing.git
cd BasiraPublishing

# Installer les dépendances
npm install

# Configurer les variables d'environnement
cp .env.example .env
# Éditer .env avec vos credentials Supabase

# Lancer en développement
npm run dev
```

### 2. Pour les Utilisateurs

1. **Visitez** [basirapublishing.com](https://basirapublishing.com)
2. **Créez un compte** (Essai gratuit)
3. **Connectez vos réseaux sociaux**
4. **Créez vos projets** pour organiser vos comptes
5. **Publiez** sur tous vos réseaux en un clic !

## 📋 Documents par Catégorie

### Configuration
- [SETUP.md](SETUP.md) - Architecture et configuration
- [SETUP-GUIDE.md](SETUP-GUIDE.md) - Guide pas à pas
- [OAUTH-SETUP.md](OAUTH-SETUP.md) - Configuration OAuth

### Fonctionnalités Principales
- [LANDING-PAGE-INTEGRATION.md](LANDING-PAGE-INTEGRATION.md) - Landing page et auth
- [PROJECTS-SYSTEM.md](PROJECTS-SYSTEM.md) - Système de projets
- [FEATURES.md](FEATURES.md) - Toutes les fonctionnalités

### Technique
- [ARCHITECTURE.md](ARCHITECTURE.md) - Architecture
- [OAUTH-IMPLEMENTATION.md](OAUTH-IMPLEMENTATION.md) - OAuth technique
- [CODE-STANDARDS.md](CODE-STANDARDS.md) - Standards de code

### Référence
- [CHANGELOG.md](CHANGELOG.md) - Historique des versions
- [NEXT-STEPS.md](NEXT-STEPS.md) - Roadmap
- [SECURITY.md](SECURITY.md) - Sécurité

## 🔍 Recherche Rapide

### Je veux...

**Configurer l'application**
→ [SETUP-GUIDE.md](SETUP-GUIDE.md)

**Comprendre l'authentification**
→ [LANDING-PAGE-INTEGRATION.md](LANDING-PAGE-INTEGRATION.md)

**Utiliser les projets**
→ [PROJECTS-SYSTEM.md](PROJECTS-SYSTEM.md)

**Configurer Instagram/TikTok/etc.**
→ [OAUTH-SETUP.md](OAUTH-SETUP.md)

**Comprendre l'architecture**
→ [ARCHITECTURE.md](ARCHITECTURE.md)

**Voir l'historique des changements**
→ [CHANGELOG.md](CHANGELOG.md)

**Résoudre un problème**
→ [INSTAGRAM-ERROR-FIX.md](INSTAGRAM-ERROR-FIX.md) ou [VERCEL-FIX.md](VERCEL-FIX.md)

## 🌟 Plateformes Supportées

BasiraPublishing supporte **12 plateformes sociales** :

1. **Instagram** - Photos, Reels, Stories
2. **TikTok** - Vidéos courtes
3. **YouTube** - Vidéos longues, Shorts
4. **Facebook** - Posts, Stories
5. **Twitter/X** - Tweets, Threads
6. **LinkedIn** - Posts professionnels
7. **Pinterest** - Épingles
8. **Telegram** - Messages
9. **WhatsApp** - Messages
10. **Snapchat** - Snaps, Stories
11. **Reddit** - Posts
12. **Threads** - Posts Meta

## 💡 Fonctionnalités Clés

### ✅ Disponibles Maintenant

- 🎨 **Landing Page Professionnelle**
- 🔐 **Authentification Supabase**
- 🗂️ **Gestion des Projets**
- 📝 **Création de Publications**
- 🖼️ **Bibliothèque Média**
- 🔗 **Connexion des Comptes**
- 📊 **Analytics** (interface prête)
- 🔍 **Recherche de Mots-Clés** (interface prête)
- ⚙️ **Paramètres**

### 🚧 En Développement

- 📅 **Planification** (Scheduler)
- 🤖 **IA pour génération de contenu**
- 📈 **Analytics en temps réel**
- 👥 **Collaboration d'équipe**
- 📱 **Application mobile**

## 🛠️ Stack Technique

- **Frontend** : React 18 + TypeScript + Vite
- **UI** : Tailwind CSS + Radix UI + Framer Motion
- **Backend** : Supabase (PostgreSQL + Auth + Storage)
- **Routing** : React Router Dom v7
- **Déploiement** : Vercel
- **OAuth** : Intégrations natives pour chaque plateforme

## 📊 Architecture

```
BasiraPublishing/
├── src/
│   ├── components/          # Composants React
│   │   ├── landing/        # Composants landing page
│   │   ├── DashboardLayout.tsx
│   │   ├── ProtectedRoute.tsx
│   │   └── ...
│   ├── pages/              # Pages principales
│   │   └── LandingPage.tsx
│   ├── api/                # API Supabase
│   │   └── projectsApi.ts
│   ├── types/              # Types TypeScript
│   │   └── project.ts
│   ├── lib/                # Utilitaires
│   │   └── supabase.ts
│   └── App.tsx             # Router principal
├── supabase/
│   └── migrations/         # Migrations SQL
├── docs/                   # 📚 Vous êtes ici !
└── public/
```

## 🤝 Contribution

Pour contribuer au projet :

1. Lisez [CODE-STANDARDS.md](CODE-STANDARDS.md)
2. Créez une branche pour votre feature
3. Testez vos modifications
4. Mettez à jour la documentation si nécessaire
5. Créez une Pull Request

## 📞 Support

- **Documentation** : Vous êtes au bon endroit !
- **Issues** : [GitHub Issues](https://github.com/saidousoule/BasiraPublishing/issues)
- **Email** : contact@basirapublishing.com
- **Site** : [basirapublishing.com](https://basirapublishing.com)

## 📄 Licence

Ce projet est sous licence propriétaire. Tous droits réservés.

---

**Dernière mise à jour** : 2025-11-10
**Version** : 2.0
**Auteur** : BasiraPublishing Team

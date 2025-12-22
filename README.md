# BasiraPublishing

> Plateforme de gestion multi-réseaux sociaux - Publiez sur 12 plateformes simultanément

[![Version](https://img.shields.io/badge/version-2.0-gold.svg)](docs/CHANGELOG.md)
[![Documentation](https://img.shields.io/badge/docs-complete-green.svg)](docs/README.md)
[![Deploy](https://img.shields.io/badge/deploy-vercel-black.svg)](https://basirapublishing.com)

## 🌟 Description

**BasiraPublishing** est une application web professionnelle permettant de gérer et publier du contenu simultanément sur **12 réseaux sociaux** différents. Idéal pour les community managers, créateurs de contenu et entreprises.

### 🎯 Fonctionnalités Principales

- 🎨 **Landing Page Professionnelle** - Page d'accueil avec présentation complète
- 🔐 **Authentification Supabase** - Système de connexion sécurisé
- 🗂️ **Gestion des Projets** - Organisez vos comptes par thématiques
- 📝 **Création de Publications** - Interface intuitive pour créer vos posts
- 🔗 **Connexion Multi-Comptes** - Gérez plusieurs comptes par plateforme
- 📊 **Analytics** - Suivez vos performances
- 🖼️ **Bibliothèque Média** - Gérez vos images et vidéos
- 🔍 **Recherche de Mots-Clés** - Optimisez votre contenu
- 📅 **Calendrier Unifié** - Planification avancée avec récurrence et timezone

## 🚀 Installation Rapide

### Prérequis

- Node.js 18+ et npm
- Compte Supabase
- Git

### 1. Cloner le Projet

```bash
git clone https://github.com/saidousoule/BasiraPublishing.git
cd BasiraPublishing
```

### 2. Installer les Dépendances

```bash
npm install
```

### 3. Configurer les Variables d'Environnement

Créez un fichier `.env` à la racine :

```env
VITE_SUPABASE_URL=votre_url_supabase
VITE_SUPABASE_ANON_KEY=votre_cle_anon
VITE_APP_URL=http://localhost:5173
```

### 4. Lancer en Développement

```bash
npm run dev
```

L'application sera accessible sur **http://localhost:5173**

## 📚 Documentation Complète

### 🔥 Commencer Ici

- **[📖 Index de la Documentation](docs/README.md)** - Point d'entrée principal
- **[🎯 Résumé d'Intégration](docs/RESUME-INTEGRATION.md)** - Vue d'ensemble rapide
- **[📝 Guide de Configuration](docs/SETUP-GUIDE.md)** - Configuration pas à pas

### 🎨 Nouveautés Version 2.0

- **[Landing Page & Authentification](docs/LANDING-PAGE-INTEGRATION.md)** - Nouveau système d'auth
- **[Système de Projets](docs/PROJECTS-SYSTEM.md)** - Organisation par thématiques
- **[Changelog](docs/CHANGELOG.md)** - Historique des changements

### 📅 Système de Calendrier Unifié (Décembre 2025)

- **Publications Récurrentes** - Programmez des posts quotidiens, hebdomadaires ou mensuels
- **Support Timezone Global** - 47 timezones disponibles pour publications internationales
- **Analytics de Planification** - Statistiques en temps réel sur vos posts planifiés
- **CalendarView Visuel** - Interface calendrier pour gérer toutes vos publications
- **Détection de Conflits** - Alertes si plusieurs posts planifiés simultanément
- **Batch Scheduling** - Importez et planifiez plusieurs posts d'un coup

**Fichiers clés:**
- [src/components/CalendarPage.tsx](src/components/CalendarPage.tsx) - Interface principale
- [src/components/calendar/RecurrenceSelector.tsx](src/components/calendar/RecurrenceSelector.tsx) - Gestion récurrence
- [src/components/calendar/TimezoneSelector.tsx](src/components/calendar/TimezoneSelector.tsx) - Sélection timezone
- [src/services/PostService.ts](src/services/PostService.ts) - Statistiques de planification
- [supabase/migrations/032_add_recurrence_support.sql](supabase/migrations/032_add_recurrence_support.sql) - Base de données

### 🔗 Intégrations OAuth

- **[Configuration OAuth](docs/OAUTH-SETUP.md)** - Guide par plateforme
- **[Implémentation OAuth](docs/OAUTH-IMPLEMENTATION.md)** - Documentation technique
- **[Guide OAuth](docs/README-OAUTH.md)** - Guide de démarrage OAuth

### 🛠️ Technique

- **[Architecture](docs/ARCHITECTURE.md)** - Architecture du système
- **[Standards de Code](docs/CODE-STANDARDS.md)** - Bonnes pratiques
- **[Sécurité](docs/SECURITY.md)** - Politiques de sécurité

### 📋 Guides Spécifiques

- **[Guide de Publication](docs/PUBLICATION_GUIDE.md)** - Créer et publier du contenu
- **[Fonctionnalités Complètes](docs/COMPLETE_CREATION_PAGE_FEATURES.md)** - Page de création
- **[Corrections RLS](docs/FIX_RLS_INSTRUCTIONS.md)** - Résolution des erreurs

## 🌐 Plateformes Supportées

<table>
  <tr>
    <td align="center">📸 Instagram</td>
    <td align="center">🎵 TikTok</td>
    <td align="center">📺 YouTube</td>
    <td align="center">📘 Facebook</td>
  </tr>
  <tr>
    <td align="center">🐦 Twitter/X</td>
    <td align="center">💼 LinkedIn</td>
    <td align="center">📌 Pinterest</td>
    <td align="center">✈️ Telegram</td>
  </tr>
  <tr>
    <td align="center">💬 WhatsApp</td>
    <td align="center">👻 Snapchat</td>
    <td align="center">🔴 Reddit</td>
    <td align="center">🧵 Threads</td>
  </tr>
</table>

## 🛠️ Stack Technique

- **Frontend**: React 18 + TypeScript + Vite
- **Routing**: React Router Dom v7
- **UI Components**: Radix UI
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Backend**: Supabase (PostgreSQL + Auth + Storage + RLS)
- **Déploiement**: Vercel
- **OAuth**: Intégrations natives pour chaque plateforme

## ✅ État des Fonctionnalités

### Disponibles ✅

- ✅ Landing Page professionnelle
- ✅ Authentification Supabase (inscription/connexion)
- ✅ Routes protégées avec React Router
- ✅ Système de projets (organisation par thématiques)
- ✅ Gestion des comptes connectés
- ✅ Création de publications multi-plateformes
- ✅ Bibliothèque de médias
- ✅ Interface Analytics
- ✅ Interface Recherche de mots-clés
- ✅ Page Paramètres
- ✅ Calendrier unifié avec récurrence
- ✅ Support 47 timezones
- ✅ Planification de posts
- ✅ Batch scheduling

### En Développement 🚧

- 🚧 Analytics en temps réel
- 🚧 Génération de contenu par IA
- 🚧 Collaboration d'équipe
- 🚧 Tests A/B de contenu
- 🚧 Modération de commentaires

## 🚀 Déploiement Production

### Déploiement sur Vercel

1. Push sur GitHub (déploiement automatique)
2. Ou utilisez la Vercel CLI :

```bash
vercel --prod
```

### Variables d'Environnement Vercel

Configurez dans les paramètres Vercel :

```
VITE_SUPABASE_URL=votre_url_production
VITE_SUPABASE_ANON_KEY=votre_cle_production
VITE_APP_URL=https://basirapublishing.com
```

## 📊 Architecture

```
BasiraPublishing/
├── src/
│   ├── components/       # Composants React
│   │   ├── landing/     # Landing page
│   │   └── ...
│   ├── pages/           # Pages principales
│   ├── api/             # API Supabase
│   ├── types/           # Types TypeScript
│   └── App.tsx          # Router principal
├── docs/                # 📚 Documentation complète
├── supabase/            # Migrations SQL
└── public/              # Assets statiques
```

## 🤝 Contribution

Les contributions sont les bienvenues ! Consultez [CODE-STANDARDS.md](docs/CODE-STANDARDS.md) pour les bonnes pratiques.

1. Fork le projet
2. Créez une branche (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

## 📞 Support & Contact

- 🌐 **Site Web**: [basirapublishing.com](https://basirapublishing.com)
- 📧 **Email**: contact@basirapublishing.com
- 📚 **Documentation**: [/docs](docs/)
- 🐛 **Issues**: [GitHub Issues](https://github.com/saidousoule/BasiraPublishing/issues)

## 📄 Licence

Ce projet est sous licence propriétaire. Tous droits réservés © 2025 BasiraPublishing.

## 🙏 Remerciements

- Design basé sur [UI/UX Design Multi-Réseaux Sociaux](https://www.figma.com/design/jJHY1Ifqh6RobsMMjo1e8L/UI-UX-Design-Multi-R%C3%A9seaux-Sociaux)
- Propulsé par [Supabase](https://supabase.com)
- Déployé sur [Vercel](https://vercel.com)

---

**Version actuelle**: 2.1.0 | **Dernière mise à jour**: 2025-12-23

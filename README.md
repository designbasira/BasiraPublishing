# BasiraPublishing
Publie tes posts sur plusieurs plateformes en même temps

## 🎯 Description
Application web permettant de publier du contenu simultanément sur plusieurs réseaux sociaux :
- Instagram
- TikTok
- YouTube
- Twitter/X
- LinkedIn
- Telegram

## 🎨 UI/UX Design
Ce projet suit le design "UI/UX Design Multi-Réseaux Sociaux".
Original Figma: https://www.figma.com/design/jJHY1Ifqh6RobsMMjo1e8L/UI-UX-Design-Multi-R%C3%A9seaux-Sociaux

## 🚀 Installation Rapide

### 1. Installer les dépendances
```bash
npm install
```

### 2. Configurer Supabase
- Créez un projet sur [Supabase](https://supabase.com)
- Copiez l'URL du projet et la clé anonyme
- Créez un fichier `.env` à la racine :

```env
VITE_SUPABASE_URL=votre_url_supabase
VITE_SUPABASE_ANON_KEY=votre_cle_anon
VITE_APP_URL=http://localhost:3000
```

### 3. Lancer le serveur
```bash
npm run dev
```

L'application sera accessible sur `http://localhost:3000`

## 🔐 Configuration OAuth

Pour connecter des comptes sociaux (Instagram, TikTok, etc.), consultez :
- **[README-OAUTH.md](README-OAUTH.md)** - Guide de configuration OAuth

## 📚 Documentation Complète

- **[NEXT-STEPS.md](docs/NEXT-STEPS.md)** - Prochaines étapes pour tester Instagram
- **[OAUTH-SETUP.md](docs/OAUTH-SETUP.md)** - Configuration OAuth pour chaque plateforme
- **[OAUTH-IMPLEMENTATION.md](docs/OAUTH-IMPLEMENTATION.md)** - Documentation technique OAuth
- **[ARCHITECTURE.md](docs/ARCHITECTURE.md)** - Architecture du système
- **[FEATURES.md](docs/FEATURES.md)** - Fonctionnalités implémentées

## 🛠️ Technologies

- **Frontend**: React 18 + TypeScript + Vite
- **UI**: Radix UI + Tailwind CSS
- **Animations**: Motion (Framer Motion)
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **OAuth**: Configuration complète pour 6 plateformes

## ✅ Fonctionnalités

- ✅ Interface utilisateur complète
- ✅ Authentification OAuth (Instagram, TikTok, YouTube, Twitter, LinkedIn, Telegram)
- ✅ Gestion des comptes connectés
- ✅ Création de posts multi-plateformes
- ✅ Bibliothèque de médias
- ✅ Analytics
- ✅ Recherche de mots-clés
- 🚧 Publication automatique (en cours)
- 🚧 Planification de posts (en cours)

## 🚀 Déploiement

Voir [SETUP-GUIDE.md](docs/SETUP-GUIDE.md) pour le déploiement sur Vercel.
# Force rebuild with env vars
# Rebuild with all environment variables

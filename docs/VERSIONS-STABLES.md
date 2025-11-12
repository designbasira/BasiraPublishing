# Versions Stables du Projet

Ce document liste toutes les versions stables du projet BasiraPublishing qui peuvent être restaurées en cas de besoin.

---

## TIKTOK-CONNEXION-FONCTIONNE

**Date:** 13 novembre 2025
**Tag Git:** `TIKTOK-CONNEXION-FONCTIONNE`
**Commit:** `08a25cf`

### Description
Version stable avec connexion TikTok OAuth complètement fonctionnelle et navigation React Router implémentée.

### Fonctionnalités incluses
- ✅ **Connexion TikTok OAuth** - Authentification complète avec TikTok API
- ✅ **Navigation React Router** - URLs uniques pour chaque page du dashboard
- ✅ **Redirection correcte** - Après OAuth, redirection vers `/comptes`
- ✅ **Badge de statut** - Affichage "Connecté" pour les comptes liés
- ✅ **Notifications Toast** - Feedback visuel après connexion
- ✅ **Statut API Active** - Connexion TikTok vérifiée et active

### Routes disponibles
| Route | Page | Description |
|-------|------|-------------|
| `/dashboard` | Dashboard | Page principale du tableau de bord |
| `/creer` | Créer | Création de nouvelles publications |
| `/media` | Média | Bibliothèque de médias |
| `/comptes` | Comptes | Gestion des comptes connectés |
| `/analytics` | Analytics | Statistiques et analyses |
| `/mots-cles` | Mots-clés | Recherche de mots-clés |
| `/parametres` | Paramètres | Configuration de l'application |
| `/auth/callback/:platform` | OAuth Callback | Gestion des retours OAuth |

### Configuration TikTok
```env
VITE_TIKTOK_CLIENT_KEY=sbawcwmqqdfczfstyo
VITE_TIKTOK_CLIENT_SECRET=XN4KEjiQSghhipMLkCZj5G1sJcNotV93
VITE_TIKTOK_REDIRECT_URI=https://basirapublishing.com/auth/callback/tiktok
```

**Scopes TikTok actifs:**
- `user.info.basic` - Informations de base (username, avatar, display_name)
- `video.upload` - Permission pour uploader des vidéos

**Note:** Le scope `user.info.stats` n'est PAS inclus dans cette version (causait des erreurs 401).

### Comment revenir à cette version

#### Option 1: Via le tag Git
```bash
git checkout TIKTOK-CONNEXION-FONCTIONNE
npm install
npm run dev
```

#### Option 2: Via le commit hash
```bash
git checkout 08a25cf
npm install
npm run dev
```

#### Option 3: Créer une nouvelle branche depuis ce tag
```bash
git checkout -b restore-tiktok-working TIKTOK-CONNEXION-FONCTIONNE
npm install
npm run dev
```

### Déploiement Vercel
Pour déployer cette version en production:
```bash
git checkout TIKTOK-CONNEXION-FONCTIONNE
vercel --prod
```

### Fichiers principaux modifiés

#### Navigation React Router
- `src/App.tsx` - Routes individuelles pour chaque page
- `src/components/DashboardLayout.tsx` - Conversion de state-based à URL-based navigation
- `src/components/OAuthCallback.tsx` - Redirection vers `/comptes`

#### OAuth TikTok
- `src/config/oauth.ts` - Configuration TikTok avec scopes
- `src/services/oauth/OAuthManager.ts` - Gestion des tokens et profils
- `src/components/ConnectedAccountsPage.tsx` - Affichage des comptes connectés

#### UI/UX
- `src/components/ui/toast.tsx` - Système de notifications
- Thème gold/dark avec glassmorphism

### Tests effectués
- ✅ Autorisation TikTok réussie
- ✅ Token exchange fonctionnel
- ✅ Profil utilisateur récupéré (username, avatar)
- ✅ Données sauvegardées dans Supabase
- ✅ Badge "Connecté" affiché
- ✅ Notification toast apparaît
- ✅ Navigation entre pages avec URLs correctes
- ✅ Boutons précédent/suivant du navigateur fonctionnent
- ✅ Accès direct via URL fonctionne

### Problèmes connus résolus
- ❌ ~~404 NOT_FOUND sur callback~~ → Fixé avec domaine stable
- ❌ ~~Variables avec `\n`~~ → Nettoyées avec `printf`
- ❌ ~~Redirection vers mauvaise page~~ → Fixé avec React Router
- ❌ ~~URL ne change pas~~ → Fixé avec navigation basée sur URL
- ❌ ~~Badge "Déconnecté" affiché~~ → Fixé avec redirection correcte

### Limitations connues
- Les statistiques TikTok (followers, videos) affichent "0" car le scope `user.info.stats` n'est pas activé
- Sandbox TikTok uniquement (pas en production TikTok)
- Uniquement les comptes de test TikTok peuvent se connecter

### Prochaines étapes possibles
1. Tester progressivement le scope `user.info.stats` pour obtenir les vraies statistiques
2. Ajouter d'autres plateformes (Instagram, YouTube, etc.)
3. Implémenter la publication de vidéos TikTok
4. Ajouter la gestion des brouillons
5. Implémenter l'upload de médias

---

## Comment utiliser ce document

Quand vous voulez revenir à une version stable:
1. Identifiez le tag dans ce document
2. Utilisez les commandes fournies pour checkout le tag
3. Réinstallez les dépendances si nécessaire
4. Redéployez sur Vercel

**Important:** Toujours créer un commit ou un tag avant de faire des changements majeurs!

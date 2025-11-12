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

## TIKTOK-STATS-COMPLET

**Date:** 13 novembre 2025
**Tag Git:** `TIKTOK-STATS-COMPLET`
**Commit:** `703991f`

### Description
Version stable avec statistiques TikTok complètes (abonnés + publications) et bouton Actualiser fonctionnel. Toutes les fonctionnalités OAuth TikTok sont opérationnelles.

### Fonctionnalités incluses
- ✅ **Connexion TikTok OAuth** - Authentification complète avec TikTok API
- ✅ **Statistiques complètes TikTok** - Abonnés ET publications affichés
- ✅ **Scope user.info.stats** - Récupération des vraies données utilisateur
- ✅ **Bouton Actualiser fonctionnel** - Rafraîchit les données sans se déconnecter
- ✅ **Navigation React Router** - URLs uniques pour chaque page du dashboard
- ✅ **Redirection correcte** - Après OAuth, redirection vers `/comptes`
- ✅ **Badge de statut** - Affichage "Connecté" pour les comptes liés
- ✅ **Notifications Toast** - Feedback visuel après connexion et actualisation
- ✅ **Statut API Active** - Connexion TikTok vérifiée et active
- ✅ **Migration SQL** - Colonne `posts_count` ajoutée à Supabase

### Configuration TikTok
```env
VITE_TIKTOK_CLIENT_KEY=sbawcwmqqdfczfstyo
VITE_TIKTOK_CLIENT_SECRET=XN4KEjiQSghhipMLkCZj5G1sJcNotV93
VITE_TIKTOK_REDIRECT_URI=https://basirapublishing.com/auth/callback/tiktok
```

**Scopes TikTok actifs:**
- `user.info.basic` - Informations de base (username, avatar, display_name)
- `user.info.stats` - **NOUVEAU** - Statistiques utilisateur (followers, videos)
- `video.upload` - Permission pour uploader des vidéos

**Champs API TikTok demandés:**
- `open_id`, `union_id` - Identifiants utilisateur
- `avatar_url`, `display_name` - Informations de profil
- `follower_count` - **NOUVEAU** - Nombre d'abonnés
- `video_count` - **NOUVEAU** - Nombre de vidéos/publications

### Migration SQL requise
Cette version nécessite l'exécution de la migration SQL `003_add_posts_count.sql`:

```sql
ALTER TABLE social_connections
ADD COLUMN IF NOT EXISTS posts_count TEXT DEFAULT '0';
```

**Instructions détaillées:** Voir `supabase/APPLY-MIGRATION-003.md`

### Comment revenir à cette version

#### Option 1: Via le tag Git
```bash
git checkout TIKTOK-STATS-COMPLET
npm install
npm run dev
```

#### Option 2: Via le commit hash
```bash
git checkout 703991f
npm install
npm run dev
```

#### Option 3: Créer une nouvelle branche depuis ce tag
```bash
git checkout -b restore-tiktok-stats TIKTOK-STATS-COMPLET
npm install
npm run dev
```

### Déploiement Vercel
Pour déployer cette version en production:
```bash
git checkout TIKTOK-STATS-COMPLET

# IMPORTANT: Appliquer d'abord la migration SQL dans Supabase
# Voir supabase/APPLY-MIGRATION-003.md

vercel --prod
```

### Fichiers principaux modifiés

#### OAuth TikTok avec statistiques
- `src/config/oauth.ts` - Ajout du scope `user.info.stats`
- `src/services/oauth/OAuthManager.ts` - Demande des champs `follower_count` et `video_count`
- `src/components/OAuthCallback.tsx` - Extraction et sauvegarde de `posts_count`
- `src/components/ConnectedAccountsPage.tsx` - Affichage de `postsCount` et bouton Actualiser

#### Migration Supabase
- `supabase/migrations/003_add_posts_count.sql` - Ajout colonne `posts_count`
- `supabase/APPLY-MIGRATION-003.md` - Documentation de la migration

#### Bouton Actualiser
- `handleRefresh()` dans `ConnectedAccountsPage.tsx` - Rafraîchit les données depuis l'API
- Récupère `follower_count` et `video_count` en temps réel
- Met à jour Supabase sans déconnecter l'utilisateur
- Affiche toast de confirmation

### Tests effectués
- ✅ Autorisation TikTok réussie avec scope `user.info.stats`
- ✅ Token exchange fonctionnel
- ✅ Profil utilisateur récupéré avec statistiques complètes
- ✅ **Nombre réel d'abonnés affiché** (ex: 48 abonnés)
- ✅ **Nombre réel de publications affiché** (vidéos TikTok)
- ✅ Données sauvegardées dans Supabase (avec `posts_count`)
- ✅ Badge "Connecté" affiché
- ✅ Notification toast apparaît (connexion + actualisation)
- ✅ **Bouton Actualiser fonctionne** - Rafraîchit les stats sans se déconnecter
- ✅ Navigation entre pages avec URLs correctes
- ✅ Boutons précédent/suivant du navigateur fonctionnent
- ✅ Accès direct via URL fonctionne

### Problèmes connus résolus
- ❌ ~~404 NOT_FOUND sur callback~~ → Fixé avec domaine stable
- ❌ ~~Variables avec `\n`~~ → Nettoyées avec `printf`
- ❌ ~~Redirection vers mauvaise page~~ → Fixé avec React Router
- ❌ ~~URL ne change pas~~ → Fixé avec navigation basée sur URL
- ❌ ~~Badge "Déconnecté" affiché~~ → Fixé avec redirection correcte
- ❌ ~~Statistiques affichent "0"~~ → **FIXÉ** avec scope `user.info.stats`
- ❌ ~~Erreur 401 scope_not_authorized~~ → **FIXÉ** avec test progressif
- ❌ ~~Colonne posts_count manquante~~ → **FIXÉ** avec migration SQL
- ❌ ~~Bouton Actualiser ne fait rien~~ → **FIXÉ** avec appel API réel

### Test progressif effectué (scope user.info.stats)
Pour éviter les erreurs, le scope `user.info.stats` a été testé progressivement:

1. **Étape 1** - Ajouter le scope `user.info.stats` (sans demander de champs) → ✅ Succès
2. **Étape 2** - Ajouter `follower_count` dans les champs demandés → ✅ Succès
3. **Étape 3** - Ajouter `video_count` dans les champs demandés → ✅ Succès
4. **Étape 4** - Extraire et sauvegarder `posts_count` → ✅ Succès (après migration SQL)
5. **Étape 5** - Afficher dans l'interface → ✅ Succès
6. **Étape 6** - Bouton Actualiser fonctionnel → ✅ Succès

### Fonctionnalités du bouton Actualiser
Le bouton "Actualiser" permet de mettre à jour les statistiques sans se déconnecter:

- Récupère les données en temps réel depuis l'API TikTok
- Met à jour `followers_count` (abonnés)
- Met à jour `posts_count` (publications)
- Met à jour `last_sync_at` (dernière synchronisation)
- Affiche une notification toast de confirmation
- Fonctionne pour TikTok, Instagram, YouTube
- Animation de chargement (icône qui tourne)
- Gestion d'erreurs avec toast d'erreur

### Limitations connues
- Sandbox TikTok uniquement (pas en production TikTok)
- Uniquement les comptes de test TikTok peuvent se connecter
- Les statistiques ne se rafraîchissent pas automatiquement (utiliser le bouton Actualiser)

### Prochaines étapes possibles
1. Ajouter d'autres plateformes (Instagram, YouTube, etc.)
2. Implémenter la publication de vidéos TikTok
3. Ajouter l'actualisation automatique des statistiques (toutes les heures)
4. Ajouter des graphiques d'évolution des statistiques
5. Ajouter la gestion des brouillons
6. Implémenter l'upload de médias

### Notes importantes pour le déploiement
⚠️ **IMPORTANT:** Cette version nécessite l'exécution de la migration SQL `003_add_posts_count.sql` dans Supabase **AVANT** le déploiement du code.

Sans cette migration, vous verrez:
- ❌ Erreur lors de la sauvegarde: colonne `posts_count` n'existe pas
- ❌ Publications affichent "0" même après connexion

**Solution:**
1. Exécutez la migration dans Supabase SQL Editor
2. Déployez le code sur Vercel
3. Reconnectez vos comptes pour voir les vraies statistiques

---

## Comment utiliser ce document

Quand vous voulez revenir à une version stable:
1. Identifiez le tag dans ce document
2. Utilisez les commandes fournies pour checkout le tag
3. Réinstallez les dépendances si nécessaire
4. Redéployez sur Vercel

**Important:** Toujours créer un commit ou un tag avant de faire des changements majeurs!

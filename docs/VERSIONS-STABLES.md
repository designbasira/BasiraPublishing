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

## TIKTOK-META-BLOCKED

**Date:** 14 novembre 2025
**Tag Git:** `TIKTOK-META-BLOCKED`
**Commit:** `6a05403`

### Description
Version stable avec TikTok fonctionnel et blocage explicite d'Instagram, WhatsApp et Threads. Messages clairs expliquant pourquoi ces plateformes Meta ne sont pas disponibles en mode Développement.

### Fonctionnalités incluses
Toutes les fonctionnalités de `TIKTOK-ACCOUNT-SWITCHING` PLUS:
- ✅ **Blocage Instagram** - Popup expliquant que c'est Facebook déguisé
- ✅ **Blocage WhatsApp** - Popup expliquant la complexité de WhatsApp Business API
- ✅ **Blocage Threads** - Popup expliquant que c'est Meta et nécessite App Review
- ✅ **Messages éducatifs** - L'utilisateur comprend pourquoi ces plateformes sont bloquées
- ✅ **Expérience utilisateur claire** - Pas de confusion sur les limitations

### Nouveaux popups de blocage

#### 🚫 Instagram
```
Instagram non disponible en mode Développement

⚠️ IMPORTANT: Actuellement, "se connecter à Instagram" connecte en réalité
votre profil FACEBOOK (pas Instagram).

Pour avoir le VRAI Instagram, il faut:

1. Facebook App Review (permissions instagram_basic, instagram_content_publish)
2. Un compte Instagram BUSINESS (pas personnel)
3. Une Page Facebook liée à ce compte Instagram Business

Sans ces prérequis, vous verrez seulement votre profil Facebook déguisé
en "Instagram".

➡️ Pour le moment, utilisez Facebook directement.
➡️ Instagram sera disponible après Facebook App Review.
```

#### 🚫 WhatsApp Business
```
WhatsApp Business non disponible

WhatsApp Business API nécessite une configuration très complexe:

1. Compte WhatsApp Business (application verte)
2. Facebook Business Manager vérifié
3. Vérification d'entreprise Facebook (plusieurs semaines)
4. Numéro de téléphone professionnel dédié
5. Facebook App Review pour permissions WhatsApp

Cette configuration nécessite des prérequis professionnels avancés.

➡️ WhatsApp sera configuré plus tard en production.
```

#### 🚫 Threads
```
Threads non disponible en mode Développement

Threads appartient à Meta/Facebook et nécessite:

1. Facebook App Review (permissions threads_basic, threads_content_publish)
2. Compte Instagram lié (Threads est lié à Instagram)
3. API Threads séparée nécessitant validation Meta

Même système que Instagram - nécessite App Review.

➡️ Pour le moment, utilisez Facebook directement.
➡️ Threads sera disponible après Facebook App Review.
```

### Configuration TikTok
Identique à `TIKTOK-ACCOUNT-SWITCHING`:
```env
VITE_TIKTOK_CLIENT_KEY=sbawcwmqqdfczfstyo
VITE_TIKTOK_CLIENT_SECRET=XN4KEjiQSghhipMLkCZj5G1sJcNotV93
VITE_TIKTOK_REDIRECT_URI=https://basirapublishing.com/auth/callback/tiktok
```

**Scopes TikTok actifs:**
- `user.info.basic` - Informations de base
- `user.info.stats` - Statistiques utilisateur
- `video.upload` - Upload vidéos

### Comment revenir à cette version

#### Option 1: Via le tag Git
```bash
git checkout TIKTOK-META-BLOCKED
npm install
npm run dev
```

#### Option 2: Via le commit hash
```bash
git checkout 6a05403
npm install
npm run dev
```

#### Option 3: Créer une nouvelle branche depuis ce tag
```bash
git checkout -b restore-meta-blocked TIKTOK-META-BLOCKED
npm install
npm run dev
```

### Déploiement Vercel
Pour déployer cette version en production:
```bash
git checkout TIKTOK-META-BLOCKED

# IMPORTANT: Appliquer d'abord la migration SQL dans Supabase
# Voir supabase/APPLY-MIGRATION-003.md

vercel --prod
```

### Fichiers modifiés

#### Blocage des plateformes Meta
- `src/components/ConnectedAccountsPage.tsx` - Ajout de 3 blocs de vérification:
  - Instagram: lignes 237-252
  - WhatsApp: lignes 254-269
  - Threads: lignes 271-285
- Chaque bloc affiche un `alert()` avec message explicatif et annule la connexion

### Plateformes disponibles

| Plateforme | Statut | Description |
|------------|--------|-------------|
| TikTok | ✅ Fonctionnel | Connexion + Statistiques + Avertissement changement de compte |
| Instagram | 🚫 Bloqué | Nécessite Facebook App Review + compte Business |
| WhatsApp | 🚫 Bloqué | Nécessite Business Manager + vérification entreprise |
| Threads | 🚫 Bloqué | Nécessite Facebook App Review + compte Instagram |
| Facebook | ⚠️ Non configuré | À configurer (sera utilisé à la place d'Instagram/Threads) |
| YouTube | ⚠️ Non configuré | À configurer |
| Twitter/X | ⚠️ Non configuré | Credentials sauvegardés dans `docs/TWITTER-CREDENTIALS.md` |
| LinkedIn | ⚠️ Non configuré | À configurer |
| Pinterest | ⚠️ Non configuré | À configurer |
| Snapchat | ⚠️ Non configuré | À configurer |
| Reddit | ⚠️ Non configuré | À configurer |
| Telegram | ⚠️ Non configuré | À configurer |

### Tests effectués
- ✅ Clic sur "Connecter" Instagram → Popup s'affiche → Connexion annulée
- ✅ Clic sur "Connecter" WhatsApp → Popup s'affiche → Connexion annulée
- ✅ Clic sur "Connecter" Threads → Popup s'affiche → Connexion annulée
- ✅ TikTok fonctionne toujours normalement
- ✅ Avertissement TikTok (changement de compte) toujours présent
- ✅ Bouton Actualiser TikTok toujours fonctionnel
- ✅ Statistiques TikTok toujours affichées

### Problèmes résolus

**Problème:** Les utilisateurs cliquent sur Instagram/WhatsApp/Threads et se retrouvent avec des connexions limitées ou non fonctionnelles, sans comprendre pourquoi.

**Solution:** Messages de blocage explicites qui:
- Expliquent clairement pourquoi la plateforme n'est pas disponible
- Listent les prérequis nécessaires (App Review, compte Business, etc.)
- Orientent vers des alternatives (Facebook directement)
- Indiquent quand ces plateformes seront disponibles (après App Review)

**Résultat:** L'utilisateur comprend les limitations et n'est pas frustré par des fonctionnalités incomplètes.

### Documentation associée

**Twitter/X credentials:**
- Les credentials Twitter sont sauvegardés dans `docs/TWITTER-CREDENTIALS.md`
- Prêts à être intégrés une fois le code stabilisé
- Client ID: `UnQ2MWdBNmhjWVhtQUNCdlBMRUU6MTpjaQ`
- Plan Free (lecture seule)

### Limitations connues
- Sandbox TikTok uniquement (pas en production TikTok)
- Uniquement les comptes de test TikTok peuvent se connecter
- Instagram, WhatsApp, Threads bloqués jusqu'à Facebook App Review
- Autres plateformes (YouTube, Facebook, Twitter, LinkedIn, etc.) pas encore configurées

### Prochaines étapes possibles
1. **Activer Twitter/X** - Intégrer les credentials sauvegardés
2. **Configurer Facebook** - Pour remplacer Instagram/Threads en dev
3. **Configurer YouTube** - Avec Google OAuth
4. **Configurer LinkedIn** - OAuth professionnel
5. **Configurer Pinterest, Snapchat, Reddit, Telegram**
6. **Soumettre Facebook App Review** - Pour débloquer Instagram/WhatsApp/Threads
7. **Implémenter la publication** - Tester publication sur plateformes disponibles

### Notes importantes

✅ **Version recommandée pour continuer le développement:** Cette version est stable et claire sur les limitations. Elle inclut:
- TikTok complètement fonctionnel
- Blocages explicites pour plateformes Meta
- Documentation complète
- Base solide pour ajouter d'autres plateformes

⚠️ **Migration SQL requise:** Comme `TIKTOK-ACCOUNT-SWITCHING`, cette version nécessite la migration `003_add_posts_count.sql`.

📝 **Twitter prêt:** Les credentials Twitter sont sauvegardés et prêts à être intégrés quand vous le souhaitez.

---

## Comment utiliser ce document

Quand vous voulez revenir à une version stable:
1. Identifiez le tag dans ce document
2. Utilisez les commandes fournies pour checkout le tag
3. Réinstallez les dépendances si nécessaire
4. Redéployez sur Vercel

**Important:** Toujours créer un commit ou un tag avant de faire des changements majeurs!

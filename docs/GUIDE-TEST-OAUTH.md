# Guide de Test OAuth - Réseaux Sociaux

**Date:** 2025-11-14
**Objectif:** Tester la connexion OAuth pour chaque réseau social configuré

---

## 🎯 Réseaux Prêts à Tester

### ✅ **4 Réseaux Entièrement Configurés**

1. **Facebook** ⭐ (Le plus simple)
2. **TikTok** ⭐ (Sandbox configuré)
3. **Instagram** ⭐ (Via Facebook App)
4. **YouTube** ⭐ (Credentials ajoutés)

---

## 📋 Checklist de Test par Réseau

### 1. **Facebook** 🔵 (PRIORITÉ #1)

**Pourquoi commencer ici ?**
- Configuration la plus simple
- Credentials hardcodés (pas de problème d'env)
- Permet de valider tout le système OAuth

**Configuration actuelle :**
```
App ID: 24854724030832799
App Secret: 0d17cb689894977544aa6a81161774f6
Redirect URI: https://basirapublishing.com/auth/callback/facebook
Scopes: public_profile
```

**Étapes de test :**

1. **Vérifier dans Facebook Developer Portal**
   - URL: https://developers.facebook.com/apps/24854724030832799
   - Vérifier que l'app est en mode "Development"
   - Vérifier les redirect URIs configurés :
     - `https://basirapublishing.com/auth/callback/facebook`
     - `http://localhost:5173/auth/callback/facebook` (pour dev local)

2. **Démarrer l'application**
   ```bash
   npm run dev
   ```

3. **Tester la connexion**
   - Aller sur `/comptes` dans l'app
   - Cliquer sur "Connecter Facebook"
   - Vérifier que vous êtes redirigé vers Facebook OAuth
   - Accepter les permissions
   - Vérifier le callback et le stockage

4. **Vérifier dans Supabase**
   - Table: `social_connections`
   - Vérifier qu'une ligne avec `platform = 'facebook'` existe
   - Vérifier que `access_token` est stocké
   - Vérifier que `username` est rempli

**URL de test manuel (générée par le code) :**
```
https://www.facebook.com/v18.0/dialog/oauth?redirect_uri=https://basirapublishing.com/auth/callback/facebook&response_type=code&scope=public_profile&client_id=24854724030832799&state=<random>
```

**Résultat attendu :**
- ✅ Redirection vers Facebook
- ✅ Popup de permissions Facebook
- ✅ Redirection vers `/auth/callback/facebook?code=...`
- ✅ Message "Connexion à facebook réussie !"
- ✅ Redirection vers `/comptes`
- ✅ Carte Facebook affichée comme "Connecté"

---

### 2. **TikTok** 🎵 (PRIORITÉ #2)

**Configuration actuelle :**
```
Client Key: sbawcwmqqdfczfstyo
Client Secret: XN4KEjiQSghhipMLkCZj5G1sJcNotV93
Redirect URI: https://basirapublishing.com/auth/callback/tiktok
Mode: SANDBOX
Scopes: user.info.basic, user.info.stats, video.upload
```

**Étapes de test :**

1. **Vérifier dans TikTok Developer Portal**
   - URL: https://developers.tiktok.com/apps
   - Vérifier que l'app "Basirapublishing" est en mode Sandbox
   - Vérifier les redirect URIs
   - Vérifier que Login Kit est activé

2. **Tester la connexion**
   - Aller sur `/comptes`
   - Cliquer sur "Connecter TikTok"
   - ⚠️ **Note:** Sandbox = compte test uniquement
   - Accepter les permissions
   - Vérifier le callback

3. **Vérifier les données récupérées**
   - `username` = display_name
   - `followers_count` = follower_count
   - `posts_count` = video_count
   - `profile_data` = données complètes

**Résultat attendu :**
- ✅ Redirection vers TikTok OAuth
- ✅ Permissions demandées (Login, Stats, Upload)
- ✅ Callback avec code
- ✅ Récupération du profil
- ✅ Stockage dans Supabase

---

### 3. **Instagram** 📸 (PRIORITÉ #3)

**⚠️ Prérequis Importants :**
- Compte Instagram **Business** ou **Creator**
- Lié à une **Page Facebook**
- Même App ID que Facebook

**Configuration actuelle :**
```
App ID: 24854724030832799 (même que Facebook)
Redirect URI: https://basirapublishing.com/auth/callback/facebook
Scopes: public_profile
```

**Étapes de test :**

1. **Préparer le compte Instagram**
   - Convertir en compte Business/Creator
   - Lier à une Page Facebook
   - Vérifier la connexion dans paramètres Instagram

2. **Tester la connexion**
   - Aller sur `/comptes`
   - Cliquer sur "Connecter Instagram"
   - ⚠️ Utilise Facebook Login
   - Accepter les permissions
   - Vérifier le callback

3. **Note importante**
   - Mode Development = `public_profile` uniquement
   - Pour `instagram_basic`, il faut App Review
   - Pour l'instant, connexion via Facebook pour préparer

**Résultat attendu :**
- ✅ Redirection vers Facebook (normal)
- ✅ Connexion Facebook réussie
- ⚠️ Données Instagram limitées (mode dev)
- 📝 Prépare pour future intégration Instagram API

---

### 4. **YouTube** 📺 (PRIORITÉ #4)

**Configuration actuelle :**
```
Client ID: 320918778481-neebgd9a37fv5vuh4fb47krss54amjs3.apps.googleusercontent.com
Client Secret: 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
Redirect URI: https://basirapublishing.com/auth/callback/youtube
Scopes: youtube.readonly, youtube.upload, userinfo.profile
```

**Étapes de test :**

1. **Vérifier dans Google Cloud Console**
   - URL: https://console.cloud.google.com
   - Projet: Vérifier que YouTube Data API v3 est activée
   - Vérifier les redirect URIs dans OAuth 2.0

2. **Tester la connexion**
   - Aller sur `/comptes`
   - Cliquer sur "Connecter YouTube"
   - Connexion Google OAuth
   - Sélectionner le compte YouTube
   - Accepter les permissions

3. **Vérifier les données récupérées**
   - `username` = nom de la chaîne
   - `followers_count` = subscriber count
   - `profile_data` = snippet + statistics

**Résultat attendu :**
- ✅ Redirection vers Google OAuth
- ✅ Sélection du compte Google
- ✅ Permissions YouTube demandées
- ✅ Callback avec code
- ✅ Récupération des infos chaîne
- ✅ Stockage dans Supabase

---

## 🔧 Configuration des Developer Portals

### Facebook/Instagram
**URL:** https://developers.facebook.com/apps/24854724030832799

**Redirect URIs à configurer :**
```
https://basirapublishing.com/auth/callback/facebook
http://localhost:5173/auth/callback/facebook
```

**OAuth Settings :**
- Type d'app: Website
- Mode: Development
- Permissions: public_profile

---

### TikTok
**URL:** https://developers.tiktok.com/apps

**Redirect URIs à configurer :**
```
https://basirapublishing.com/auth/callback/tiktok
```

**Settings :**
- Mode: Sandbox
- Login Kit: Activé
- Scopes: user.info.basic, user.info.stats, video.upload

---

### YouTube (Google Cloud)
**URL:** https://console.cloud.google.com

**APIs à activer :**
- YouTube Data API v3

**Redirect URIs à configurer :**
```
https://basirapublishing.com/auth/callback/youtube
http://localhost:5173/auth/callback/youtube
```

**Scopes :**
- `https://www.googleapis.com/auth/youtube.readonly`
- `https://www.googleapis.com/auth/youtube.upload`
- `https://www.googleapis.com/auth/userinfo.profile`

---

## 🐛 Dépannage

### Erreur "redirect_uri_mismatch"
**Solution :** Vérifier que l'URI dans le Developer Portal correspond EXACTEMENT à celui généré par l'app

### Erreur "invalid_client"
**Solution :** Vérifier Client ID et Client Secret dans `.env` et `oauth.ts`

### Callback ne fonctionne pas
**Solution :**
1. Vérifier que la route `/auth/callback/:platform` existe
2. Vérifier les logs dans la console
3. Vérifier sessionStorage (`oauth_platform`)

### Token non stocké dans Supabase
**Solution :**
1. Vérifier la connexion Supabase
2. Vérifier les RLS policies sur `social_connections`
3. Vérifier les logs dans `OAuthCallback.tsx`

---

## 📊 Suivi des Tests

### Résultats de Test

| Réseau     | OAuth OK | Callback OK | Stockage OK | Notes |
|------------|----------|-------------|-------------|-------|
| Facebook   | ⏳       | ⏳          | ⏳          | À tester |
| TikTok     | ⏳       | ⏳          | ⏳          | Sandbox |
| Instagram  | ⏳       | ⏳          | ⏳          | Via Facebook |
| YouTube    | ⏳       | ⏳          | ⏳          | À tester |

**Instructions :** Remplacer ⏳ par ✅ ou ❌ après chaque test

---

## 🚀 Ordre de Test Recommandé

1. **Facebook** (30 min) - Valider le système OAuth de base
2. **TikTok** (30 min) - Tester le flow complet
3. **YouTube** (30 min) - Tester Google OAuth
4. **Instagram** (1h) - Plus complexe, nécessite compte Business

**Temps total estimé :** 2-3 heures

---

## ✅ Prochaines Étapes Après Tests

Une fois ces 4 réseaux validés :

1. **Débloquer Twitter** - Corriger le problème PKCE
2. **Configurer LinkedIn** - Créer l'app et obtenir credentials
3. **Configurer Pinterest** - Créer l'app
4. **Configurer Reddit** - Créer l'app
5. **Configurer Telegram** - Créer un bot
6. **Configurer Threads, Snapchat, WhatsApp** - Plus complexes

---

## 📝 Notes Importantes

- **Mode Development** = Permissions limitées (ex: `public_profile` seulement)
- **App Review** nécessaire pour permissions avancées (Instagram, Facebook)
- **TikTok Sandbox** = Comptes test uniquement, pas de production
- **YouTube** = Nécessite Google Cloud Project actif

---

**Prêt à tester ? Commencez par Facebook !** 🚀

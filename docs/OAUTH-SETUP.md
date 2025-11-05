# Configuration OAuth - Guide Complet

Ce guide vous explique comment obtenir les credentials OAuth pour chaque plateforme sociale.

## Vue d'ensemble

Pour permettre aux utilisateurs de connecter leurs comptes sociaux, vous devez :
1. Créer une application OAuth sur chaque plateforme
2. Obtenir les Client ID et Client Secret
3. Configurer les URLs de redirection
4. Ajouter les credentials dans votre fichier `.env`

## URLs de Callback

Toutes les plateformes redirigent vers : `http://localhost:3000/auth/callback/{platform}`

En production, remplacez `http://localhost:3000` par votre domaine.

---

## 1. Instagram (via Facebook)

### Étape 1 : Créer une App Facebook
1. Allez sur [Facebook Developers](https://developers.facebook.com)
2. Cliquez sur **My Apps** → **Create App**
3. Choisissez le type : **Business**
4. Remplissez les informations de base

### Étape 2 : Configurer Instagram
1. Dans le dashboard de l'app, cliquez sur **Add Product**
2. Sélectionnez **Instagram** → **Instagram Basic Display**
3. Créez une nouvelle **Instagram App**
4. Configurez les paramètres :
   - **Valid OAuth Redirect URIs** : `http://localhost:3000/auth/callback/instagram`
   - **Deauthorize Callback URL** : `http://localhost:3000/auth/deauthorize`
   - **Data Deletion Request URL** : `http://localhost:3000/auth/delete`

### Étape 3 : Obtenir les Credentials
- **Instagram App ID** : Visible dans Basic Display
- **Instagram App Secret** : Cliquez sur "Show" pour le voir

### Variables d'environnement
```env
VITE_INSTAGRAM_CLIENT_ID=your_instagram_app_id
VITE_INSTAGRAM_CLIENT_SECRET=your_instagram_app_secret
```

### Limitations
- Nécessite un compte Instagram Business ou Creator
- Doit être lié à une Page Facebook

---

## 2. TikTok

### Étape 1 : Créer une App
1. Allez sur [TikTok Developers](https://developers.tiktok.com)
2. Connectez-vous avec votre compte TikTok
3. Cliquez sur **Manage Apps** → **Create App**

### Étape 2 : Configurer l'App
1. Remplissez les informations de base
2. Sélectionnez les produits :
   - **Login Kit** (pour l'authentification)
   - **Content Posting API** (pour publier du contenu)
3. Ajoutez la Redirect URL : `http://localhost:3000/auth/callback/tiktok`

### Étape 3 : Obtenir les Credentials
- **Client Key** : Visible dans App Details
- **Client Secret** : Visible dans App Details

### Variables d'environnement
```env
VITE_TIKTOK_CLIENT_KEY=your_client_key
VITE_TIKTOK_CLIENT_SECRET=your_client_secret
```

### Limitations
- Nécessite une revue de l'app pour accès production
- Mode sandbox disponible pour les tests

---

## 3. YouTube (via Google)

### Étape 1 : Créer un Projet Google Cloud
1. Allez sur [Google Cloud Console](https://console.cloud.google.com)
2. Créez un nouveau projet
3. Activez l'API YouTube Data API v3 :
   - **APIs & Services** → **Library**
   - Recherchez "YouTube Data API v3"
   - Cliquez sur **Enable**

### Étape 2 : Créer des Credentials OAuth
1. **APIs & Services** → **Credentials**
2. **Create Credentials** → **OAuth client ID**
3. Type d'application : **Web application**
4. Configurez :
   - **Authorized JavaScript origins** : `http://localhost:3000`
   - **Authorized redirect URIs** : `http://localhost:3000/auth/callback/youtube`

### Étape 3 : Obtenir les Credentials
- **Client ID** : Affiché après création
- **Client Secret** : Affiché après création

### Variables d'environnement
```env
VITE_YOUTUBE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
VITE_YOUTUBE_CLIENT_SECRET=your_client_secret
```

### Permissions requises
- `youtube.upload` : Pour télécharger des vidéos
- `youtube.readonly` : Pour lire les informations du canal

---

## 4. Twitter/X (OAuth 2.0)

### Étape 1 : Créer une App Developer
1. Allez sur [Twitter Developer Portal](https://developer.twitter.com)
2. Créez un compte développeur (gratuit)
3. **Projects & Apps** → **Create Project**
4. Créez une **App** dans le projet

### Étape 2 : Configurer OAuth 2.0
1. Dans les paramètres de l'app :
   - **User authentication settings** → **Set up**
   - Type : **Web App**
   - **App permissions** : Read and Write
   - **Callback URI** : `http://localhost:3000/auth/callback/twitter`
   - **Website URL** : `http://localhost:3000`

### Étape 3 : Obtenir les Credentials
- **Client ID** : Dans OAuth 2.0 Client ID
- **Client Secret** : Dans OAuth 2.0 Client Secret

### Variables d'environnement
```env
VITE_TWITTER_CLIENT_ID=your_client_id
VITE_TWITTER_CLIENT_SECRET=your_client_secret
```

### Limitations
- API v2 gratuite limitée à 1,500 tweets/mois
- Nécessite un abonnement pour plus de fonctionnalités

---

## 5. LinkedIn

### Étape 1 : Créer une App LinkedIn
1. Allez sur [LinkedIn Developers](https://www.linkedin.com/developers)
2. **Create App**
3. Remplissez les informations de base
4. Vérifiez l'app avec votre compte

### Étape 2 : Demander les Permissions
1. Dans l'onglet **Products**, demandez :
   - **Sign In with LinkedIn**
   - **Share on LinkedIn**
2. Attendez l'approbation (généralement instantanée)

### Étape 3 : Configurer OAuth
1. **Auth** → **Authorized redirect URLs**
2. Ajoutez : `http://localhost:3000/auth/callback/linkedin`

### Étape 4 : Obtenir les Credentials
- **Client ID** : Dans Auth
- **Client Secret** : Dans Auth

### Variables d'environnement
```env
VITE_LINKEDIN_CLIENT_ID=your_client_id
VITE_LINKEDIN_CLIENT_SECRET=your_client_secret
```

---

## 6. Telegram (Bot API)

Telegram utilise un système différent basé sur les bots.

### Étape 1 : Créer un Bot
1. Ouvrez Telegram et cherchez **@BotFather**
2. Envoyez `/newbot`
3. Suivez les instructions pour créer votre bot
4. Vous recevrez un **Token** (gardez-le secret)

### Étape 2 : Configurer le Bot
1. Envoyez `/setdomain` à BotFather
2. Entrez votre domaine : `localhost:3000`

### Variables d'environnement
```env
VITE_TELEGRAM_BOT_TOKEN=your_bot_token
```

### Notes
- Telegram n'utilise pas OAuth traditionnel
- Les utilisateurs doivent autoriser le bot
- Utilisez Telegram Login Widget pour l'authentification web

---

## Configuration Complète

### Fichier `.env` complet
```env
# Supabase
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key

# Application URL
VITE_APP_URL=http://localhost:3000

# Instagram (Facebook)
VITE_INSTAGRAM_CLIENT_ID=your_instagram_app_id
VITE_INSTAGRAM_CLIENT_SECRET=your_instagram_app_secret

# TikTok
VITE_TIKTOK_CLIENT_KEY=your_tiktok_client_key
VITE_TIKTOK_CLIENT_SECRET=your_tiktok_client_secret

# YouTube (Google)
VITE_YOUTUBE_CLIENT_ID=your_google_client_id
VITE_YOUTUBE_CLIENT_SECRET=your_google_client_secret

# Twitter/X
VITE_TWITTER_CLIENT_ID=your_twitter_client_id
VITE_TWITTER_CLIENT_SECRET=your_twitter_client_secret

# LinkedIn
VITE_LINKEDIN_CLIENT_ID=your_linkedin_client_id
VITE_LINKEDIN_CLIENT_SECRET=your_linkedin_client_secret

# Telegram
VITE_TELEGRAM_BOT_TOKEN=your_telegram_bot_token
```

---

## Déploiement en Production

### 1. Mettre à jour les URLs de Callback
Pour chaque plateforme, remplacez `http://localhost:3000` par votre domaine production :
- `https://yourdomain.com/auth/callback/instagram`
- `https://yourdomain.com/auth/callback/tiktok`
- etc.

### 2. Variables d'environnement Vercel
1. Allez dans **Vercel Dashboard** → Votre projet
2. **Settings** → **Environment Variables**
3. Ajoutez toutes les variables avec `VITE_` prefix
4. Sélectionnez les environnements : Production, Preview, Development
5. **Save** et redéployez

### 3. Activer RLS sur Supabase
```sql
ALTER TABLE social_connections ENABLE ROW LEVEL SECURITY;
```

---

## Tester la Configuration

### 1. Vérifier les Variables
```bash
npm run dev
```
Ouvrez la console et vérifiez qu'aucune variable n'est `undefined`.

### 2. Tester une Connexion
1. Allez sur la page **Comptes**
2. Cliquez sur **Connecter** pour une plateforme
3. Vous devriez être redirigé vers la page d'autorisation
4. Après autorisation, vous revenez sur l'app avec le compte connecté

### 3. Déboguer
Si ça ne marche pas :
- Vérifiez la console pour les erreurs
- Vérifiez que les URLs de callback sont exactement les mêmes
- Vérifiez que les scopes demandés sont activés
- Vérifiez que l'app est en mode développement/production selon le cas

---

## Support et Documentation

- **Instagram** : [Instagram Basic Display API](https://developers.facebook.com/docs/instagram-basic-display-api)
- **TikTok** : [TikTok for Developers](https://developers.tiktok.com/doc)
- **YouTube** : [YouTube Data API](https://developers.google.com/youtube/v3)
- **Twitter** : [Twitter API v2](https://developer.twitter.com/en/docs/twitter-api)
- **LinkedIn** : [LinkedIn API](https://docs.microsoft.com/en-us/linkedin/shared/authentication/authentication)
- **Telegram** : [Telegram Bot API](https://core.telegram.org/bots/api)

---

## Sécurité

### Bonnes Pratiques
- ✅ Ne jamais commiter les credentials dans Git
- ✅ Utiliser `.env` pour le développement local
- ✅ Utiliser les variables d'environnement Vercel pour la production
- ✅ Activer RLS sur Supabase
- ✅ Chiffrer les tokens dans la base de données (TODO)
- ✅ Implémenter la rotation des tokens
- ✅ Valider les states OAuth (CSRF protection)

### Rotation des Tokens
Les tokens OAuth expirent. Le système vérifie automatiquement et rafraîchit les tokens expirés.

# Configuration des Variables d'Environnement

> Version 1.0 | Dernière mise à jour : 2025-11-19

## Vue d'Ensemble

BasiraPublishing utilise des variables d'environnement pour gérer les configurations sensibles. Toutes les variables frontend sont préfixées par `VITE_` pour être accessibles dans le code client.

---

## Fichier de Configuration

Copiez `env.example` vers `.env` et remplissez les valeurs :

```bash
cp env.example .env
```

---

## Variables Requises

### Supabase (Obligatoire)

```env
# URL du projet Supabase
VITE_SUPABASE_URL=https://xxxx.supabase.co

# Clé anonyme (anon key)
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Où les trouver :**
1. Connectez-vous à [Supabase Dashboard](https://supabase.com/dashboard)
2. Sélectionnez votre projet
3. Allez dans Settings → API
4. Copiez `Project URL` et `anon public` key

---

### Application

```env
# URL de l'application
VITE_APP_URL=http://localhost:3000

# En production
VITE_APP_URL=https://basirapublishing.com
```

---

## Variables OAuth par Plateforme

### Facebook / Instagram

```env
VITE_FACEBOOK_APP_ID=24854724030832799
VITE_FACEBOOK_APP_SECRET=0d17cb689894977544aa6a81161774f6

# Instagram utilise les mêmes credentials
VITE_INSTAGRAM_CLIENT_ID=${VITE_FACEBOOK_APP_ID}
VITE_INSTAGRAM_CLIENT_SECRET=${VITE_FACEBOOK_APP_SECRET}
```

**Configuration requise :**
1. [Facebook Developers](https://developers.facebook.com/)
2. Créer une application → Business
3. Ajouter Facebook Login
4. Configurer les URIs de redirection

---

### TikTok

```env
VITE_TIKTOK_CLIENT_KEY=sbawcwmqqdfczfstyo
VITE_TIKTOK_CLIENT_SECRET=XN4KEjiQSghhipMLkCZj5G1sJcNotV93
VITE_TIKTOK_REDIRECT_URI=https://basirapublishing.com/auth/callback/tiktok
```

**Configuration requise :**
1. [TikTok Developers](https://developers.tiktok.com/)
2. Créer une application Sandbox
3. Activer Login Kit et Content Posting API
4. Configurer les URIs de redirection

---

### YouTube (Google)

```env
VITE_YOUTUBE_CLIENT_ID=320918778481-xxx.apps.googleusercontent.com
VITE_YOUTUBE_CLIENT_SECRET=GOCSPX-xxx
```

**Configuration requise :**
1. [Google Cloud Console](https://console.cloud.google.com/)
2. Créer un projet
3. Activer YouTube Data API v3
4. Créer des identifiants OAuth 2.0
5. Configurer les origines JavaScript et URIs de redirection

---

### Twitter/X

```env
VITE_TWITTER_CLIENT_ID=UnQ2MWdBNmhjWVhtQUNCdlBMRUU6MTpjaQ
VITE_TWITTER_CLIENT_SECRET=LXYV9oXPSl-xxx
```

**Note :** Plan Free = lecture seule (pas de publication)

**Configuration requise :**
1. [Twitter Developer Portal](https://developer.twitter.com/)
2. Créer un projet et une app
3. Configurer OAuth 2.0
4. Activer PKCE

---

### LinkedIn

```env
VITE_LINKEDIN_CLIENT_ID=
VITE_LINKEDIN_CLIENT_SECRET=
```

**Configuration requise :**
1. [LinkedIn Developers](https://www.linkedin.com/developers/)
2. Créer une application
3. Configurer les URIs de redirection

---

### Pinterest

```env
VITE_PINTEREST_APP_ID=
VITE_PINTEREST_APP_SECRET=
```

**Configuration requise :**
1. [Pinterest Developers](https://developers.pinterest.com/)
2. Créer une application

---

### Telegram

```env
VITE_TELEGRAM_BOT_TOKEN=
```

**Configuration requise :**
1. Créer un bot via [@BotFather](https://t.me/BotFather)
2. Récupérer le token

---

### Snapchat

```env
VITE_SNAPCHAT_CLIENT_ID=
VITE_SNAPCHAT_CLIENT_SECRET=
```

---

### WhatsApp Business

```env
VITE_WHATSAPP_APP_ID=
VITE_WHATSAPP_APP_SECRET=
```

**Configuration requise :**
- Via Facebook Developers
- Nécessite un compte Business vérifié

---

### Threads

```env
VITE_THREADS_APP_ID=
VITE_THREADS_APP_SECRET=
```

---

### Reddit

```env
VITE_REDDIT_CLIENT_ID=
VITE_REDDIT_CLIENT_SECRET=
```

**Configuration requise :**
1. [Reddit Apps](https://www.reddit.com/prefs/apps)
2. Créer une application "web app"

---

## Configuration par Environnement

### Développement Local

```env
VITE_APP_URL=http://localhost:3000
VITE_SUPABASE_URL=https://your-dev-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-dev-anon-key
```

### Production (Vercel)

Configurer dans Vercel Dashboard → Settings → Environment Variables :

```env
VITE_APP_URL=https://basirapublishing.com
VITE_SUPABASE_URL=https://your-prod-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-prod-anon-key
```

---

## Fichier env.example Complet

```env
# Supabase Configuration
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=

# Application URL (change in production)
VITE_APP_URL=http://localhost:3000

# Instagram OAuth (via Facebook Developers)
VITE_INSTAGRAM_CLIENT_ID=
VITE_INSTAGRAM_CLIENT_SECRET=

# TikTok OAuth
VITE_TIKTOK_CLIENT_KEY=
VITE_TIKTOK_CLIENT_SECRET=

# YouTube OAuth (via Google Cloud Console)
VITE_YOUTUBE_CLIENT_ID=
VITE_YOUTUBE_CLIENT_SECRET=

# Twitter/X OAuth 2.0
VITE_TWITTER_CLIENT_ID=
VITE_TWITTER_CLIENT_SECRET=

# LinkedIn OAuth
VITE_LINKEDIN_CLIENT_ID=
VITE_LINKEDIN_CLIENT_SECRET=

# Telegram Bot API
VITE_TELEGRAM_BOT_TOKEN=

# Facebook OAuth
VITE_FACEBOOK_APP_ID=
VITE_FACEBOOK_APP_SECRET=

# Pinterest OAuth
VITE_PINTEREST_APP_ID=
VITE_PINTEREST_APP_SECRET=

# Snapchat OAuth
VITE_SNAPCHAT_CLIENT_ID=
VITE_SNAPCHAT_CLIENT_SECRET=

# WhatsApp Business OAuth (via Facebook Developers)
VITE_WHATSAPP_APP_ID=
VITE_WHATSAPP_APP_SECRET=

# Threads OAuth (Meta)
VITE_THREADS_APP_ID=
VITE_THREADS_APP_SECRET=

# Reddit OAuth
VITE_REDDIT_CLIENT_ID=
VITE_REDDIT_CLIENT_SECRET=
```

---

## Accès aux Variables dans le Code

```typescript
// Récupérer une variable
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

// Vérifier si définie
if (!import.meta.env.VITE_SUPABASE_URL) {
  throw new Error('VITE_SUPABASE_URL is not defined');
}

// Avec valeur par défaut
const appUrl = import.meta.env.VITE_APP_URL || 'http://localhost:3000';
```

---

## Sécurité

### Ne JAMAIS commiter :
- `.env` (ajouté au .gitignore)
- Clés secrètes en clair dans le code

### Variables exposées au client :
Toutes les variables `VITE_*` sont **visibles dans le bundle JavaScript**. Ne stockez jamais de secrets côté client qui ne doivent pas être exposés.

### Secrets à garder côté serveur :
Pour les opérations nécessitant des secrets (comme l'échange de tokens OAuth), utilisez des Edge Functions Supabase ou un backend dédié.

---

## Débogage

### Vérifier les variables chargées

```typescript
console.log('Supabase URL:', import.meta.env.VITE_SUPABASE_URL);
console.log('App URL:', import.meta.env.VITE_APP_URL);
```

### Erreurs courantes

1. **Variable undefined** : Vérifiez le préfixe `VITE_`
2. **Mauvaise valeur** : Redémarrez le serveur de dev après modification
3. **Production** : Vérifiez la configuration Vercel

---

## Voir Aussi

- [SETUP-GUIDE.md](./SETUP-GUIDE.md) - Guide d'installation
- [DEPLOYMENT-GUIDE.md](./DEPLOYMENT-GUIDE.md) - Déploiement
- [SECURITY.md](./SECURITY.md) - Sécurité
- [oauth-guides/](./oauth-guides/) - Configuration OAuth détaillée

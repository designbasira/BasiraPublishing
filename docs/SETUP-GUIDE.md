# Guide de Configuration - BasiraPublishing

## Ce que vous devez faire manuellement (étapes détaillées)

### Étape 1 : Configuration des APIs OAuth

#### Instagram (Facebook Developers)

1. Aller sur https://developers.facebook.com
2. Se connecter avec votre compte Facebook
3. **My Apps** → **Create App**
4. Type d'app : **Business**
5. Remplir les infos : Nom, Email de contact
6. Dans le dashboard de l'app :
   - **Add Product** → **Instagram**
   - Choisir **Instagram Basic Display** ou **Instagram Graph API**
7. Configuration Instagram Basic Display :
   - **Instagram App ID** : Copier cet ID
   - **Instagram App Secret** : Copier ce secret
   - **Valid OAuth Redirect URIs** : Ajouter `http://localhost:3000/auth/callback`
8. **Save Changes**

**Variables d'environnement à ajouter :**
```env
INSTAGRAM_CLIENT_ID=xxx
INSTAGRAM_CLIENT_SECRET=xxx
INSTAGRAM_REDIRECT_URI=http://localhost:3000/auth/callback
```

#### TikTok (TikTok for Developers)

1. Aller sur https://developers.tiktok.com
2. Se connecter avec votre compte TikTok
3. **My Apps** → **Create App**
4. Type : **TikTok Login Kit** ou **TikTok Marketing API**
5. Remplir les infos de l'app
6. Après création :
   - Copier **Client Key**
   - Copier **Client Secret**
7. Configuration Redirect URI : `http://localhost:3000/auth/callback/tiktok`

**Variables d'environnement :**
```env
TIKTOK_CLIENT_KEY=xxx
TIKTOK_CLIENT_SECRET=xxx
TIKTOK_REDIRECT_URI=http://localhost:3000/auth/callback/tiktok
```

#### YouTube (Google Cloud Console)

1. Aller sur https://console.cloud.google.com
2. Créer un nouveau projet
3. **APIs & Services** → **Library**
4. Rechercher "YouTube Data API v3" → **Enable**
5. **APIs & Services** → **Credentials**
6. **Create Credentials** → **OAuth client ID**
7. Type : **Web application**
8. Nom : BasiraPublishing
9. Authorized redirect URIs : `http://localhost:3000/auth/callback/youtube`
10. Copier **Client ID** et **Client Secret**

**Variables d'environnement :**
```env
YOUTUBE_CLIENT_ID=xxx
YOUTUBE_CLIENT_SECRET=xxx
YOUTUBE_REDIRECT_URI=http://localhost:3000/auth/callback/youtube
```

#### Twitter/X (Twitter Developer Portal)

1. Aller sur https://developer.twitter.com
2. Créer un compte développeur (gratuit)
3. **Projects & Apps** → **Create Project**
4. Remplir les infos du projet
5. Créer une **App** dans le projet
6. Settings de l'app :
   - **App permissions** : Read and Write
   - **Callback URLs** : `http://localhost:3000/auth/callback/twitter`
7. **Keys and tokens** :
   - Copier **API Key**
   - Copier **API Secret**
   - Générer **Bearer Token**

**Variables d'environnement :**
```env
TWITTER_API_KEY=xxx
TWITTER_API_SECRET=xxx
TWITTER_BEARER_TOKEN=xxx
TWITTER_REDIRECT_URI=http://localhost:3000/auth/callback/twitter
```

### Étape 2 : Configurer votre fichier .env local

Créer un fichier `.env` à la racine du projet avec :

```env
# Supabase
VITE_SUPABASE_URL=https://cyyahmwjvfnyqjbekaom.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Instagram
VITE_INSTAGRAM_CLIENT_ID=votre_id
VITE_INSTAGRAM_CLIENT_SECRET=votre_secret
VITE_INSTAGRAM_REDIRECT_URI=http://localhost:3000/auth/callback/instagram

# TikTok
VITE_TIKTOK_CLIENT_KEY=votre_key
VITE_TIKTOK_CLIENT_SECRET=votre_secret
VITE_TIKTOK_REDIRECT_URI=http://localhost:3000/auth/callback/tiktok

# YouTube
VITE_YOUTUBE_CLIENT_ID=votre_id
VITE_YOUTUBE_CLIENT_SECRET=votre_secret
VITE_YOUTUBE_REDIRECT_URI=http://localhost:3000/auth/callback/youtube

# Twitter
VITE_TWITTER_API_KEY=votre_key
VITE_TWITTER_API_SECRET=votre_secret
VITE_TWITTER_REDIRECT_URI=http://localhost:3000/auth/callback/twitter
```

### Étape 3 : Ajouter les mêmes variables sur Vercel

1. Aller sur https://vercel.com
2. Ouvrir votre projet `basira-publishing`
3. **Settings** → **Environment Variables**
4. Pour chaque variable, ajouter :
   - Name : `VITE_INSTAGRAM_CLIENT_ID`
   - Value : votre valeur
   - Environment : Production, Preview, Development
5. Répéter pour toutes les variables
6. **Save**
7. **Deployments** → **Redeploy**

### Étape 4 : Réactiver RLS en production

Dans Supabase Dashboard :

1. **SQL Editor**
2. Exécuter cette commande :
```sql
-- Réactiver RLS
ALTER TABLE public.social_connections ENABLE ROW LEVEL SECURITY;

-- S'assurer que les politiques sont correctes
-- (Elles sont déjà créées par la migration précédente)
```

### Étape 5 : Tester l'application

1. Redémarrer le serveur de dev : `npm run dev`
2. Ouvrir http://localhost:3000
3. Aller dans "Comptes"
4. Cliquer sur "Connecter" pour Instagram
5. Entrer un username (pour test)
6. Vérifier que ça se sauvegarde dans Supabase

### Étape 6 : Implémenter le vrai OAuth (optionnel pour plus tard)

Une fois que vous avez les credentials :
- Je peux créer les Edge Functions pour les callbacks OAuth
- Je peux implémenter le vrai flux OAuth
- Les utilisateurs pourront se connecter avec leurs vrais comptes

## Notes Importantes

- **En développement** : RLS est désactivé pour tester facilement
- **En production** : RLS sera réactivé pour la sécurité
- **Credentials OAuth** : Ne jamais les commiter dans Git
- **Secrets** : Toujours dans .env ou variables d'environnement Vercel

## Prochaines étapes

Une fois que vous avez :
1. ✅ Les credentials API configurés
2. ✅ Le .env configuré
3. ✅ Les variables sur Vercel
4. ✅ Testé en local

On pourra alors :
- Créer les Edge Functions pour OAuth
- Implémenter le vrai flux de connexion
- Publier du contenu sur les réseaux sociaux


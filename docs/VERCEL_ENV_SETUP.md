# Configuration des Variables d'Environnement Vercel

> Guide rapide pour configurer les variables d'environnement nécessaires dans Vercel

## Problème Actuel

L'application affiche un **écran noir** sur l'URL preview avec l'erreur :
```
TypeError: Cannot read properties of null (reading 'auth')
```

**Cause** : Les variables d'environnement Supabase ne sont pas configurées dans Vercel.

---

## Solution : Ajouter les Variables dans Vercel

### Étape 1 : Accéder aux Settings Vercel

1. Allez sur **https://vercel.com/dashboard**
2. Cliquez sur votre projet **basira-publishing**
3. Cliquez sur **Settings** (en haut)
4. Dans le menu de gauche, cliquez sur **Environment Variables**

### Étape 2 : Ajouter les Variables Essentielles

Ajoutez ces variables **une par une** :

#### 1. VITE_SUPABASE_URL
- **Name** : `VITE_SUPABASE_URL`
- **Value** : `https://cyyahmwjvfnyqjbekaom.supabase.co`
- **Environments** : Cochez **Preview** et **Development**
- Cliquez sur **Save**

#### 2. VITE_SUPABASE_ANON_KEY
- **Name** : `VITE_SUPABASE_ANON_KEY`
- **Value** : `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN5eWFobXdqdmZueXFqYmVrYW9tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE1ODU0ODUsImV4cCI6MjA3NzE2MTQ4NX0.jhWy6LOkHExM1hLXb8DhRLn9j7v_0tT35p5dC34i-rA`
- **Environments** : Cochez **Preview** et **Development**
- Cliquez sur **Save**

#### 3. VITE_APP_URL
- **Name** : `VITE_APP_URL`
- **Value** : `https://basirapublishing.com`
- **Environments** : Cochez **Preview** et **Development**
- Cliquez sur **Save**

#### 4. VITE_INSTAGRAM_CLIENT_ID
- **Name** : `VITE_INSTAGRAM_CLIENT_ID`
- **Value** : `763455173374867`
- **Environments** : Cochez **Preview** et **Development**
- Cliquez sur **Save**

#### 5. VITE_INSTAGRAM_CLIENT_SECRET
- **Name** : `VITE_INSTAGRAM_CLIENT_SECRET`
- **Value** : `279166255496269e03212235f31c25a`
- **Environments** : Cochez **Preview** et **Development**
- Cliquez sur **Save**

#### 6. VITE_TIKTOK_CLIENT_KEY
- **Name** : `VITE_TIKTOK_CLIENT_KEY`
- **Value** : `sbawcwmqqdfczfstyo`
- **Environments** : Cochez **Preview** et **Development**
- Cliquez sur **Save**

#### 7. VITE_TIKTOK_CLIENT_SECRET
- **Name** : `VITE_TIKTOK_CLIENT_SECRET`
- **Value** : `XN4KEjiQSghhipMLkCZj5G1sJcNotV93`
- **Environments** : Cochez **Preview** et **Development**
- Cliquez sur **Save**

#### 8. VITE_TIKTOK_REDIRECT_URI
- **Name** : `VITE_TIKTOK_REDIRECT_URI`
- **Value** : `https://basirapublishing.com/auth/callback/tiktok`
- **Environments** : Cochez **Preview** et **Development**
- Cliquez sur **Save**

#### 9. VITE_YOUTUBE_CLIENT_ID
- **Name** : `VITE_YOUTUBE_CLIENT_ID`
- **Value** : `320918778481-neebgd9a37fv5vuh4fb47krss54amjs3.apps.googleusercontent.com`
- **Environments** : Cochez **Preview** et **Development**
- Cliquez sur **Save**

#### 10. VITE_YOUTUBE_CLIENT_SECRET
- **Name** : `VITE_YOUTUBE_CLIENT_SECRET`
- **Value** : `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`
- **Environments** : Cochez **Preview** et **Development**
- Cliquez sur **Save**

#### 11. VITE_FACEBOOK_APP_ID
- **Name** : `VITE_FACEBOOK_APP_ID`
- **Value** : `24854724030832799`
- **Environments** : Cochez **Preview** et **Development**
- Cliquez sur **Save**

#### 12. VITE_FACEBOOK_APP_SECRET
- **Name** : `VITE_FACEBOOK_APP_SECRET`
- **Value** : `0d17cb689894977544aa6a81161774f6`
- **Environments** : Cochez **Preview** et **Development**
- Cliquez sur **Save**

---

## Étape 3 : Re-déployer

Après avoir ajouté toutes les variables :

### Option A : Via Vercel Dashboard
1. Allez sur l'onglet **Deployments**
2. Trouvez le dernier déploiement de `Environement-Dev`
3. Cliquez sur les 3 points **(...)**
4. Cliquez sur **Redeploy**
5. Cliquez sur **Redeploy** pour confirmer

### Option B : Via Git Push (Recommandé)
Faites un petit changement et push pour forcer un nouveau déploiement :
```bash
git commit --allow-empty -m "chore: Trigger redeploy after env vars setup"
git push origin Environement-Dev
```

---

## Étape 4 : Vérifier

1. Attendez 1-2 minutes (build Vercel)
2. Allez sur l'URL preview
3. L'application devrait maintenant se charger correctement !
4. Testez l'authentification Google

---

## Variables Optionnelles (À ajouter plus tard si nécessaire)

Si vous voulez activer Twitter/LinkedIn/Telegram plus tard :

- `VITE_TWITTER_CLIENT_ID`
- `VITE_TWITTER_CLIENT_SECRET`
- `VITE_LINKEDIN_CLIENT_ID`
- `VITE_LINKEDIN_CLIENT_SECRET`
- `VITE_TELEGRAM_BOT_TOKEN`

---

## Troubleshooting

### "L'écran est toujours noir après redéploiement"
- Vérifiez que toutes les variables sont bien dans l'environnement **Preview**
- Vérifiez qu'il n'y a pas d'espaces avant/après les valeurs
- Faites un **hard refresh** : `Ctrl + Shift + R` (Windows) ou `Cmd + Shift + R` (Mac)

### "Comment vérifier que les variables sont bien prises en compte ?"
- Allez sur Vercel Dashboard → Votre projet → Settings → Environment Variables
- Vous devriez voir toutes les variables avec le tag **Preview** à côté

### "Je veux des variables différentes pour Preview vs Production"
- Lors de l'ajout, décochez **Production** et ne cochez que **Preview**
- Ajoutez une autre variable avec le même nom mais des valeurs différentes pour **Production**

---

## Résumé

✅ **12 variables essentielles à ajouter dans Vercel**
✅ **Cochez "Preview" et "Development" pour chaque variable**
✅ **Re-déployez après configuration**
✅ **Testez l'application sur l'URL preview**

Une fois ces variables ajoutées, votre application devrait fonctionner parfaitement sur l'URL preview Vercel ! 🚀

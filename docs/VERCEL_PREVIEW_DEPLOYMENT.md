# Guide : Déploiements Preview Vercel

> Comment tester vos changements sur une URL Vercel au lieu de localhost

## Vue d'ensemble

Chaque fois que vous faites `git push` sur **n'importe quelle branche**, Vercel crée automatiquement un **déploiement preview** avec une URL unique pour tester vos changements.

---

## Workflow Complet

```
┌─────────────────┐
│  Code changé    │
│  localement     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ git add .       │
│ git commit -m   │
│ git push origin │
│ Environement-Dev│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ GitHub reçoit   │
│ le code         │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Vercel détecte  │
│ automatiquement │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Vercel build &  │
│ déploie         │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ URL Preview     │
│ générée !       │
│ ✅ Prête à tester│
└─────────────────┘
```

---

## 🔍 Méthode 1 : Trouver l'URL via Vercel Dashboard

### Étape 1 : Se connecter à Vercel
1. Allez sur **https://vercel.com**
2. Connectez-vous avec votre compte

### Étape 2 : Accéder au projet
1. Cliquez sur le projet **BasiraPublishing**
2. Vous verrez la liste de tous les déploiements

### Étape 3 : Trouver le déploiement Environement-Dev
1. Cherchez le déploiement avec le tag **`Environement-Dev`**
2. Cliquez dessus
3. Vous verrez l'URL preview en haut :
   ```
   https://basira-publishing-environement-dev-xxxxx.vercel.app
   ```

### Étape 4 : Tester !
- Cliquez sur l'URL
- Testez vos changements directement sur cette URL
- Partagez l'URL avec d'autres personnes si nécessaire

---

## 🔗 Méthode 2 : Via GitHub (plus rapide)

Vercel ajoute automatiquement un **commentaire** sur chaque commit/PR avec l'URL preview.

### Sur un Commit
1. Allez sur **GitHub** → Votre repo **BasiraPublishing**
2. Cliquez sur **Commits**
3. Trouvez votre dernier commit
4. Scrollez vers le bas → Vous verrez un commentaire du bot **Vercel**
5. Le commentaire contient l'URL preview :
   ```
   ✅ Preview deployed to https://basira-publishing-environement-dev-xxxxx.vercel.app
   ```

### Sur une Pull Request
Si vous créez une PR de `Environement-Dev` → `main` :
1. Le bot Vercel commente automatiquement avec l'URL preview
2. Vous pouvez tester avant de merger

---

## 📧 Méthode 3 : Via Email (si activé)

Si vous avez activé les notifications Vercel :
- Vous recevez un email à chaque déploiement
- L'email contient l'URL preview

Pour activer :
1. Vercel Dashboard → **Settings** → **Notifications**
2. Cochez **Email notifications for deployments**

---

## Exemple Concret

### Vous venez de faire :
```bash
git add src/components/landing/AuthModal.tsx
git commit -m "Fix: Ajouter prompt select_account pour Google OAuth"
git push origin Environement-Dev
```

### Ce qui se passe automatiquement :

1. **GitHub** : Commit visible sur la branche `Environement-Dev`
2. **Vercel** : Détecte le push et lance un build
3. **Vercel** : Crée une URL preview comme :
   ```
   https://basira-publishing-git-environement-dev-votre-username.vercel.app
   ```
4. **GitHub** : Le bot Vercel commente avec l'URL
5. **Vous** : Cliquez sur l'URL et testez le fix Google OAuth !

---

## Différences : Localhost vs Preview URL

| Aspect | Localhost | Vercel Preview URL |
|--------|-----------|-------------------|
| **Accès** | Seulement vous | Tout le monde (avec le lien) |
| **URL** | `http://localhost:3000` | `https://basira-xyz.vercel.app` |
| **HTTPS** | Non | ✅ Oui |
| **Base de données** | Dev Supabase | Dev Supabase (même) |
| **OAuth Redirects** | Peut causer des problèmes | ✅ Fonctionne parfaitement |
| **Partage** | Impossible | ✅ Partage le lien |
| **Recharge auto** | ✅ Avec Vite HMR | Non (refresh manuel) |

---

## OAuth et Vercel Preview

### ⚠️ Important pour Google OAuth

Quand vous testez l'authentification Google sur une preview URL, vous devez :

1. **Ajouter l'URL preview dans Google Cloud Console**
   - Allez sur **Google Cloud Console** → OAuth 2.0 Client
   - Ajoutez l'URL dans **Authorized redirect URIs** :
     ```
     https://basira-publishing-git-environement-dev-xxx.vercel.app/auth/callback
     ```
   - OU utilisez un wildcard (si Google l'accepte) :
     ```
     https://*.vercel.app/auth/callback
     ```

2. **Ajouter l'URL dans Supabase Dev**
   - Supabase Dashboard → **Authentication** → **URL Configuration**
   - Ajoutez l'URL preview dans **Redirect URLs**

### ✅ Solution Simple
Utilisez `VITE_APP_URL` dans `.env.development` :
```bash
VITE_APP_URL=https://votre-preview-url.vercel.app
```

Puis re-push pour que Vercel utilise la bonne URL.

---

## Workflow Recommandé

```bash
# 1. Développement local
npm run dev
# Test sur http://localhost:3000

# 2. Commit et push
git add .
git commit -m "Feature: Nouvelle fonctionnalité"
git push origin Environement-Dev

# 3. Attendre 1-2 minutes (build Vercel)

# 4. Récupérer l'URL preview
# → Via GitHub commit comments
# → Via Vercel Dashboard

# 5. Tester sur l'URL preview
# ✅ Test OAuth
# ✅ Test HTTPS
# ✅ Test production-like

# 6. Si tout fonctionne, créer une PR vers main
gh pr create --base main --head Environement-Dev
```

---

## Troubleshooting

### "Je ne vois pas l'URL preview"
- Attendez 1-2 minutes (le build prend du temps)
- Vérifiez que Vercel est bien connecté au repo GitHub
- Allez sur Vercel Dashboard → Settings → Git → Vérifiez la connexion

### "L'URL preview ne fonctionne pas"
- Vérifiez les logs de build sur Vercel
- Vérifiez que `.env.development` est bien configuré
- Vérifiez que les variables d'environnement sont définies dans Vercel

### "OAuth ne fonctionne pas sur l'URL preview"
- Ajoutez l'URL preview dans Google Cloud Console (Authorized redirect URIs)
- Ajoutez l'URL preview dans Supabase (Redirect URLs)
- Utilisez `VITE_APP_URL` avec l'URL preview

---

## Résumé

✅ **OUI, vous pouvez tester avec une URL Vercel !**

Chaque push sur `Environement-Dev` crée automatiquement une URL preview comme :
```
https://basira-publishing-git-environement-dev-xxx.vercel.app
```

Vous trouvez cette URL :
1. **Vercel Dashboard** → Deployments → Cliquez sur le dernier
2. **GitHub** → Commits → Commentaire du bot Vercel
3. **Email** → Si notifications activées

**Avantages** :
- Tester en conditions réelles (HTTPS, URLs publiques)
- Partager avec d'autres personnes
- Tester OAuth sans problèmes de localhost
- Voir exactement ce qui sera en production

**Prochain step** :
1. Faites votre push
2. Attendez 1-2 minutes
3. Récupérez l'URL preview sur GitHub ou Vercel Dashboard
4. Testez ! 🚀

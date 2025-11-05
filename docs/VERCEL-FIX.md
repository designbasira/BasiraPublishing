# 🔧 Correction Vercel - Page Blanche

## ❌ Problème

Votre site sur Vercel (https://basira-publishing.vercel.app/) affiche une page blanche.

## ✅ Solution : Ajouter les Variables d'Environnement

Le site est blanc car les variables d'environnement Supabase ne sont pas configurées sur Vercel.

---

## 📝 Étapes pour Corriger

### 1. Aller sur Vercel Dashboard

1. Allez sur https://vercel.com
2. Connectez-vous à votre compte
3. Cliquez sur votre projet **"basira-publishing"**

### 2. Ajouter les Variables d'Environnement

1. Cliquez sur **"Settings"** (Paramètres)
2. Dans le menu de gauche, cliquez sur **"Environment Variables"**
3. Ajoutez ces variables **une par une** :

#### Variable 1 : VITE_SUPABASE_URL
- **Name** : `VITE_SUPABASE_URL`
- **Value** : `https://cyyahmwjvfnyqjbekaom.supabase.co`
- **Environment** : Cochez **Production**, **Preview**, et **Development**
- Cliquez sur **"Save"**

#### Variable 2 : VITE_SUPABASE_ANON_KEY
- **Name** : `VITE_SUPABASE_ANON_KEY`
- **Value** : `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN5eWFobXdqdmZueXFqYmVrYW9tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE1ODU0ODUsImV4cCI6MjA3NzE2MTQ4NX0.jhWy6LOkHExM1hLXb8DhRLn9j7v_0tT35p5dC34i-rA`
- **Environment** : Cochez **Production**, **Preview**, et **Development**
- Cliquez sur **"Save"**

#### Variable 3 : VITE_APP_URL
- **Name** : `VITE_APP_URL`
- **Value** : `https://basira-publishing.vercel.app`
- **Environment** : Cochez **Production**, **Preview**, et **Development**
- Cliquez sur **"Save"**

#### Variable 4 : VITE_INSTAGRAM_CLIENT_ID
- **Name** : `VITE_INSTAGRAM_CLIENT_ID`
- **Value** : `1592203855479591`
- **Environment** : Cochez **Production**, **Preview**, et **Development**
- Cliquez sur **"Save"**

#### Variable 5 : VITE_INSTAGRAM_CLIENT_SECRET
- **Name** : `VITE_INSTAGRAM_CLIENT_SECRET`
- **Value** : `2a652f02796d27edb08556382b7fba61`
- **Environment** : Cochez **Production**, **Preview**, et **Development**
- Cliquez sur **"Save"**

### 3. Redéployer le Site

Une fois toutes les variables ajoutées :

1. Allez dans l'onglet **"Deployments"**
2. Cliquez sur les **trois points** (•••) à côté du dernier déploiement
3. Cliquez sur **"Redeploy"**
4. Attendez que le déploiement se termine (2-3 minutes)

### 4. Vérifier

Ouvrez https://basira-publishing.vercel.app/ et vous devriez voir votre application !

---

## 🔐 Configurer l'URL de Production sur Meta

Une fois que Vercel fonctionne, retournez sur Meta Developer :

### 1. Ajouter l'URL de Production

1. Allez dans **"Paramètres de l'app"** → **"De base"**
2. Dans **"Domaines de l'application"**, ajoutez :
   - `basira-publishing.vercel.app`
3. Sauvegardez

### 2. Ajouter l'URL de Redirection Production

1. Retournez dans **"Instagram"** → **"Configuration de l'API"**
2. Section **"3. Configurez la connexion professionnelle Instagram"**
3. Cliquez sur **"Configurer"**
4. Dans **"URL de redirection"**, ajoutez :
   ```
   https://basira-publishing.vercel.app/auth/callback/instagram
   ```
5. Cliquez sur **"Enregistrer"**

---

## ✅ Checklist Finale

- [ ] Variables d'environnement ajoutées sur Vercel
- [ ] Site redéployé
- [ ] Site accessible sur https://basira-publishing.vercel.app/
- [ ] Domaine ajouté dans Meta
- [ ] URL de redirection production ajoutée dans Meta

---

## 🐛 Si le Site est Toujours Blanc

### Vérifier les Logs Vercel

1. Allez dans **"Deployments"**
2. Cliquez sur le dernier déploiement
3. Cliquez sur **"Runtime Logs"**
4. Cherchez les erreurs (en rouge)

### Vérifier la Console du Navigateur

1. Ouvrez https://basira-publishing.vercel.app/
2. Appuyez sur **F12** pour ouvrir la console
3. Regardez les erreurs (en rouge)
4. Notez les messages d'erreur

---

## 📞 Erreurs Courantes

### Erreur : "Failed to fetch"
**Cause** : Variables Supabase manquantes
**Solution** : Vérifiez que VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY sont bien dans Vercel

### Erreur : "Blank page"
**Cause** : Erreur JavaScript qui bloque le rendu
**Solution** : Vérifiez la console (F12) pour voir l'erreur exacte

### Erreur : "Network error"
**Cause** : CORS ou URL Supabase incorrecte
**Solution** : Vérifiez que l'URL Supabase est exacte

---

## 🎯 Résumé

Pour que Vercel fonctionne :
1. ✅ Ajouter les 5 variables d'environnement
2. ✅ Redéployer
3. ✅ Vérifier que le site se charge

Pour que OAuth fonctionne en production :
1. ✅ Ajouter le domaine Vercel dans Meta
2. ✅ Ajouter l'URL de redirection production dans Meta
3. ✅ Tester la connexion depuis Vercel

**Le site local (localhost) et le site production (Vercel) peuvent coexister avec les deux URLs configurées sur Meta.**

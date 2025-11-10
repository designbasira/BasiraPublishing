# 🚨 Correction Rapide - 2 Problèmes

## Problème 1 : Erreur Meta "URL de redirection invalide"
## Problème 2 : Vercel page blanche

---

## ✅ SOLUTION PROBLÈME 1 : Meta URL de Redirection

L'erreur dit : "Erreur lors de l'enregistrement des URI de redirection"

### Étapes pour corriger :

#### Option A : Fermer la popup et configurer autrement

1. **Cliquez sur "Annuler"** pour fermer la popup
2. Dans le menu de gauche Meta, cliquez sur **"Paramètres de l'app"**
3. Cliquez sur **"De base"**
4. Descendez jusqu'à **"Domaines de l'application"**
5. Cliquez sur **"Ajouter un domaine"**
6. Ajoutez : `localhost`
7. Cliquez sur **"Enregistrer les modifications"**
8. Retournez dans **Instagram** → **Configuration**
9. Réessayez d'ajouter l'URL de redirection

#### Option B : Ignorer pour le moment

**IMPORTANT** : Cette popup concerne la connexion professionnelle Instagram.

Pour **tester en local**, vous pouvez :
1. **Cliquer sur "Annuler"** pour fermer la popup
2. **Ignorer cette étape** pour l'instant
3. **Passer directement** à la section 4 "Effectuez le Contrôle app"

**Pourquoi ?** Vous pouvez tester l'authentification OAuth sans cette URL de redirection. Les testeurs Instagram peuvent se connecter même sans cette configuration.

---

## ✅ SOLUTION PROBLÈME 2 : Vercel Page Blanche

Votre site https://basira-publishing.vercel.app/ est blanc car les **variables d'environnement** ne sont pas configurées.

### 🎯 ACTION RAPIDE (5 minutes)

#### 1. Aller sur Vercel

1. Allez sur https://vercel.com
2. Connectez-vous
3. Cliquez sur votre projet **"basira-publishing"**

#### 2. Ajouter les Variables

1. Cliquez sur **"Settings"**
2. Menu gauche → **"Environment Variables"**
3. **Ajoutez ces 3 variables minimum** :

| Name | Value | Environments |
|------|-------|--------------|
| `VITE_SUPABASE_URL` | `https://cyyahmwjvfnyqjbekaom.supabase.co` | Production, Preview, Development |
| `VITE_SUPABASE_ANON_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN5eWFobXdqdmZueXFqYmVrYW9tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE1ODU0ODUsImV4cCI6MjA3NzE2MTQ4NX0.jhWy6LOkHExM1hLXb8DhRLn9j7v_0tT35p5dC34i-rA` | Production, Preview, Development |
| `VITE_APP_URL` | `https://basira-publishing.vercel.app` | Production, Preview, Development |

#### 3. Redéployer

1. Allez dans **"Deployments"**
2. Cliquez sur **•••** (trois points) du dernier déploiement
3. Cliquez sur **"Redeploy"**
4. Attendez 2-3 minutes

#### 4. Vérifier

Ouvrez https://basira-publishing.vercel.app/ - Le site devrait fonctionner ! ✨

---

## 📋 POUR TESTER EN LOCAL MAINTENANT

### Option Simple : Ignorer l'erreur Meta pour l'instant

Vous pouvez tester votre application **EN LOCAL** sans corriger l'erreur Meta.

#### Comment tester :

1. **Fermez la popup** sur Meta (cliquez sur "Annuler" ou la croix X)
2. Dans Meta, descendez à la section **"1. Générez des tokens d'accès"**
3. Cliquez sur **"Rôles"** (le lien bleu)
4. **Ajoutez votre compte Instagram** comme testeur
5. Sur Instagram, **acceptez l'invitation** de testeur
6. Retournez dans votre application locale : `http://localhost:3002`
7. Page "Comptes" → Cliquez sur "Connecter" pour Instagram
8. **Ça devrait fonctionner !**

### Pourquoi ça marche sans cette URL ?

L'URL de redirection dans la popup concerne la "connexion professionnelle" avancée.

Pour les tests en mode développement avec des testeurs, Meta utilise une autre configuration qui fonctionne automatiquement.

---

## 🎯 Résumé des Actions

### MAINTENANT (pour tester rapidement) :

1. ✅ **Vercel** : Ajouter les 3 variables d'environnement et redéployer
2. ✅ **Meta** : Fermer la popup et ajouter votre compte comme testeur
3. ✅ **Tester** : Aller sur localhost:3002 et cliquer sur "Connecter"

### PLUS TARD (pour la production) :

1. ⏳ Configurer correctement les domaines dans Meta
2. ⏳ Ajouter toutes les URLs de redirection (local + production)
3. ⏳ Passer l'app en mode "Live" sur Meta

---

## 🐛 Si ça ne marche toujours pas

### Pour Vercel :
- Vérifiez les logs : Deployments → Cliquez sur le déploiement → Runtime Logs
- Vérifiez la console du navigateur (F12) sur https://basira-publishing.vercel.app/

### Pour Meta :
- Vérifiez que votre compte Instagram est bien Business/Creator
- Vérifiez que votre compte est lié à une Page Facebook
- Vérifiez que vous avez accepté l'invitation de testeur

---

## 📞 Besoin d'aide ?

Consultez :
- **[VERCEL-FIX.md](docs/VERCEL-FIX.md)** - Guide complet Vercel
- **[NEXT-STEPS.md](docs/NEXT-STEPS.md)** - Étapes détaillées Meta
- **[INSTAGRAM-READY.md](docs/INSTAGRAM-READY.md)** - Guide de test Instagram

---

**🎯 Objectif : Avoir Vercel qui fonctionne ET pouvoir tester la connexion Instagram en local !**

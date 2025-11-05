# 🔧 Correction Erreur "Invalid platform app"

## ❌ Erreur

Lorsque vous cliquez sur "Connecter" pour Instagram, vous obtenez :

```
Invalid Request: Request parameters are invalid: Invalid platform app
```

## 🎯 Cause du Problème

Vous utilisez l'**Instagram App ID** (`1592203855479591`) alors qu'il faut utiliser l'**Facebook App ID** (`763455173374867`).

**Pourquoi ?** Instagram Graph API nécessite Facebook Login. L'authentification se fait via Facebook, pas directement via Instagram.

---

## ✅ SOLUTION : Utiliser le bon App ID

### 1. Récupérer l'App ID Facebook

Sur la page Meta Developer, en haut vous voyez :

```
ID d'app : 763455173374867
```

C'est l'**ID de l'application Facebook**, pas l'ID Instagram.

###  2. Mettre à jour votre `.env`

Ouvrez votre fichier `.env` et **REMPLACEZ** :

```env
# ANCIEN (Instagram App ID) - À REMPLACER
VITE_INSTAGRAM_CLIENT_ID=1592203855479591
VITE_INSTAGRAM_CLIENT_SECRET=2a652f02796d27edb08556382b7fba61
```

Par :

```env
# NOUVEAU (Facebook App ID) - CORRECT
VITE_INSTAGRAM_CLIENT_ID=763455173374867
VITE_INSTAGRAM_CLIENT_SECRET=VOTRE_CLIENT_SECRET_FACEBOOK
```

### 3. Obtenir le Client Secret Facebook

1. Sur Meta Developer, menu de gauche
2. Cliquez sur **"Paramètres de l'app"** → **"De base"**
3. Vous verrez :
   - **ID de l'application** : `763455173374867`
   - **Clé secrète de l'application** : Cliquez sur **"Afficher"** pour la voir

4. Copiez cette clé secrète

### 4. Redémarrer le serveur

```bash
# Arrêtez le serveur (Ctrl+C)
# Puis relancez
npm run dev
```

### 5. Tester à nouveau

1. Ouvrez http://localhost:3000 (ou le port affiché)
2. Page "Comptes"
3. Cliquez sur "Connecter" pour Instagram
4. **Ça devrait marcher !** 🎉

---

## 📋 Checklist de Configuration

Pour que Instagram fonctionne, vous devez avoir :

### Sur Meta Developer :
- ✅ App Facebook créée (ID: `763455173374867`)
- ✅ Produit "Facebook Login" ajouté
- ✅ Produit "Instagram Graph API" ajouté (PAS "Instagram Basic Display")
- ✅ URLs de redirection configurées :
  - `http://localhost:3000/auth/callback/instagram`
- ✅ Permissions demandées :
  - `instagram_basic`
  - `instagram_content_publish`
  - `pages_show_list`
  - `pages_read_engagement`

### Sur Instagram :
- ✅ Compte converti en **Business** ou **Creator**
- ✅ Compte lié à une **Page Facebook**
- ✅ Vous êtes admin de cette Page

### Dans votre `.env` :
- ✅ `VITE_INSTAGRAM_CLIENT_ID=763455173374867` (Facebook App ID)
- ✅ `VITE_INSTAGRAM_CLIENT_SECRET=...` (Facebook App Secret)
- ✅ Serveur redémarré

---

## 🔍 Comment vérifier que c'est le bon ID ?

### Facebook App ID vs Instagram App ID

**Facebook App ID** : `763455173374867`
- C'est celui que vous voyez **en haut de la page** Meta Developer
- C'est celui dans **"Paramètres de l'app" → "De base"**
- **C'est celui qu'il faut utiliser !** ✅

**Instagram App ID** : `1592203855479591`
- C'est celui dans la section **"Instagram"** spécifique
- Uniquement pour Instagram Basic Display API
- **NE PAS utiliser pour Instagram Graph API** ❌

---

## 🎯 Après la Correction

Une fois que vous avez mis à jour le `.env` avec le bon App ID :

1. L'URL d'autorisation sera : `https://www.facebook.com/v18.0/dialog/oauth`
2. Vous serez redirigé vers **Facebook** (pas Instagram directement)
3. Facebook vous demandera d'autoriser l'accès à votre Page et Instagram
4. Après autorisation, vous revenez sur votre app
5. Le compte Instagram sera connecté ! 🎉

---

## 🐛 Si ça ne marche toujours pas

### Erreur : "App not configured for Instagram"
**Cause** : Le produit "Instagram Graph API" n'est pas ajouté
**Solution** :
1. Dashboard Meta → "Add Products"
2. Ajoutez "Instagram Graph API"
3. Complétez la configuration

### Erreur : "Instagram account not eligible"
**Cause** : Le compte n'est pas Business ou pas lié à une Page
**Solution** :
1. Convertir en compte Business sur Instagram
2. Lier à une Page Facebook
3. Être admin de cette Page

### Erreur : "redirect_uri mismatch"
**Cause** : L'URL de redirection n'est pas configurée sur Meta
**Solution** :
1. Paramètres de l'app → "Facebook Login" → "Paramètres"
2. Ajoutez : `http://localhost:3000/auth/callback/instagram`
3. Sauvegardez

---

## 📝 Résumé

**Problème** : Mauvais App ID utilisé (Instagram au lieu de Facebook)

**Solution** :
1. Utiliser Facebook App ID : `763455173374867`
2. Utiliser Facebook App Secret (depuis "Paramètres de l'app")
3. Redémarrer le serveur
4. Tester !

**Le système utilise Facebook Login pour accéder à Instagram Graph API, donc il faut les credentials Facebook, pas Instagram !**

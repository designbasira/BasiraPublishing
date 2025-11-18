# 🔧 Fix Facebook Redirect URI Error

**Erreur :** "Impossible de charger cette URL - Le domaine de cette URL n'est pas inscrit"

**Cause :** localhost:3000 n'est pas configuré dans Facebook App

---

## ✅ Solution : Ajouter localhost:3000 dans Facebook Developer Portal

### Étape 1 : Ouvrir Facebook Developer Portal

**URL :** https://developers.facebook.com/apps/24854724030832799

**Connexion :** Utilisez votre compte Facebook (saidousoule@gmail.com)

---

### Étape 2 : Aller dans Settings

**Navigation :**
1. Dans le menu de gauche, cliquer sur **"Paramètres" / "Settings"**
2. Cliquer sur **"Paramètres basiques" / "Basic"**

---

### Étape 3 : Trouver la section "Domaines de l'application"

**Faire défiler vers le bas** jusqu'à trouver :

**"App Domains" / "Domaines de l'application"**

**Ajouter :**
```
localhost
```

**Note :** Juste "localhost", sans http:// ni port

---

### Étape 4 : Configurer les Redirect URIs

**Faire défiler encore plus bas** jusqu'à trouver :

**"Valid OAuth Redirect URIs" / "URI de redirection OAuth valides"**

Ou

**"Facebook Login" → "Settings"** dans le menu de gauche

**Ajouter ces URLs :**
```
http://localhost:3000/auth/callback/facebook
http://localhost:5173/auth/callback/facebook
https://basirapublishing.com/auth/callback/facebook
```

**Cliquer sur le bouton "+" pour ajouter chaque URL**

---

### Étape 5 : Sauvegarder

**En bas de la page :**

Cliquer sur **"Save Changes" / "Enregistrer les modifications"**

**⚠️ IMPORTANT :** Vous devrez peut-être entrer votre mot de passe Facebook pour confirmer.

---

### Étape 6 : Retester dans l'Application

1. **Retourner sur l'app :** http://localhost:3000/comptes
2. **Rafraîchir la page** (F5)
3. **Cliquer à nouveau sur "Connecter Facebook"**
4. **Cette fois ça devrait fonctionner !**

---

## 📸 Capture d'Écran de la Configuration

Dans Facebook Developer Portal, vous devriez voir :

```
Facebook Login Settings

Valid OAuth Redirect URIs
├─ http://localhost:3000/auth/callback/facebook
├─ http://localhost:5173/auth/callback/facebook
└─ https://basirapublishing.com/auth/callback/facebook

App Domains
└─ localhost
```

---

## ✅ Vérification

**Après avoir sauvegardé :**

1. URLs affichées dans "Valid OAuth Redirect URIs"
2. "localhost" dans "App Domains"
3. Bouton "Save Changes" cliqué

**Puis retester !**

---

## 🎯 Résultat Attendu

Après correction :
- ✅ Redirection Facebook fonctionne
- ✅ Page d'autorisation Facebook s'affiche
- ✅ Callback redirige vers l'app
- ✅ "Connexion réussie !"

---

**Temps estimé pour la correction :** 2-3 minutes

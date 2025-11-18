# 🔵 Test Facebook OAuth - Guide Pas à Pas

**Date :** 2025-11-14
**Temps estimé :** 30 minutes
**Objectif :** Connecter et valider Facebook OAuth

---

## ✅ Pré-requis (Déjà OK)

- [x] Node modules installés
- [x] Credentials Facebook configurés
- [x] Configuration OAuth dans le code
- [x] Supabase configuré

---

## 📋 Étape 1 : Démarrer l'Application

### A. Ouvrir un terminal

```bash
# Aller dans le dossier du projet
cd E:\c\projet\DesignBasira\BasiraPublish\BasiraPublishing

# Démarrer l'application en mode développement
npm run dev
```

### B. Attendre que Vite démarre

Vous devriez voir :
```
VITE v6.3.5  ready in XXX ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

### C. Ouvrir le navigateur

```
http://localhost:5173
```

---

## 📋 Étape 2 : Vérifier Facebook Developer Portal

### A. Se connecter au portail

**URL :** https://developers.facebook.com/apps/24854724030832799

**Compte :** saidousoule@gmail.com (ou votre compte)

### B. Vérifier les Redirect URIs

Dans **Settings → Basic → Redirects** :

**Doit contenir :**
```
https://basirapublishing.com/auth/callback/facebook
http://localhost:5173/auth/callback/facebook
```

**Si manquant :** Ajouter l'URI local :
1. Cliquer "Add Platform"
2. Choisir "Website"
3. Ajouter : `http://localhost:5173/auth/callback/facebook`
4. Sauvegarder

### C. Vérifier que l'app est active

**Status :** Development (Mode développement)

**Note :** C'est normal pour les tests. L'app ne sera pas publique.

---

## 📋 Étape 3 : Tester la Connexion Facebook

### A. Aller sur la page Comptes

Dans le navigateur :
```
http://localhost:5173/comptes
```

**OU** cliquer sur "Comptes" dans le menu de navigation

### B. Trouver la carte Facebook

Vous devriez voir une carte avec :
- Logo Facebook
- Nom : "Facebook"
- Bouton "Connecter" ou "Se connecter"

### C. Cliquer sur "Connecter Facebook"

**Ce qui va se passer :**

1. **Redirection vers Facebook**
   - URL : `https://www.facebook.com/v18.0/dialog/oauth?...`
   - Vous serez redirigé vers Facebook

2. **Page de connexion Facebook** (si pas déjà connecté)
   - Entrez votre email/mot de passe Facebook
   - Connectez-vous

3. **Page d'autorisation Facebook**
   - Titre : "BasiraPublishing souhaite accéder à votre profil public"
   - Permissions demandées : `public_profile`
   - Bouton "Continuer" ou "Autoriser"

4. **Cliquez sur "Continuer"**

---

## 📋 Étape 4 : Vérifier le Callback

### A. Observer la redirection

Après avoir cliqué "Continuer" sur Facebook :

**URL de retour :**
```
http://localhost:5173/auth/callback/facebook?code=XXXXXXXX&state=YYYYYYY
```

### B. Observer le composant OAuthCallback

**Ce qui s'affiche :**

1. **Loading :**
   - Icône de chargement qui tourne
   - Message : "Connexion en cours..."
   - Message : "Échange du code d'autorisation avec facebook..."
   - Message : "Récupération des informations du profil..."
   - Message : "Sauvegarde de la connexion..."

2. **Succès :**
   - Icône checkmark vert ✓
   - Message : "Connexion à facebook réussie !"
   - Message : "Redirection en cours..."

3. **Redirection automatique vers /comptes** (après 2.5 secondes)

### C. Vérifier les logs dans la console

**Ouvrir la console du navigateur :**
- Chrome/Edge : F12
- Firefox : F12
- Safari : Option+Cmd+I (Mac)

**Logs attendus :**
```
[OAuth Callback] State validation: {...}
[OAuth] Exchanging code for tokens on facebook {...}
[OAuth] Fetching profile for facebook {...}
[OAuth] Profile data received for facebook: {...}
[OAuth Callback] Storing tokens for: facebook {...}
[OAuth Callback] Tokens stored successfully. Account ID: xxx
[OAuth Callback] Profile data updated successfully
[OAuth Callback] Success! Redirecting to accounts page in 2.5s...
```

---

## 📋 Étape 5 : Vérifier dans l'Application

### A. Page /comptes

Vous devriez être de retour sur `/comptes`

**Carte Facebook :**
- Status : "Connecté" (vert)
- Username : Votre nom Facebook
- Bouton : "Déconnecter" (au lieu de "Connecter")

### B. Vérifier les données affichées

**Informations visibles :**
- Nom d'utilisateur Facebook
- Peut-être photo de profil (selon config)

---

## 📋 Étape 6 : Vérifier dans Supabase

### A. Ouvrir Supabase

**URL :** https://cyyahmwjvfnyqjbekaom.supabase.co

**OU**

**Dashboard :** https://supabase.com/dashboard/project/cyyahmwjvfnyqjbekaom

### B. Aller dans Table Editor

Navigation : **Table Editor → social_connections**

### C. Vérifier la ligne Facebook

**Vous devriez voir une ligne avec :**

| Colonne | Valeur attendue |
|---------|----------------|
| id | UUID auto-généré |
| user_id | Votre user ID |
| platform | `facebook` |
| username | Votre nom Facebook |
| access_token | Token crypté (longue chaîne) |
| refresh_token | NULL ou token |
| expires_at | Date d'expiration (ou NULL) |
| connected | `true` |
| followers_count | 0 ou NULL |
| profile_data | JSON avec données Facebook |
| created_at | Date/heure de création |
| last_sync_at | Date/heure actuelle |

### D. Vérifier access_token

**Important :** L'access_token doit être présent et non vide.

**Note :** Pour l'instant, il est stocké en clair. L'encryption sera ajoutée plus tard.

---

## ✅ Critères de Succès

### Test réussi si :

- [x] Redirection vers Facebook fonctionne
- [x] Autorisation acceptée sur Facebook
- [x] Callback redirige vers l'app
- [x] Message "Connexion réussie" s'affiche
- [x] Retour automatique sur /comptes
- [x] Carte Facebook affiche "Connecté"
- [x] Username Facebook est affiché
- [x] Ligne créée dans Supabase table `social_connections`
- [x] `access_token` est stocké
- [x] `platform = 'facebook'`

---

## ❌ Erreurs Possibles et Solutions

### Erreur 1 : "redirect_uri_mismatch"

**Message :** Invalid redirect URI

**Cause :** L'URI de callback n'est pas configurée dans Facebook

**Solution :**
1. Aller sur https://developers.facebook.com/apps/24854724030832799
2. Settings → Basic
3. Ajouter : `http://localhost:5173/auth/callback/facebook`
4. Sauvegarder
5. Réessayer

---

### Erreur 2 : "App Not Set Up"

**Message :** This app is still in development mode

**Cause :** Normal, l'app est en mode développement

**Solution :**
1. Connectez-vous avec le compte qui a créé l'app Facebook
2. OU ajoutez votre compte comme testeur :
   - Roles → Test Users → Add
3. Réessayer

---

### Erreur 3 : "Échec de l'obtention des tokens"

**Message :** Échec de l'obtention des tokens d'accès

**Cause :** Problème lors de l'échange code → token

**Solution :**
1. Vérifier la console navigateur (F12)
2. Chercher les logs `[OAuth] Error exchanging code`
3. Vérifier que `VITE_FACEBOOK_APP_SECRET` est correct dans `.env`
4. Vérifier que le code n'a pas expiré (recommencer)

---

### Erreur 4 : "Échec de la récupération du profil"

**Message :** Échec de la récupération du profil

**Cause :** Le token a été obtenu mais l'API profil échoue

**Solution :**
1. Vérifier les permissions dans Facebook App
2. S'assurer que `public_profile` est activé
3. Vérifier les logs : `[OAuth] Error fetching profile`

---

### Erreur 5 : "Échec de la sauvegarde de la connexion"

**Message :** Échec de la sauvegarde de la connexion

**Cause :** Problème Supabase (RLS policies ou connexion)

**Solution :**
1. Vérifier que vous êtes connecté à l'app
2. Vérifier les RLS policies sur `social_connections`
3. Policy doit permettre INSERT pour l'utilisateur authentifié
4. Vérifier les logs Supabase

---

### Erreur 6 : Page blanche ou erreur 404

**Message :** Cannot GET /auth/callback/facebook

**Cause :** Route callback non configurée ou app non démarrée

**Solution :**
1. Vérifier que `npm run dev` tourne
2. Vérifier que la route existe dans `App.tsx`
3. Redémarrer l'app

---

## 🔍 Debug : Logs à Vérifier

### Console Navigateur (F12)

**Logs clés :**
```javascript
// 1. Génération de l'URL OAuth
[generateAuthUrl] Platform: facebook {...}

// 2. Callback reçu
[OAuth Callback] State validation: {...}

// 3. Échange du code
[OAuth] Exchanging code for tokens on facebook {...}

// 4. Récupération profil
[OAuth] Fetching profile for facebook {...}
[OAuth] Profile data received for facebook: {...}

// 5. Stockage
[OAuth Callback] Storing tokens for: facebook {...}
[OAuth Callback] Tokens stored successfully. Account ID: xxx

// 6. Succès
[OAuth Callback] Success! Redirecting to accounts page in 2.5s...
```

**Si une étape échoue :** Cherchez les logs d'erreur en rouge

---

## 📸 Captures d'Écran Attendues

### 1. Page /comptes avant connexion
- Carte Facebook avec bouton "Connecter"

### 2. Page Facebook OAuth
- "BasiraPublishing souhaite accéder à votre profil public"
- Bouton "Continuer"

### 3. Page OAuthCallback (loading)
- Icône qui tourne
- Message "Connexion en cours..."

### 4. Page OAuthCallback (success)
- Checkmark vert ✓
- "Connexion à facebook réussie !"

### 5. Page /comptes après connexion
- Carte Facebook avec "Connecté"
- Username affiché
- Bouton "Déconnecter"

---

## 📊 Résultat du Test

### Remplissez après test :

**Date du test :** _______________

**Résultat :**
- [ ] ✅ Succès complet
- [ ] ⚠️ Succès partiel (préciser)
- [ ] ❌ Échec (préciser l'erreur)

**Notes :**
```
_______________________________________________________
_______________________________________________________
_______________________________________________________
```

**Logs d'erreur (si échec) :**
```
_______________________________________________________
_______________________________________________________
_______________________________________________________
```

---

## 🎯 Prochaines Étapes

### Si test réussi :
1. ✅ Marquer Facebook comme testé dans `STATUS-OAUTH-RESEAUX.md`
2. 🎵 Passer à TikTok : `docs/GUIDE-TEST-OAUTH.md#2-tiktok`
3. 📺 Puis YouTube
4. 📸 Puis Instagram

### Si test échoué :
1. Identifier l'erreur avec les logs
2. Appliquer la solution correspondante
3. Réessayer
4. Documenter le problème si nouveau

---

## 📞 Aide

**En cas de problème :**
1. Vérifier la console navigateur (F12)
2. Vérifier les logs ci-dessus
3. Consulter la section "Erreurs Possibles"
4. Vérifier le guide complet : `docs/GUIDE-TEST-OAUTH.md`

---

**Prêt ? Démarrez avec :**

```bash
npm run dev
```

Puis ouvrez : http://localhost:5173/comptes

**Bonne chance ! 🚀**

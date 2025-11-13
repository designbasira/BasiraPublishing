# Réseaux Sociaux à Configurer

**Date:** 2025-11-14
**Objectif:** Guide étape par étape pour configurer les 8 réseaux restants

---

## 📊 Vue d'Ensemble

### ✅ **Déjà Configurés (4/12)**
1. Facebook ✅
2. TikTok ✅ (Sandbox)
3. Instagram ✅ (via Facebook)
4. YouTube ✅

### ⏳ **À Configurer (8/12)**
5. Twitter/X ⚠️ (Credentials existants, code bloqué)
6. LinkedIn 📋
7. Pinterest 📋
8. Reddit 📋
9. Telegram 📋
10. Threads 📋
11. Snapchat 📋 (Complexe)
12. WhatsApp 📋 (Complexe)

---

## 🔧 Réseaux Prêts à Débloquer

### 1. **Twitter/X** 🐦 (PRIORITÉ HAUTE)

**État actuel :**
- ✅ Credentials disponibles dans `docs/TWITTER-CREDENTIALS.md`
- ✅ Configuration OAuth dans `oauth.ts` (lignes 126-139)
- ❌ Code PKCE bloqué (dernier commit)

**Credentials existants :**
```
Client ID: UnQ2MWdBNmhjWVhtQUNCdlBMRUU6MTpjaQ
Client Secret: LXYV9oXPSl-_eAi_RSIKSIwlN8U9JtHocgNweAFxWojcMF5D9o
```

**Problème actuel :**
Le flow PKCE (Proof Key for Code Exchange) n'est pas correctement implémenté. Twitter OAuth 2.0 nécessite :
- `code_verifier` : Chaîne aléatoire cryptographique
- `code_challenge` : SHA-256 hash du code_verifier
- `code_challenge_method` : 'S256' (pas 'plain')

**Solution à implémenter :**
1. Générer `code_verifier` cryptographiquement sécurisé
2. Calculer `code_challenge = SHA256(code_verifier)`
3. Utiliser 'S256' au lieu de 'plain'
4. Stocker `code_verifier` dans sessionStorage
5. L'envoyer lors de l'échange du code

**Actions :**
```typescript
// Dans generateAuthUrl (oauth.ts, ligne 160-174)
// REMPLACER le code actuel par :

if (platform === 'twitter') {
  const state = generateRandomState();
  params.append('state', state);

  // Générer code_verifier
  const codeVerifier = generateCodeVerifier(); // Déjà OK
  sessionStorage.setItem('twitter_code_verifier', codeVerifier);

  // Générer code_challenge avec SHA-256
  const codeChallenge = await generateCodeChallenge(codeVerifier);
  params.append('code_challenge', codeChallenge);
  params.append('code_challenge_method', 'S256'); // Pas 'plain'
}
```

**Temps estimé :** 2-3 heures

**Limitations :**
- Plan Free = Lecture seule (pas de tweets)
- Scopes disponibles : tweet.read, users.read, offline.access

---

## 📋 Réseaux à Configurer de Zéro

### 2. **LinkedIn** 💼 (PRIORITÉ MOYENNE)

**Pourquoi ?**
- Audience professionnelle importante
- API relativement simple
- Utile pour B2B

**Étapes de configuration :**

#### A. Créer l'Application LinkedIn

1. **Aller sur LinkedIn Developers**
   - URL: https://www.linkedin.com/developers/apps
   - Connexion avec votre compte LinkedIn

2. **Create App**
   - App name: `BasiraPublishing`
   - LinkedIn Page: Créer ou lier une page (requis)
   - App logo: Logo de l'app
   - Legal terms: Accepter

3. **Produits à activer**
   - ✅ Sign In with LinkedIn (gratuit)
   - ✅ Share on LinkedIn (gratuit)
   - ⏳ Marketing Developer Platform (nécessite review)

4. **OAuth 2.0 Settings**
   - Redirect URLs:
     ```
     https://basirapublishing.com/auth/callback/linkedin
     http://localhost:5173/auth/callback/linkedin
     ```

5. **Obtenir les Credentials**
   - Client ID: À copier
   - Client Secret: À copier

#### B. Configurer dans le Code

1. **Ajouter dans `.env`**
```env
# LinkedIn OAuth
VITE_LINKEDIN_CLIENT_ID=<votre_client_id>
VITE_LINKEDIN_CLIENT_SECRET=<votre_client_secret>
```

2. **Vérifier `oauth.ts`**
La configuration existe déjà (lignes 145-153) ✅

3. **Tester la connexion**
- Aller sur `/comptes`
- Cliquer "Connecter LinkedIn"
- Autoriser l'app
- Vérifier le callback

**Scopes utilisés :**
- `r_liteprofile` : Lire le profil
- `w_member_social` : Publier du contenu

**Temps estimé :** 2-3 heures

---

### 3. **Pinterest** 📌 (PRIORITÉ MOYENNE)

**Pourquoi ?**
- Excellent pour contenu visuel
- Audience engagée
- API bien documentée

**Étapes de configuration :**

#### A. Créer l'Application Pinterest

1. **Pinterest Developers**
   - URL: https://developers.pinterest.com/apps/
   - Connexion avec compte Pinterest Business

2. **Create App**
   - App name: `BasiraPublishing`
   - Description: Social media management tool
   - Privacy policy URL: `https://basirapublishing.com/privacy`
   - Terms of service URL: `https://basirapublishing.com/terms`

3. **OAuth Settings**
   - Redirect URIs:
     ```
     https://basirapublishing.com/auth/callback/pinterest
     http://localhost:5173/auth/callback/pinterest
     ```

4. **Scopes nécessaires**
   - `boards:read` : Lire les boards
   - `boards:write` : Créer/modifier boards
   - `pins:read` : Lire les pins
   - `pins:write` : Créer/modifier pins
   - `user_accounts:read` : Lire le profil

5. **Obtenir Credentials**
   - App ID: À copier
   - App Secret: À copier

#### B. Configurer dans le Code

1. **Ajouter dans `.env`**
```env
# Pinterest OAuth
VITE_PINTEREST_APP_ID=<votre_app_id>
VITE_PINTEREST_APP_SECRET=<votre_app_secret>
```

2. **La config existe déjà** dans `oauth.ts` (lignes 191-205) ✅

**Temps estimé :** 2-3 heures

---

### 4. **Reddit** 🤖 (PRIORITÉ BASSE)

**Pourquoi ?**
- Communautés engagées
- API gratuite et ouverte
- Bon pour niches spécifiques

**Étapes de configuration :**

#### A. Créer l'Application Reddit

1. **Reddit Apps**
   - URL: https://www.reddit.com/prefs/apps
   - Connexion avec compte Reddit

2. **Create App**
   - Type: **web app**
   - Name: `BasiraPublishing`
   - Description: Social media scheduler
   - About URL: `https://basirapublishing.com`
   - Redirect URI: `https://basirapublishing.com/auth/callback/reddit`

3. **Obtenir Credentials**
   - Client ID: Sous le nom de l'app
   - Client Secret: Affiché après création

#### B. Configurer dans le Code

1. **Ajouter dans `.env`**
```env
# Reddit OAuth
VITE_REDDIT_CLIENT_ID=<votre_client_id>
VITE_REDDIT_CLIENT_SECRET=<votre_client_secret>
```

2. **Config existe** dans `oauth.ts` (lignes 261-274) ✅

**Scopes utilisés :**
- `identity` : Identité utilisateur
- `submit` : Soumettre des posts
- `read` : Lire le contenu
- `mysubreddits` : Accéder aux subreddits

**Temps estimé :** 2-3 heures

---

### 5. **Telegram** ✈️ (PRIORITÉ BASSE)

**Pourquoi ?**
- Audience engagée
- API simple (Bot API)
- Pas d'OAuth classique

**⚠️ Différence importante :**
Telegram n'utilise PAS OAuth classique, mais un système de Bot.

**Étapes de configuration :**

#### A. Créer un Bot Telegram

1. **Ouvrir Telegram**
   - Rechercher `@BotFather`
   - Démarrer une conversation

2. **Créer le Bot**
   ```
   /newbot
   ```
   - Nom: `BasiraPublishing Bot`
   - Username: `BasiraPublishingBot` (doit finir par 'bot')

3. **Obtenir le Token**
   - BotFather vous donne un token
   - Format: `110201543:AAHdqTcvCH1vGWJxfSeofSAs0K5PALDsaw`

4. **Configurer les permissions**
   ```
   /setprivacy
   - Sélectionner le bot
   - Disable (pour lire les messages)
   ```

#### B. Configurer dans le Code

1. **Ajouter dans `.env`**
```env
# Telegram Bot API
VITE_TELEGRAM_BOT_TOKEN=<votre_bot_token>
```

2. **Modifier l'implémentation**
Telegram nécessite une approche différente :
- Pas d'OAuth redirect
- Utilise Bot API directement
- Publication via `sendMessage`, `sendPhoto`, etc.

**Temps estimé :** 2-3 heures

**Note :** Nécessite refonte du flow OAuth pour ce réseau

---

### 6. **Threads** 🧵 (PRIORITÉ BASSE)

**Pourquoi ?**
- Nouveau réseau Meta
- Intégration avec Instagram
- API récente (2023)

**Étapes de configuration :**

#### A. Créer l'Application Threads

1. **Meta for Developers**
   - URL: https://developers.facebook.com
   - Peut utiliser la même app que Facebook/Instagram
   - Ou créer une app dédiée

2. **Activer Threads API**
   - Dans l'app Facebook existante
   - Add Product → Threads
   - Configurer les permissions

3. **OAuth Settings**
   - Redirect URIs:
     ```
     https://basirapublishing.com/auth/callback/threads
     ```

4. **Scopes nécessaires**
   - `threads_basic` : Info de base
   - `threads_content_publish` : Publier
   - `threads_manage_insights` : Analytics
   - `threads_manage_replies` : Gérer réponses

#### B. Configurer dans le Code

1. **Ajouter dans `.env`**
```env
# Threads OAuth (peut utiliser Facebook App ID)
VITE_THREADS_APP_ID=<votre_app_id>
VITE_THREADS_APP_SECRET=<votre_app_secret>
```

2. **Config existe** dans `oauth.ts` (lignes 242-255) ✅

**⚠️ Attention :**
- API très récente, peut changer
- Nécessite compte Threads vérifié
- Documentation en évolution

**Temps estimé :** 3-4 heures

---

## 🚫 Réseaux Complexes (À faire en dernier)

### 7. **Snapchat** 👻

**Pourquoi c'est complexe ?**
- Process d'approval strict
- Nécessite justification business
- API limitée aux partenaires

**Recommandation :** À configurer seulement si vraiment nécessaire

**Temps estimé :** 6-8 heures + délai d'approval

---

### 8. **WhatsApp Business** 💬

**Pourquoi c'est complexe ?**
- Nécessite Business Account vérifié
- Process de vérification long
- API payante (après essai gratuit)

**Recommandation :** À configurer seulement pour usage professionnel

**Temps estimé :** 6-8 heures + vérification business

---

## 📅 Planning Recommandé

### Semaine 1 : Déblocage
- **Jour 1 :** Twitter (corriger PKCE)
- **Jour 2 :** LinkedIn (créer app + test)
- **Jour 3 :** Pinterest (créer app + test)

### Semaine 2 : Complémentaires
- **Jour 4 :** Reddit (créer app + test)
- **Jour 5 :** Telegram (créer bot + adapter code)
- **Jour 6 :** Threads (activer API + test)

### Semaine 3 : Complexes (optionnel)
- **Jours 7-8 :** Snapchat (si nécessaire)
- **Jours 9-10 :** WhatsApp (si nécessaire)

---

## ✅ Checklist de Progression

| Réseau    | App Créée | Credentials | Config Code | Testé | Notes |
|-----------|-----------|-------------|-------------|-------|-------|
| Twitter   | ✅        | ✅          | ✅          | ❌    | Corriger PKCE |
| LinkedIn  | ⏳        | ⏳          | ✅          | ⏳    | À créer |
| Pinterest | ⏳        | ⏳          | ✅          | ⏳    | À créer |
| Reddit    | ⏳        | ⏳          | ✅          | ⏳    | À créer |
| Telegram  | ⏳        | ⏳          | ✅          | ⏳    | Bot API |
| Threads   | ⏳        | ⏳          | ✅          | ⏳    | Via Meta |
| Snapchat  | ⏳        | ⏳          | ✅          | ⏳    | Complexe |
| WhatsApp  | ⏳        | ⏳          | ✅          | ⏳    | Complexe |

---

## 🎯 Prochaine Action

**Choix recommandé :**

**Option A :** Débloquer Twitter (2-3h)
- Credentials déjà disponibles
- Juste corriger le code PKCE
- Quick win !

**Option B :** Configurer LinkedIn (2-3h)
- Simple à mettre en place
- API stable et documentée
- Utile pour audience pro

**Option C :** Tester d'abord les 4 réseaux configurés
- Valider que tout fonctionne
- Puis passer aux nouveaux

**Quelle option préférez-vous ?**

---

## 📝 Template pour Ajouter un Nouveau Réseau

Quand vous configurez un nouveau réseau :

1. **Créer l'app** sur le Developer Portal
2. **Obtenir credentials** (Client ID + Secret)
3. **Ajouter dans `.env`**
   ```env
   VITE_<PLATFORM>_CLIENT_ID=...
   VITE_<PLATFORM>_CLIENT_SECRET=...
   ```
4. **Vérifier `oauth.ts`** (config probablement déjà là)
5. **Tester la connexion** sur `/comptes`
6. **Documenter** les limitations et scopes

---

**Prêt à configurer le prochain réseau ?** 🚀

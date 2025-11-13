# État d'Avancement - Connexions OAuth Réseaux Sociaux

**Date de dernière mise à jour :** 2025-11-14
**Projet :** BasiraPublishing

---

## 📊 Vue d'Ensemble Globale

### Progression Générale

```
Réseaux configurés et prêts : 4/12 (33%)
Réseaux à débloquer       : 1/12 (8%)
Réseaux à configurer      : 7/12 (59%)

Total : 12 réseaux sociaux
```

**Barre de progression :**
```
████░░░░░░░░ 33% - Prêts à tester
█░░░░░░░░░░░  8% - À débloquer
███████░░░░░ 59% - À configurer
```

---

## ✅ Réseaux Prêts (4/12) - 33%

### 1. **Facebook** 🔵
**Statut :** ✅ PRÊT À TESTER

**Configuration :**
- App ID : `24854724030832799`
- App Secret : `0d17cb689894977544aa6a81161774f6`
- Redirect URI : `https://basirapublishing.com/auth/callback/facebook`
- Scopes : `public_profile`
- Mode : Development

**Localisation :**
- `.env` : Lignes 38-40 ✅
- `oauth.ts` : Lignes 174-185 ✅
- Callback : Route configurée ✅

**Actions requises :**
1. Tester la connexion OAuth
2. Vérifier le callback
3. Valider le stockage Supabase

**Temps estimé :** 30 minutes

---

### 2. **TikTok** 🎵
**Statut :** ✅ PRÊT À TESTER (Sandbox)

**Configuration :**
- Client Key : `sbawcwmqqdfczfstyo`
- Client Secret : `XN4KEjiQSghhipMLkCZj5G1sJcNotV93`
- Redirect URI : `https://basirapublishing.com/auth/callback/tiktok`
- Scopes : `user.info.basic`, `user.info.stats`, `video.upload`
- Mode : Sandbox

**Localisation :**
- `.env` : Lignes 17-21 ✅
- `oauth.ts` : Lignes 87-101 ✅
- Callback : Route configurée ✅

**Actions requises :**
1. Tester avec compte Sandbox
2. Vérifier récupération des stats
3. Valider le stockage

**Temps estimé :** 1 heure

**⚠️ Note :** Sandbox = Compte test uniquement

---

### 3. **Instagram** 📸
**Statut :** ✅ PRÊT À TESTER (via Facebook)

**Configuration :**
- App ID : `24854724030832799` (même que Facebook)
- Redirect URI : `https://basirapublishing.com/auth/callback/facebook`
- Scopes : `public_profile`
- Mode : Development

**Localisation :**
- `.env` : Lignes 10-11 ✅
- `oauth.ts` : Lignes 59-73 ✅
- Callback : Route configurée ✅

**Actions requises :**
1. Convertir compte en Business/Creator
2. Lier à une Page Facebook
3. Tester la connexion

**Temps estimé :** 1 heure

**⚠️ Prérequis :** Compte Instagram Business + Page Facebook

---

### 4. **YouTube** 📺
**Statut :** ✅ PRÊT À TESTER

**Configuration :**
- Client ID : `320918778481-neebgd9a37fv5vuh4fb47krss54amjs3.apps.googleusercontent.com`
- Client Secret : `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`
- Redirect URI : `https://basirapublishing.com/auth/callback/youtube`
- Scopes : `youtube.readonly`, `youtube.upload`, `userinfo.profile`

**Localisation :**
- `.env` : Lignes 24-25 ✅ (Ajouté aujourd'hui)
- `oauth.ts` : Lignes 107-119 ✅
- Callback : Route configurée ✅

**Actions requises :**
1. Vérifier Google Cloud Console
2. Tester la connexion
3. Vérifier récupération chaîne

**Temps estimé :** 1 heure

---

## ⚠️ Réseaux à Débloquer (1/12) - 8%

### 5. **Twitter/X** 🐦
**Statut :** ⚠️ BLOQUÉ (Code PKCE)

**Configuration :**
- Client ID : `UnQ2MWdBNmhjWVhtQUNCdlBMRUU6MTpjaQ`
- Client Secret : `LXYV9oXPSl-_eAi_RSIKSIwlN8U9JtHocgNweAFxWojcMF5D9o`
- Redirect URI : `https://basirapublishing.com/auth/callback/twitter`
- Scopes : `tweet.read`, `users.read`, `offline.access`
- Plan : Free (Lecture seule)

**Localisation :**
- Credentials : `docs/TWITTER-CREDENTIALS.md` ✅
- `oauth.ts` : Lignes 126-139 ✅
- `.env` : Lignes 28-29 ❌ (Vides)

**Problème :**
Le code PKCE utilise 'plain' au lieu de 'S256'. Twitter rejette cette méthode.

**Solution :**
1. Utiliser `generateCodeChallenge()` avec SHA-256
2. Remplacer `code_challenge_method: 'plain'` par `'S256'`
3. Tester le flow complet

**Temps estimé :** 2-3 heures

**Dernier commit :** `40751ed - Bloquer Twitter temporairement`

**⚠️ Limitation :** Plan Free = Pas de publication, lecture seule

---

## 📋 Réseaux à Configurer (7/12) - 59%

### 6. **LinkedIn** 💼
**Statut :** 📋 À CONFIGURER

**Ce qui existe :**
- Config OAuth : `oauth.ts` lignes 145-153 ✅
- Scopes définis : `r_liteprofile`, `w_member_social` ✅

**Ce qui manque :**
- ❌ Application LinkedIn
- ❌ Client ID + Secret
- ❌ Variables `.env`

**Actions requises :**
1. Créer app sur https://www.linkedin.com/developers/apps
2. Obtenir Client ID + Secret
3. Ajouter dans `.env`
4. Tester la connexion

**Temps estimé :** 2-3 heures

**Priorité :** MOYENNE (Audience professionnelle)

---

### 7. **Pinterest** 📌
**Statut :** 📋 À CONFIGURER

**Ce qui existe :**
- Config OAuth : `oauth.ts` lignes 191-205 ✅
- Scopes définis : `boards:read`, `pins:write`, etc. ✅

**Ce qui manque :**
- ❌ Application Pinterest
- ❌ App ID + Secret
- ❌ Variables `.env`

**Actions requises :**
1. Créer app sur https://developers.pinterest.com
2. Obtenir App ID + Secret
3. Ajouter dans `.env`
4. Tester la connexion

**Temps estimé :** 2-3 heures

**Priorité :** MOYENNE (Contenu visuel)

---

### 8. **Reddit** 🤖
**Statut :** 📋 À CONFIGURER

**Ce qui existe :**
- Config OAuth : `oauth.ts` lignes 261-274 ✅
- Scopes définis : `identity`, `submit`, `read`, etc. ✅

**Ce qui manque :**
- ❌ Application Reddit
- ❌ Client ID + Secret
- ❌ Variables `.env`

**Actions requises :**
1. Créer app sur https://www.reddit.com/prefs/apps
2. Obtenir Client ID + Secret
3. Ajouter dans `.env`
4. Tester la connexion

**Temps estimé :** 2-3 heures

**Priorité :** BASSE (Niches spécifiques)

---

### 9. **Telegram** ✈️
**Statut :** 📋 À CONFIGURER

**Ce qui existe :**
- Config OAuth : `oauth.ts` lignes 159-166 ✅

**Ce qui manque :**
- ❌ Bot Telegram
- ❌ Bot Token
- ❌ Variables `.env`
- ⚠️ Implémentation différente (Bot API, pas OAuth)

**Actions requises :**
1. Créer bot via @BotFather
2. Obtenir Bot Token
3. Adapter le code (pas OAuth classique)
4. Tester l'envoi de messages

**Temps estimé :** 2-3 heures

**Priorité :** BASSE

**⚠️ Note :** Nécessite refonte du flow (Bot API ≠ OAuth)

---

### 10. **Threads** 🧵
**Statut :** 📋 À CONFIGURER

**Ce qui existe :**
- Config OAuth : `oauth.ts` lignes 242-255 ✅
- Scopes définis : `threads_basic`, `threads_content_publish`, etc. ✅

**Ce qui manque :**
- ❌ Application Threads (peut utiliser Facebook App)
- ❌ App ID + Secret
- ❌ Variables `.env`

**Actions requises :**
1. Activer Threads API dans app Facebook
2. Configurer les scopes
3. Ajouter credentials dans `.env`
4. Tester la connexion

**Temps estimé :** 3-4 heures

**Priorité :** BASSE (API récente)

**⚠️ Note :** API en évolution, peut changer

---

### 11. **Snapchat** 👻
**Statut :** 📋 À CONFIGURER (Complexe)

**Ce qui existe :**
- Config OAuth : `oauth.ts` lignes 211-219 ✅

**Ce qui manque :**
- ❌ Application Snapchat
- ❌ Client ID + Secret
- ❌ Approval de Snapchat (process strict)

**Actions requises :**
1. Demander accès Snapchat Marketing API
2. Justification business (peut prendre plusieurs jours)
3. Configurer après approval
4. Tester

**Temps estimé :** 6-8 heures + délai d'approval

**Priorité :** TRÈS BASSE (Complexe et limité)

**⚠️ Note :** Process d'approval strict

---

### 12. **WhatsApp Business** 💬
**Statut :** 📋 À CONFIGURER (Complexe)

**Ce qui existe :**
- Config OAuth : `oauth.ts` lignes 225-236 ✅
- Scopes définis : `whatsapp_business_management`, etc. ✅

**Ce qui manque :**
- ❌ WhatsApp Business Account
- ❌ Vérification Meta Business
- ❌ App ID + Secret

**Actions requises :**
1. Créer WhatsApp Business Account
2. Vérification business (process long)
3. Activer WhatsApp API
4. Configurer et tester

**Temps estimé :** 6-8 heures + vérification business

**Priorité :** TRÈS BASSE (Complexe et usage spécifique)

**⚠️ Note :** API payante après essai gratuit

---

## 📈 Plan d'Action Recommandé

### Phase 1 : Tests (Cette semaine)
**Objectif :** Valider les 4 réseaux prêts

1. **Jour 1 :** Tester Facebook (30 min) ✅
2. **Jour 1 :** Tester TikTok (1h)
3. **Jour 2 :** Tester YouTube (1h)
4. **Jour 2 :** Tester Instagram (1h)

**Résultat attendu :** 4 réseaux fonctionnels, système validé

---

### Phase 2 : Déblocage (Semaine prochaine)
**Objectif :** Débloquer Twitter

1. **Jour 3 :** Corriger PKCE Twitter (2-3h)
2. **Jour 3 :** Tester Twitter OAuth

**Résultat attendu :** 5/12 réseaux connectés (42%)

---

### Phase 3 : Configuration (2 semaines suivantes)
**Objectif :** Configurer les réseaux prioritaires

**Semaine 2 :**
1. LinkedIn (2-3h)
2. Pinterest (2-3h)
3. Reddit (2-3h)

**Semaine 3 :**
4. Telegram (2-3h)
5. Threads (3-4h)

**Résultat attendu :** 10/12 réseaux connectés (83%)

---

### Phase 4 : Complexes (Optionnel)
**Objectif :** Snapchat et WhatsApp si nécessaire

- Snapchat : Si demande utilisateur
- WhatsApp : Si usage business confirmé

---

## 🎯 Prochaines Actions Immédiates

### Option A : Tester les 4 réseaux prêts (Recommandé)
**Temps :** 3-4 heures
**Bénéfice :** Validation du système, 4 réseaux fonctionnels

1. Suivre le guide `docs/GUIDE-TEST-OAUTH.md`
2. Tester Facebook → TikTok → YouTube → Instagram
3. Documenter les résultats
4. Corriger les bugs éventuels

---

### Option B : Débloquer Twitter d'abord
**Temps :** 2-3 heures
**Bénéfice :** Réseau populaire débloqué

1. Corriger le code PKCE
2. Tester le flow OAuth
3. Valider la connexion

---

### Option C : Configurer LinkedIn
**Temps :** 2-3 heures
**Bénéfice :** Nouveau réseau, audience professionnelle

1. Créer l'app LinkedIn
2. Configurer `.env`
3. Tester la connexion

---

## 📊 Métriques de Progression

### Réseaux par Statut
- ✅ Prêts : 4 (33%)
- ⚠️ Bloqués : 1 (8%)
- 📋 À configurer : 7 (59%)

### Par Priorité
- 🔴 Haute : 4 (Facebook, TikTok, Instagram, YouTube)
- 🟡 Moyenne : 3 (Twitter, LinkedIn, Pinterest)
- 🟢 Basse : 5 (Reddit, Telegram, Threads, Snapchat, WhatsApp)

### Temps Estimé Total
- **Prêts :** 3-4h (tests)
- **À débloquer :** 2-3h (Twitter)
- **À configurer :** 18-24h (7 réseaux)
- **TOTAL :** 23-31h (~3-4 jours de travail)

---

## 📝 Documents de Référence

1. **Guide de Test** : `docs/GUIDE-TEST-OAUTH.md`
   - Comment tester Facebook, TikTok, Instagram, YouTube

2. **Guide de Configuration** : `docs/RESEAUX-A-CONFIGURER.md`
   - Comment configurer les 8 réseaux restants

3. **Credentials Twitter** : `docs/TWITTER-CREDENTIALS.md`
   - Informations complètes sur Twitter OAuth

4. **Roadmap Globale** : `docs/INTEGRATION-ROADMAP.md`
   - Vue d'ensemble stratégique

---

## ✅ Checklist de Suivi

### Tests (Phase 1)
- [ ] Facebook OAuth testé
- [ ] TikTok OAuth testé
- [ ] Instagram OAuth testé
- [ ] YouTube OAuth testé
- [ ] Tous stockent correctement dans Supabase

### Déblocage (Phase 2)
- [ ] Twitter PKCE corrigé
- [ ] Twitter OAuth testé
- [ ] Twitter stocke dans Supabase

### Configuration (Phase 3)
- [ ] LinkedIn app créée
- [ ] Pinterest app créée
- [ ] Reddit app créée
- [ ] Telegram bot créé
- [ ] Threads activé

### Optionnel (Phase 4)
- [ ] Snapchat (si nécessaire)
- [ ] WhatsApp (si nécessaire)

---

**Dernière mise à jour :** 2025-11-14 15:30
**Prochaine révision :** Après tests Phase 1

---

## 🚀 Quelle est votre prochaine action ?

**Recommandation :** Commencez par **Option A** (Tester les 4 réseaux prêts)

Cela vous permettra de :
- ✅ Valider que le système OAuth fonctionne
- ✅ Avoir 4 réseaux connectés rapidement
- ✅ Identifier les bugs éventuels
- ✅ Gagner de la confiance avant de configurer les autres

**Prêt à tester ?** Suivez le guide `docs/GUIDE-TEST-OAUTH.md` ! 🎯

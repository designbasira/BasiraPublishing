# 🚀 Quick Start - Connexions Réseaux Sociaux

**BasiraPublishing** - Guide ultra-rapide

---

## ⚡ En 30 Secondes

### Statut Actuel
- ✅ **4 réseaux prêts** : Facebook, TikTok, Instagram, YouTube
- ⚠️ **1 bloqué** : Twitter (code à corriger)
- 📋 **7 à configurer** : LinkedIn, Pinterest, Reddit, Telegram, Threads, Snapchat, WhatsApp

### Prochaine Action
**Tester Facebook** (30 min) → Voir `docs/GUIDE-TEST-OAUTH.md`

---

## 📚 Documentation Complète

### Guides Principaux

1. **[README - Connexions Réseaux](docs/README-CONNEXIONS-RESEAUX.md)**
   - Vue d'ensemble complète
   - Comment démarrer
   - Architecture OAuth

2. **[Guide de Test OAuth](docs/GUIDE-TEST-OAUTH.md)**
   - Tester Facebook, TikTok, Instagram, YouTube
   - Étapes détaillées
   - Dépannage

3. **[Réseaux à Configurer](docs/RESEAUX-A-CONFIGURER.md)**
   - Comment configurer les 8 réseaux restants
   - Guides pas à pas
   - Templates

4. **[Statut OAuth](docs/STATUS-OAUTH-RESEAUX.md)**
   - État détaillé de chaque réseau
   - Plan d'action
   - Checklist de progression

5. **[Twitter Credentials](docs/TWITTER-CREDENTIALS.md)**
   - Informations complètes Twitter/X
   - Credentials et scopes
   - Limitations Plan Free

6. **[Roadmap Intégration](docs/INTEGRATION-ROADMAP.md)**
   - Planning 4 semaines
   - Stratégie par vagues
   - Contraintes par plateforme

---

## 🎯 3 Options pour Démarrer

### Option A : Tester les Réseaux Prêts ⭐ (Recommandé)
**Temps :** 3-4h | **Résultat :** 4 réseaux connectés

```bash
# 1. Lire le guide
cat docs/GUIDE-TEST-OAUTH.md

# 2. Démarrer l'app
npm run dev

# 3. Tester dans l'ordre
# Facebook (30min) → TikTok (1h) → YouTube (1h) → Instagram (1h)
```

---

### Option B : Débloquer Twitter
**Temps :** 2-3h | **Résultat :** Twitter connecté

```bash
# Voir docs/RESEAUX-A-CONFIGURER.md section Twitter
# Corriger PKCE : src/config/oauth.ts ligne 160-174
```

---

### Option C : Configurer un Nouveau Réseau
**Temps :** 2-3h | **Résultat :** LinkedIn/Pinterest/Reddit

```bash
# Voir docs/RESEAUX-A-CONFIGURER.md
# Choisir : LinkedIn (recommandé) | Pinterest | Reddit
```

---

## 📊 Progression Rapide

| Réseau | Statut | Temps | Action |
|--------|--------|-------|--------|
| Facebook | ✅ Prêt | 30min | [Tester](docs/GUIDE-TEST-OAUTH.md#1-facebook-) |
| TikTok | ✅ Prêt | 1h | [Tester](docs/GUIDE-TEST-OAUTH.md#2-tiktok-) |
| Instagram | ✅ Prêt | 1h | [Tester](docs/GUIDE-TEST-OAUTH.md#3-instagram-) |
| YouTube | ✅ Prêt | 1h | [Tester](docs/GUIDE-TEST-OAUTH.md#4-youtube-) |
| Twitter | ⚠️ Bloqué | 2-3h | [Débloquer](docs/RESEAUX-A-CONFIGURER.md#1-twitterx-) |
| LinkedIn | 📋 À faire | 2-3h | [Configurer](docs/RESEAUX-A-CONFIGURER.md#2-linkedin-) |
| Pinterest | 📋 À faire | 2-3h | [Configurer](docs/RESEAUX-A-CONFIGURER.md#3-pinterest-) |
| Reddit | 📋 À faire | 2-3h | [Configurer](docs/RESEAUX-A-CONFIGURER.md#4-reddit-) |
| Telegram | 📋 À faire | 2-3h | [Configurer](docs/RESEAUX-A-CONFIGURER.md#5-telegram-) |
| Threads | 📋 À faire | 3-4h | [Configurer](docs/RESEAUX-A-CONFIGURER.md#6-threads-) |
| Snapchat | 📋 Complexe | 6-8h | [Voir guide](docs/RESEAUX-A-CONFIGURER.md#7-snapchat-) |
| WhatsApp | 📋 Complexe | 6-8h | [Voir guide](docs/RESEAUX-A-CONFIGURER.md#8-whatsapp-business-) |

---

## 🔑 Credentials Quick Reference

### Déjà Configurés

**Facebook :**
```env
VITE_FACEBOOK_APP_ID=24854724030832799
VITE_FACEBOOK_APP_SECRET=0d17cb689894977544aa6a81161774f6
```

**TikTok (Sandbox) :**
```env
VITE_TIKTOK_CLIENT_KEY=sbawcwmqqdfczfstyo
VITE_TIKTOK_CLIENT_SECRET=XN4KEjiQSghhipMLkCZj5G1sJcNotV93
```

**YouTube :**
```env
VITE_YOUTUBE_CLIENT_ID=320918778481-neebgd9a37fv5vuh4fb47krss54amjs3.apps.googleusercontent.com
VITE_YOUTUBE_CLIENT_SECRET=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
```

**Twitter (À débloquer) :**
```env
# À ajouter dans .env
VITE_TWITTER_CLIENT_ID=UnQ2MWdBNmhjWVhtQUNCdlBMRUU6MTpjaQ
VITE_TWITTER_CLIENT_SECRET=LXYV9oXPSl-_eAi_RSIKSIwlN8U9JtHocgNweAFxWojcMF5D9o
```

---

## 🏁 Démarrage Express (5 min)

```bash
# 1. Cloner ou mettre à jour le repo
git pull

# 2. Installer les dépendances
npm install

# 3. Vérifier .env
cat .env | grep FACEBOOK

# 4. Démarrer l'app
npm run dev

# 5. Ouvrir le navigateur
# http://localhost:5173/comptes

# 6. Tester Facebook
# Cliquer "Connecter Facebook"
```

---

## ❓ Aide Rapide

**Erreur redirect_uri_mismatch ?**
→ Vérifier Developer Portal, URI doit être exact

**Token non stocké ?**
→ Vérifier RLS policies Supabase

**Code d'autorisation manquant ?**
→ Vérifier console navigateur (F12)

**Twitter PKCE fail ?**
→ Voir `docs/RESEAUX-A-CONFIGURER.md` section Twitter

---

## 📞 Documentation Complète

**Commencez ici :**
👉 [`docs/README-CONNEXIONS-RESEAUX.md`](docs/README-CONNEXIONS-RESEAUX.md)

---

**Prêt ? Testez Facebook maintenant !** 🚀

```bash
npm run dev
# → http://localhost:5173/comptes
# → Connecter Facebook
```

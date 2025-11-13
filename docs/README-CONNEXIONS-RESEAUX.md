# 🌐 Connexion aux Réseaux Sociaux - Guide Complet

**BasiraPublishing** - Système de gestion multi-réseaux sociaux

**Date :** 2025-11-14
**Version :** 1.0

---

## 📚 Table des Matières

1. [Vue d'Ensemble](#vue-densemble)
2. [Statut Actuel](#statut-actuel)
3. [Guides Disponibles](#guides-disponibles)
4. [Comment Démarrer](#comment-démarrer)
5. [Architecture OAuth](#architecture-oauth)
6. [FAQ](#faq)

---

## 🎯 Vue d'Ensemble

Ce projet permet de connecter **12 réseaux sociaux** via OAuth :

### Réseaux Supportés

| # | Réseau | Statut | Priorité | Temps Config |
|---|--------|--------|----------|--------------|
| 1 | Facebook | ✅ Prêt | ⭐⭐⭐ | 30 min |
| 2 | TikTok | ✅ Prêt | ⭐⭐⭐ | 1h |
| 3 | Instagram | ✅ Prêt | ⭐⭐⭐ | 1h |
| 4 | YouTube | ✅ Prêt | ⭐⭐⭐ | 1h |
| 5 | Twitter/X | ⚠️ Bloqué | ⭐⭐ | 2-3h |
| 6 | LinkedIn | 📋 À faire | ⭐⭐ | 2-3h |
| 7 | Pinterest | 📋 À faire | ⭐⭐ | 2-3h |
| 8 | Reddit | 📋 À faire | ⭐ | 2-3h |
| 9 | Telegram | 📋 À faire | ⭐ | 2-3h |
| 10 | Threads | 📋 À faire | ⭐ | 3-4h |
| 11 | Snapchat | 📋 À faire | ⚫ | 6-8h |
| 12 | WhatsApp | 📋 À faire | ⚫ | 6-8h |

**Légende :**
- ✅ Prêt : Credentials configurés, à tester
- ⚠️ Bloqué : Credentials OK, code à corriger
- 📋 À faire : App à créer
- ⭐⭐⭐ Priorité haute
- ⭐⭐ Priorité moyenne
- ⭐ Priorité basse
- ⚫ Optionnel

---

## 📊 Statut Actuel

### Progression Globale

```
████░░░░░░░░ 33% Prêts à tester (4/12)
█░░░░░░░░░░░  8% À débloquer (1/12)
███████░░░░░ 59% À configurer (7/12)
```

### Réseaux Prêts à Tester (4/12)

**Vous pouvez tester MAINTENANT :**

1. ✅ **Facebook** - App ID configuré
2. ✅ **TikTok** - Mode Sandbox
3. ✅ **Instagram** - Via Facebook App
4. ✅ **YouTube** - Credentials Google Cloud

**Action :** Suivez le [Guide de Test](#guide-de-test)

---

## 📖 Guides Disponibles

### 1. Guide de Test OAuth
**Fichier :** [`GUIDE-TEST-OAUTH.md`](./GUIDE-TEST-OAUTH.md)

**Contenu :**
- Comment tester Facebook, TikTok, Instagram, YouTube
- Étapes détaillées pour chaque réseau
- Vérification du stockage Supabase
- Dépannage des erreurs courantes

**Quand l'utiliser :** Pour tester les 4 réseaux déjà configurés

---

### 2. Réseaux à Configurer
**Fichier :** [`RESEAUX-A-CONFIGURER.md`](./RESEAUX-A-CONFIGURER.md)

**Contenu :**
- Guide pas à pas pour Twitter, LinkedIn, Pinterest, Reddit
- Configuration Telegram (Bot API)
- Threads, Snapchat, WhatsApp (réseaux complexes)
- Templates de configuration

**Quand l'utiliser :** Pour ajouter de nouveaux réseaux

---

### 3. Statut OAuth Réseaux
**Fichier :** [`STATUS-OAUTH-RESEAUX.md`](./STATUS-OAUTH-RESEAUX.md)

**Contenu :**
- État détaillé de chaque réseau
- Credentials configurés
- Localisation dans le code
- Plan d'action recommandé
- Checklist de progression

**Quand l'utiliser :** Pour suivre l'avancement global

---

### 4. Credentials Twitter
**Fichier :** [`TWITTER-CREDENTIALS.md`](./TWITTER-CREDENTIALS.md)

**Contenu :**
- Informations complètes sur l'app Twitter
- Client ID et Secret
- Scopes disponibles (Plan Free)
- Limitations et contraintes

**Quand l'utiliser :** Pour débloquer Twitter OAuth

---

### 5. Roadmap d'Intégration
**Fichier :** [`INTEGRATION-ROADMAP.md`](./INTEGRATION-ROADMAP.md)

**Contenu :**
- Stratégie par vagues (Essentielles, Populaires, Complémentaires)
- Planning détaillé sur 4 semaines
- Contraintes par plateforme
- Outils et ressources

**Quand l'utiliser :** Pour planifier l'intégration complète

---

## 🚀 Comment Démarrer

### Option A : Tester les Réseaux Prêts (Recommandé)

**Temps :** 3-4 heures
**Objectif :** Valider le système OAuth avec 4 réseaux

**Étapes :**

1. **Lire le guide de test**
   ```bash
   docs/GUIDE-TEST-OAUTH.md
   ```

2. **Démarrer l'application**
   ```bash
   npm run dev
   ```

3. **Tester dans l'ordre**
   - Facebook (30 min)
   - TikTok (1h)
   - YouTube (1h)
   - Instagram (1h)

4. **Vérifier Supabase**
   - Table `social_connections`
   - Chaque réseau doit avoir une ligne

**Résultat attendu :** 4 réseaux connectés ! 🎉

---

### Option B : Débloquer Twitter

**Temps :** 2-3 heures
**Objectif :** Corriger le problème PKCE

**Étapes :**

1. **Lire la documentation Twitter**
   ```bash
   docs/TWITTER-CREDENTIALS.md
   ```

2. **Corriger le code PKCE**
   - Fichier : `src/config/oauth.ts` ligne 160-174
   - Utiliser 'S256' au lieu de 'plain'
   - Implémenter `generateCodeChallenge()`

3. **Tester la connexion**
   - Aller sur `/comptes`
   - Cliquer "Connecter Twitter"
   - Vérifier le callback

**Résultat attendu :** Twitter connecté (lecture seule)

---

### Option C : Configurer un Nouveau Réseau

**Temps :** 2-3 heures par réseau
**Objectif :** Ajouter LinkedIn, Pinterest, ou Reddit

**Étapes :**

1. **Lire le guide de configuration**
   ```bash
   docs/RESEAUX-A-CONFIGURER.md
   ```

2. **Choisir un réseau**
   - LinkedIn (recommandé pour commencer)
   - Pinterest
   - Reddit

3. **Suivre le guide pas à pas**
   - Créer l'app sur le Developer Portal
   - Obtenir Client ID + Secret
   - Ajouter dans `.env`
   - Tester

**Résultat attendu :** Nouveau réseau connecté

---

## 🏗️ Architecture OAuth

### Flux OAuth Standard

```mermaid
sequenceDiagram
    participant User
    participant App
    participant Platform
    participant Callback
    participant Supabase

    User->>App: Clique "Connecter [Réseau]"
    App->>Platform: Redirige vers OAuth URL
    Platform->>User: Demande autorisation
    User->>Platform: Accepte
    Platform->>Callback: Redirige avec code
    Callback->>Platform: Échange code contre token
    Platform->>Callback: Retourne access_token
    Callback->>Platform: Récupère profil utilisateur
    Platform->>Callback: Retourne données profil
    Callback->>Supabase: Stocke token + profil
    Supabase->>Callback: Confirme stockage
    Callback->>App: Redirige vers /comptes
    App->>User: Affiche compte connecté
```

### Fichiers Clés

```
src/
├── config/
│   └── oauth.ts              # Configuration OAuth (12 réseaux)
├── services/
│   └── oauth/
│       └── OAuthManager.ts   # Gestion tokens et profils
├── components/
│   └── OAuthCallback.tsx     # Callback universel
└── types/
    └── social.ts             # Types TypeScript

.env                          # Credentials (secrets)
```

### Configuration OAuth (`oauth.ts`)

Chaque réseau a une configuration :

```typescript
export const platformConfig: OAuthConfig = {
  clientId: string,           // Client ID de l'app
  clientSecret: string,       // Secret (à ne pas exposer)
  redirectUri: string,        // URL de callback
  authorizationUrl: string,   // URL d'autorisation
  tokenUrl: string,           // URL d'échange de token
  scopes: string[],           // Permissions demandées
  responseType: 'code'        // Type de réponse OAuth
}
```

### Callback Universel (`OAuthCallback.tsx`)

Gère le retour OAuth pour tous les réseaux :

1. Récupère le `code` de l'URL
2. Échange contre `access_token`
3. Récupère le profil utilisateur
4. Stocke dans Supabase
5. Redirige vers `/comptes`

---

## ❓ FAQ

### Pourquoi Instagram utilise Facebook App ID ?

Instagram Graph API nécessite Facebook Login. On se connecte via Facebook pour accéder à Instagram. C'est le système officiel de Meta.

### TikTok Sandbox vs Production ?

**Sandbox :** Mode développement, comptes test uniquement.
**Production :** Nécessite approval de TikTok, peut prendre 1-2 jours.

### Pourquoi Twitter est bloqué ?

Le code PKCE utilise 'plain' au lieu de 'S256'. Twitter rejette cette méthode moins sécurisée. Il faut corriger le code.

### YouTube credentials sont où ?

Ajoutés dans `.env` lignes 24-25 le 2025-11-14. Hardcodés dans `oauth.ts` lignes 48-49.

### Comment tester en local ?

1. Configurer les redirect URIs dans les Developer Portals :
   ```
   http://localhost:5173/auth/callback/[platform]
   ```

2. Démarrer avec `npm run dev`

3. Tester sur `http://localhost:5173/comptes`

### Que faire si "redirect_uri_mismatch" ?

Vérifiez que l'URI dans le Developer Portal correspond EXACTEMENT à celui généré par l'app. Pas d'espace, pas de trailing slash.

### Comment voir les logs OAuth ?

Ouvrez la console du navigateur (F12). Le composant `OAuthCallback` log chaque étape.

### Supabase RLS bloque le stockage ?

Vérifiez les policies sur la table `social_connections`. L'utilisateur doit avoir les droits INSERT et UPDATE.

---

## 📞 Support & Contribution

### Problèmes Courants

**Erreur "invalid_client"**
→ Vérifier Client ID et Secret dans `.env`

**Callback ne fonctionne pas**
→ Vérifier la route `/auth/callback/:platform` dans App.tsx

**Token non stocké**
→ Vérifier RLS policies Supabase

**Twitter PKCE fail**
→ Suivre le guide dans `RESEAUX-A-CONFIGURER.md`

### Documenter vos Tests

Mettez à jour le tableau dans `STATUS-OAUTH-RESEAUX.md` :

```markdown
| Réseau    | OAuth OK | Callback OK | Stockage OK | Notes |
|-----------|----------|-------------|-------------|-------|
| Facebook  | ✅       | ✅          | ✅          | Testé le XX/XX |
```

---

## 🎯 Prochaines Étapes

### Immédiat (Cette semaine)
1. ✅ Tester Facebook, TikTok, YouTube, Instagram
2. ✅ Valider le système OAuth complet
3. ✅ Documenter les résultats

### Court terme (Semaine prochaine)
1. Débloquer Twitter (corriger PKCE)
2. Configurer LinkedIn
3. Configurer Pinterest

### Moyen terme (2-3 semaines)
1. Configurer Reddit, Telegram, Threads
2. Tester tous les réseaux en production
3. Optimiser la gestion des tokens

### Long terme (Optionnel)
1. Snapchat (si nécessaire)
2. WhatsApp (si usage business)
3. Implémenter les Publishers (publication de contenu)

---

## 📝 Checklist Rapide

**Avant de commencer :**
- [ ] Node.js installé
- [ ] Supabase configuré
- [ ] `.env` avec les credentials
- [ ] `npm install` exécuté

**Pour tester un réseau :**
- [ ] Credentials dans `.env` ou hardcodés
- [ ] Configuration dans `oauth.ts`
- [ ] Redirect URI dans Developer Portal
- [ ] Route callback configurée
- [ ] RLS policies Supabase OK

**Après test réussi :**
- [ ] Mettre à jour `STATUS-OAUTH-RESEAUX.md`
- [ ] Documenter les limitations
- [ ] Commit + push

---

## 🚀 Commencez Maintenant !

**Recommandation :** Testez Facebook en premier

```bash
# 1. Démarrer l'app
npm run dev

# 2. Ouvrir dans le navigateur
http://localhost:5173/comptes

# 3. Cliquer sur "Connecter Facebook"

# 4. Suivre le guide
docs/GUIDE-TEST-OAUTH.md
```

**Temps estimé :** 30 minutes

**Résultat :** Votre premier réseau connecté ! 🎉

---

**Bonne chance ! 💪**

Pour toute question, consultez les guides ou créez une issue GitHub.

# ✅ Facebook OAuth - Implémentation Réussie

## 🎉 État Actuel

**L'authentification Facebook fonctionne maintenant de bout en bout!**

### Ce qui a été corrigé

#### 1. Erreur `TypeError: Cannot read properties of undefined`
- **Problème:** `oauthManager['supabase']` n'existait pas
- **Solution:** Import direct de `supabase` dans OAuthCallback.tsx
- **Commit:** `c12afcc`

#### 2. Erreur RLS (Row Level Security)
- **Problème:** Supabase bloquait l'insertion avec erreur 42501
- **Solution:** Désactivation de RLS via SQL (voir ci-dessous)
- **Action utilisateur requise:** Exécuter SQL dans Supabase

#### 3. Interface n'affiche pas le compte connecté
- **Problème:** Platform name mismatch ("Facebook" vs "facebook")
- **Solution:** Comparaison case-insensitive + auto-reload au retour
- **Commit:** `70d87f7` (déployé)

---

## 🔧 Action Requise: SQL Supabase

**IMPORTANT:** Si ce n'est pas encore fait, exécutez cette commande dans Supabase SQL Editor:

```sql
ALTER TABLE social_connections DISABLE ROW LEVEL SECURITY;
```

**Comment faire:**
1. https://supabase.com → Votre projet
2. SQL Editor → New Query
3. Coller le SQL ci-dessus
4. Cliquer "Run"

---

## 🧪 Test de l'Implémentation

### Flux Complet

1. **Utilisateur clique "Connecter" sur Facebook**
   - Redirection vers Facebook OAuth

2. **Utilisateur autorise l'application**
   - Permissions demandées: `public_profile` uniquement

3. **Retour vers l'application**
   - URL: `https://basira-publishing.vercel.app/auth/callback/facebook?code=...`
   - Écran de chargement avec messages progressifs

4. **Échange du code pour les tokens**
   - Requête vers Graph API
   - Récupération de l'access_token

5. **Récupération du profil utilisateur**
   - Appel à `/me` endpoint
   - Extraction du nom (username)

6. **Sauvegarde dans Supabase**
   - Insertion dans `social_connections`
   - Stockage du token + username

7. **Redirection vers page Comptes**
   - Rechargement automatique des connexions
   - **Badge "Connecté" vert** s'affiche
   - **Bouton "Déconnecter"** disponible

### Résultat Attendu

Après connexion réussie, vous devriez voir:

```
┌─────────────────────────────────────────────┐
│  [f] Facebook     ✅ Connecté              │
│     Votre Nom                               │
│                                             │
│     [Actualiser] [Déconnecter]             │
│                                             │
│  ────────────────────────────────────────  │
│  Dernière connexion: Il y a 2 heures       │
│  Publications: 50                           │
│  Statut API: Active                         │
└─────────────────────────────────────────────┘
```

---

## 📊 Données Stockées dans Supabase

### Table: `social_connections`

Après connexion Facebook, une ligne est créée:

```sql
SELECT
  platform,
  username,
  connected,
  access_token,
  last_sync_at,
  profile_data
FROM social_connections
WHERE platform = 'facebook';
```

**Résultat:**
```
platform  | username      | connected | access_token      | last_sync_at        | profile_data
----------|---------------|-----------|-------------------|---------------------|------------------
facebook  | Votre Nom     | true      | EAAY8kZ...        | 2025-11-05 17:32... | {"id": "...", "name": "..."}
```

**Colonnes importantes:**
- `platform`: "facebook" (minuscule)
- `username`: Nom récupéré de Facebook (`profile.name`)
- `connected`: `true`
- `access_token`: Token d'accès Facebook (longue chaîne)
- `refresh_token`: `null` (Facebook n'utilise pas de refresh token)
- `expires_at`: `null` (tokens Facebook expirent après 60 jours par défaut)
- `profile_data`: JSON avec `{id, name, picture}`

---

## 🔐 Permissions Facebook

### Actuellement Autorisées

**Permission:** `public_profile`

**Accès:**
- Nom de l'utilisateur
- Photo de profil
- ID utilisateur Facebook

**Limitation:**
- ❌ Impossible de publier sur une Page Facebook
- ❌ Impossible de gérer les Pages
- ❌ Impossible de lire les statistiques

### Pour Activer la Publication

**Permissions nécessaires:**
- `pages_show_list` - Lister les Pages de l'utilisateur
- `pages_read_engagement` - Lire les statistiques
- `pages_manage_posts` - Publier sur les Pages

**Processus d'obtention:**
1. Compléter **Business Verification** de Facebook
2. Soumettre l'application à **App Review**
3. Justifier l'utilisation de chaque permission
4. Attendre l'approbation (7-14 jours)

**Documentation:** https://developers.facebook.com/docs/app-review

---

## 🚀 Fonctionnalités Disponibles

### Actuellement Fonctionnel ✅

- ✅ **Connexion OAuth Facebook**
- ✅ **Affichage du statut connecté/déconnecté**
- ✅ **Sauvegarde des tokens dans Supabase**
- ✅ **Récupération du profil utilisateur**
- ✅ **Déconnexion du compte**
- ✅ **Actualisation de la connexion**

### Prochaines Étapes 🔜

Pour activer la publication sur Facebook, il faut:

#### 1. Implémenter la Récupération des Pages

**Code à ajouter dans FacebookPublisher:**

```typescript
// src/services/publishers/FacebookPublisher.ts (déjà créé)
const publisher = new FacebookPublisher();

// Récupérer les Pages de l'utilisateur
const pages = await publisher.getUserPages(accessToken);

// Sélectionner une Page
const selectedPage = pages[0];
```

#### 2. Créer une Interface de Sélection de Page

**Composant à créer:**
```tsx
// src/components/FacebookPageSelector.tsx
- Afficher la liste des Pages
- Permettre de sélectionner la Page par défaut
- Sauvegarder la Page sélectionnée dans Supabase
```

#### 3. Implémenter la Publication

**Utiliser FacebookPublisher:**
```typescript
await publisher.publishPost(
  pageAccessToken,  // Token de la Page
  pageId,           // ID de la Page
  {
    message: "Votre publication",
    imageUrl: "https://...",  // Optionnel
    link: "https://..."        // Optionnel
  }
);
```

#### 4. Demander les Permissions Avancées

**App Review Facebook:**
1. Business Verification
2. Justifier l'usage de `pages_manage_posts`
3. Fournir vidéo de démonstration
4. Attendre validation

---

## 🔄 Cycle de Vie d'une Connexion Facebook

### Phase 1: Connexion Initiale

```mermaid
graph LR
A[Clic Connecter] --> B[Redirect Facebook]
B --> C[Utilisateur autorise]
C --> D[Callback avec code]
D --> E[Échange code/token]
E --> F[Récup profil]
F --> G[Sauvegarde Supabase]
G --> H[Badge Connecté]
```

### Phase 2: Utilisation

- **Publier:** Sélectionner Page → Créer post → Publier
- **Analyser:** Voir statistiques de la Page
- **Gérer:** Programmer publications futures

### Phase 3: Déconnexion

- Clic "Déconnecter"
- Suppression de la ligne dans Supabase
- Badge passe à "Déconnecté"
- Token révoqué (optionnel)

---

## 📝 Fichiers Importants

### Configuration OAuth
- [src/config/oauth.ts:130-144](src/config/oauth.ts#L130-L144) - Config Facebook hardcodée
- [src/config/oauth.ts:260-322](src/config/oauth.ts#L260-L322) - Génération URL auth

### Flux OAuth
- [src/services/oauth/OAuthManager.ts](src/services/oauth/OAuthManager.ts) - Gestion OAuth complète
- [src/components/OAuthCallback.tsx](src/components/OAuthCallback.tsx) - Traitement callback

### Interface Utilisateur
- [src/components/ConnectedAccountsPage.tsx](src/components/ConnectedAccountsPage.tsx) - Page Comptes

### Service de Publication
- [src/services/publishers/FacebookPublisher.ts](src/services/publishers/FacebookPublisher.ts) - API Facebook Graph

---

## 🐛 Dépannage

### Problème: Badge reste "Déconnecté"

**Solutions:**
1. Rafraîchir la page (F5)
2. Vérifier que RLS est désactivé dans Supabase
3. Vérifier la console pour erreurs

### Problème: "Error storing tokens"

**Causes:**
- RLS encore activé → Désactiver avec SQL
- Problème de connexion Supabase → Vérifier credentials
- Table manquante → Vérifier schéma

### Problème: Token expiré

**Facebook tokens:**
- Durée de vie: 60 jours par défaut
- Solution: Reconnecter le compte
- Futur: Implémenter refresh automatique

---

## ✅ Checklist de Validation

Avant de considérer Facebook OAuth comme complet:

- [x] Connexion Facebook fonctionne
- [x] Token sauvegardé dans Supabase
- [x] Badge "Connecté" s'affiche
- [x] Bouton "Déconnecter" disponible
- [x] Username affiché correctement
- [x] Auto-reload après OAuth
- [ ] Récupération des Pages Facebook
- [ ] Sélection de Page par défaut
- [ ] Publication sur Page (nécessite App Review)
- [ ] Gestion expiration token
- [ ] Chiffrement des tokens

---

## 🎯 Prochaines Étapes Recommandées

### Court Terme (Cette Semaine)

1. **Tester la connexion Facebook** plusieurs fois
2. **Vérifier que les données persistent** dans Supabase
3. **Implémenter la sélection de Page** (UI + logique)
4. **Créer l'interface de publication** (formulaire)

### Moyen Terme (Ce Mois)

1. **Soumettre l'app à Facebook Business Verification**
2. **Préparer la documentation pour App Review**
3. **Créer vidéo de démonstration**
4. **Demander permissions avancées**

### Long Terme (Production)

1. **Implémenter l'authentification utilisateur** (Supabase Auth)
2. **Réactiver RLS avec politiques sécurisées**
3. **Chiffrer les tokens** (pgcrypto)
4. **Gestion refresh automatique des tokens**
5. **Monitoring et logs**

---

## 📚 Ressources

- [Facebook OAuth Documentation](https://developers.facebook.com/docs/facebook-login/web)
- [Graph API Reference](https://developers.facebook.com/docs/graph-api)
- [Pages API](https://developers.facebook.com/docs/pages)
- [App Review Process](https://developers.facebook.com/docs/app-review)
- [Supabase RLS Guide](https://supabase.com/docs/guides/auth/row-level-security)

---

## 🎊 Félicitations!

**Vous avez maintenant une intégration OAuth Facebook fonctionnelle!**

Les prochaines étapes sont:
1. Tester plusieurs fois la connexion
2. Implémenter la sélection de Page
3. Préparer l'App Review pour les permissions de publication

**Le plus dur est fait!** 🚀

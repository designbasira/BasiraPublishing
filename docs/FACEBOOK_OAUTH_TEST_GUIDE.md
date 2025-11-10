# Guide de Test - Authentification Facebook OAuth

## État Actuel de l'Implémentation

### Dernier Commit
- **Commit**: `6bacd57 - fix: replace upsert with conditional insert/update to avoid Supabase constraint error`
- **Date**: Déployé automatiquement sur Vercel
- **URL Production**: https://basira-publishing.vercel.app

### Corrections Appliquées

1. **Stockage Supabase** ✅
   - Remplacement de `.upsert()` par une logique conditionnelle
   - Vérification si le compte existe → update sinon → insert
   - Correction de l'erreur PostgreSQL 42P10

2. **Credentials Facebook** ✅
   - App ID: `24854724030832799` (hardcodé)
   - App Secret: `0d17cb689894977544aa6a81161774f6` (hardcodé)
   - Permissions: `public_profile` uniquement (fonctionne en mode Development)

3. **Configuration OAuth** ✅
   - Redirect URI: `https://basira-publishing.vercel.app/auth/callback/facebook`
   - State CSRF: Sauvegardé dans sessionStorage (temporairement désactivé pour debug)

4. **Pages Requises par Facebook** ✅
   - Privacy Policy: https://basira-publishing.vercel.app/privacy-policy
   - Data Deletion: https://basira-publishing.vercel.app/data-deletion

---

## Procédure de Test Complète

### Étape 1: Préparation
```bash
# Ouvrir une fenêtre de navigation privée (incognito)
# Naviguer vers: https://basira-publishing.vercel.app
```

### Étape 2: Navigation vers Comptes
1. L'application devrait afficher le dashboard
2. Cliquer sur "Comptes" dans le menu latéral ou la barre de navigation

### Étape 3: Initier la Connexion Facebook
1. Sur la page "Comptes Connectés", trouver la carte Facebook
2. Cliquer sur le bouton "Connecter"
3. **Vérification Console**:
   ```javascript
   // Devrait afficher:
   [generateAuthUrl] Platform: facebook
   Initiating OAuth for facebook
   Redirecting to: https://www.facebook.com/v18.0/dialog/oauth?...
   ```

### Étape 4: Autorisation Facebook
1. Redirection vers la page d'autorisation Facebook
2. L'URL devrait ressembler à:
   ```
   https://www.facebook.com/v18.0/dialog/oauth?
     client_id=24854724030832799&
     redirect_uri=https://basira-publishing.vercel.app/auth/callback/facebook&
     response_type=code&
     scope=public_profile&
     state=<random_state>
   ```
3. **Actions attendues**:
   - Page Facebook affichant "SocialSync Pro demande l'autorisation"
   - Permissions demandées: "Profil public" uniquement
   - Boutons: "Continuer" / "Annuler"
4. Cliquer sur "Continuer"

### Étape 5: Callback OAuth
1. Redirection vers: `https://basira-publishing.vercel.app/auth/callback/facebook?code=...&state=...`
2. L'écran d'authentification devrait s'afficher avec:
   - Icône de chargement (spinner doré)
   - Messages progressifs:
     - "Connexion en cours..."
     - "Échange du code d'autorisation avec facebook..."
     - "Récupération des informations du profil..."
     - "Sauvegarde de la connexion..."
3. **Vérification Console**:
   ```javascript
   [OAuth Callback] State validation: {
     receivedState: "...",
     savedState: "...",
     platform: "facebook"
   }
   Exchanging code for tokens on facebook
   ```

### Étape 6: Succès Attendu
1. **Écran de Succès**:
   - Icône de validation verte (CheckCircle)
   - Message: "Connexion réussie !"
   - Sous-message: "Connexion à facebook réussie !"
   - "Redirection en cours..."
2. Redirection automatique vers la page Comptes après 2 secondes
3. **Dans la liste des comptes connectés**:
   - Carte Facebook devrait afficher:
     - Badge "Connecté" (vert)
     - Nom d'utilisateur récupéré
     - Date de dernière synchronisation
     - Boutons "Paramètres" et "Déconnecter"

---

## Vérifications Techniques

### Console Navigateur (DevTools)

#### Logs Attendus (Succès)
```javascript
// 1. Initiation
[generateAuthUrl] Platform: facebook { clientId: "24854724030832799", ... }
Initiating OAuth for facebook
Redirecting to: https://www.facebook.com/v18.0/dialog/oauth?...

// 2. Callback
[OAuth Callback] State validation: { receivedState: "...", savedState: "...", platform: "facebook" }
Exchanging code for tokens on facebook

// 3. Stockage
Storing tokens for facebook
```

#### Erreurs Potentielles

**Erreur 1: "OAuth config not found or incomplete for facebook"**
- **Cause**: Credentials non chargés
- **Solution**: Vérifier que le build Vercel inclut les credentials hardcodés

**Erreur 2: "État OAuth invalide"**
- **Cause**: State mismatch (validation temporairement désactivée)
- **Fichier**: `src/components/OAuthCallback.tsx:52-57`
- **Note**: Cette validation est commentée pour debug

**Erreur 3: Supabase Error (42P10)**
- **Cause**: Constraint error (normalement corrigé)
- **Solution**: Vérifier le dernier commit est déployé

**Erreur 4: "Error storing tokens"**
- **Causes possibles**:
  - Problème de connexion Supabase
  - Problème de permissions RLS (Row Level Security)
  - Schema de table incorrect

### Vérification Supabase

#### Base de Données
```sql
-- Vérifier les connexions stockées
SELECT
  id,
  platform,
  username,
  connected,
  last_sync_at,
  created_at
FROM social_connections
WHERE platform = 'facebook';
```

#### Structure Attendue
```typescript
{
  id: string (UUID)
  platform: "facebook"
  username: string (nom récupéré de Facebook)
  access_token: string (token d'accès)
  refresh_token: string | null
  expires_at: string | null (ISO timestamp)
  connected: true
  last_sync_at: string (ISO timestamp)
  created_at: string (ISO timestamp)
  followers_count: string
  profile_data: object (données du profil Facebook)
}
```

---

## Tests de Régression

### Test 1: Connexion Multiple
1. Se connecter à Facebook
2. Se déconnecter
3. Se reconnecter
**Attendu**: Mise à jour du compte existant, pas de duplication

### Test 2: Connexion Existante
1. Se connecter une première fois
2. Sans se déconnecter, réinitier le flux OAuth
**Attendu**: Mise à jour des tokens, pas d'erreur

### Test 3: Annulation
1. Initier la connexion Facebook
2. Sur la page Facebook, cliquer "Annuler"
**Attendu**: Redirection avec error parameter, message d'erreur affiché

---

## Configuration Facebook Developer

### Paramètres Actuels
- **App Name**: SocialSync Pro / BasiraPublishing
- **App ID**: 24854724030832799
- **App Secret**: 0d17cb689894977544aa6a81161774f6
- **Mode**: Development
- **Redirect URI**: `https://basira-publishing.vercel.app/auth/callback/facebook`

### URLs Requises
- **Privacy Policy**: https://basira-publishing.vercel.app/privacy-policy
- **Data Deletion**: https://basira-publishing.vercel.app/data-deletion

### Permissions
- **Actuelle**: `public_profile` (approuvée automatiquement en Development)
- **Futures** (nécessitent App Review):
  - `pages_show_list`
  - `pages_read_engagement`
  - `pages_manage_posts`
  - `instagram_basic`
  - `instagram_content_publish`

---

## Prochaines Étapes

### Si le Test Réussit ✅
1. **Réactiver la validation State**:
   - Décommenter le code dans `OAuthCallback.tsx:52-57`
   - Tester à nouveau le flux complet
   - Vérifier que la validation CSRF fonctionne

2. **Implémenter le Chiffrement des Tokens**:
   - Voir TODO dans `OAuthManager.ts:56`
   - Utiliser une bibliothèque de chiffrement (crypto-js, etc.)
   - Chiffrer `access_token` et `refresh_token` avant stockage

3. **Tester la Publication**:
   - Vérifier que le token permet d'appeler Graph API
   - Tester `FacebookPublisher.getUserPages()`
   - Tester `FacebookPublisher.publishPost()`

4. **Demander les Permissions Avancées**:
   - Préparer la soumission pour App Review
   - Fournir les justifications d'usage
   - Obtenir Business Verification

### Si le Test Échoue ❌

#### Debugging Steps
1. **Ouvrir DevTools Console**: Noter tous les messages d'erreur
2. **Vérifier Network Tab**:
   - Requête vers Facebook token endpoint
   - Réponse (statut, body)
3. **Vérifier Supabase Logs**: Dashboard Supabase → Logs → SQL
4. **Vérifier Vercel Logs**: Dashboard Vercel → Deployments → Logs

#### Points de Vérification
- [ ] Variables d'environnement dans Vercel
- [ ] Credentials hardcodés dans le build
- [ ] Redirect URI exact dans Facebook Developer
- [ ] Configuration Supabase RLS
- [ ] Schema de table `social_connections`

---

## Fichiers Clés

### OAuth Configuration
- `src/config/oauth.ts:130-144` - Facebook config avec credentials hardcodés
- `src/config/oauth.ts:260-322` - Génération URL d'autorisation

### OAuth Flow
- `src/services/oauth/OAuthManager.ts:14-35` - Initiation
- `src/services/oauth/OAuthManager.ts:149-197` - Échange code/tokens
- `src/services/oauth/OAuthManager.ts:203-266` - Récupération profil
- `src/services/oauth/OAuthManager.ts:40-96` - Stockage tokens

### UI Components
- `src/components/OAuthCallback.tsx:24-174` - Gestion callback
- `src/components/ConnectedAccountsPage.tsx` - Affichage comptes

### Deployment
- `vercel.json` - Configuration routing
- `.env` - Variables (non utilisées en production)

---

## Contact & Support

**En cas de problème persistant**, fournir:
1. Screenshots de l'erreur dans l'interface
2. Console logs complets (copier/coller le texte)
3. Network tab (requête et réponse pour token exchange)
4. Timestamp du test

**Ressources**:
- [Facebook OAuth Documentation](https://developers.facebook.com/docs/facebook-login/web)
- [Graph API Explorer](https://developers.facebook.com/tools/explorer/)
- [Supabase Documentation](https://supabase.com/docs)

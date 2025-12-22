# Guide de Sécurité - BasiraPublishing

**Version:** 2.0
**Dernière mise à jour:** Décembre 2025
**Criticité:** 🔴 CRITIQUE - Tous les développeurs DOIVENT lire ce document

---

## 🎯 Objectif

Ce document définit toutes les mesures de sécurité obligatoires pour protéger :
- Les comptes utilisateurs
- Les tokens OAuth
- Les clés API
- Les données personnelles
- L'intégrité de l'application

---

## 🚨 Règles de Sécurité CRITIQUES

### ❌ NE JAMAIS FAIRE

#### 1. Logger des Données Sensibles

```typescript
// ❌ DANGER - Token visible dans les logs
console.log('User token:', accessToken);
console.log('Login attempt:', { email, password }); // PASSWORD EXPOSÉ !

// ✅ SÉCURISÉ - Logger masque automatiquement
import { logger } from '@/utils/logger';
logger.info('User authenticated', { userId, accessToken }); // token masqué auto
```

**Mots-clés sensibles masqués automatiquement par le logger :**
- password
- token
- secret
- key
- api_key
- access_token
- refresh_token
- client_secret
- authorization
- bearer
- credential

#### 2. Stocker des Secrets en Clair

```typescript
// ❌ DANGER - Token accessible à tout script JS
localStorage.setItem('token', accessToken);

// ❌ DANGER - Token en clair dans la base de données
await supabase.from('users').insert({ token: accessToken });

// ✅ SÉCURISÉ - Chiffrement côté serveur avec pgcrypto
await supabase.rpc('save_encrypted_token', {
  user_id: userId,
  token: accessToken
});
```

#### 3. Accepter des Inputs sans Validation

```typescript
// ❌ DANGER - XSS possible
function displayUsername(username: string) {
  document.innerHTML = `<h1>${username}</h1>`; // <script>alert('XSS')</script>
}

// ✅ SÉCURISÉ - Validation + nettoyage
import { validateUsername } from '@/validators/inputValidator';

function displayUsername(username: string) {
  const validation = validateUsername(username);
  if (!validation.isValid) {
    throw new Error(validation.error);
  }
  // validation.sanitizedValue est nettoyé (pas de <script>, etc.)
  document.textContent = validation.sanitizedValue;
}
```

#### 4. Commiter des Secrets dans Git

```typescript
// ❌ DANGER - Secret dans le code (sera dans Git)
const INSTAGRAM_CLIENT_SECRET = 'abc123def456';

// ✅ SÉCURISÉ - Variable d'environnement
const INSTAGRAM_CLIENT_SECRET = import.meta.env.VITE_INSTAGRAM_CLIENT_SECRET;
if (!INSTAGRAM_CLIENT_SECRET) {
  throw new Error('VITE_INSTAGRAM_CLIENT_SECRET not configured');
}
```

**Vérifier que `.env` est dans `.gitignore` :**
```bash
# .gitignore
.env
.env.local
.env.production
```

---

## ✅ Mesures de Sécurité Obligatoires

### 1. Validation des Entrées Utilisateur

**Règle:** Tout input utilisateur est considéré comme dangereux jusqu'à validation.

```typescript
import {
  validateUsername,
  validateEmail,
  validatePostContent,
  validateUrl,
  validatePlatform
} from '@/validators/inputValidator';

// Toujours valider avant utilisation
const validation = validateUsername(userInput);
if (!validation.isValid) {
  return { success: false, error: validation.error };
}

// Utiliser la valeur nettoyée
const safeValue = validation.sanitizedValue;
```

**Validateurs disponibles :**
- `validateUsername()` - Noms d'utilisateur (3-30 chars, alphanumérique)
- `validateEmail()` - Adresses email
- `validatePostContent()` - Contenu de posts (limite par plateforme)
- `validateUrl()` - URLs (vérifie http/https)
- `validatePlatform()` - Noms de plateformes sociales

### 2. Gestion Sécurisée des Tokens OAuth

#### Stockage

```typescript
// ❌ MAUVAIS - Token en clair
await supabase.from('social_connections').insert({
  access_token: token,
  refresh_token: refreshToken
});

// ✅ BON - Token chiffré (à implémenter avec pgcrypto)
// TODO: Implémenter dans Supabase
await supabase.rpc('save_encrypted_connection', {
  platform: 'instagram',
  access_token: token,
  refresh_token: refreshToken
});
```

#### Chiffrement avec pgcrypto (Supabase)

**✅ IMPLÉMENTÉ - Chiffrement automatique des tokens OAuth** (23 décembre 2025)

**100% des tokens OAuth sont chiffrés** avec AES-256 via triggers PostgreSQL automatiques.

**Architecture:**
- **Algorithme:** AES-256 avec compression (pgcrypto)
- **Clé:** Stockée dans Supabase Vault (isolée du code, configurée le 5 nov 2025)
- **Trigger:** Chiffrement automatique à l'insertion/mise à jour (`auto_encrypt_tokens()`)
- **Déchiffrement:** Via vue SQL `social_connections_decrypted`
- **Status:** 8/8 connexions chiffrées ✅

**Migrations déployées:**
1. `001_setup_encryption.sql` - Configuration pgcrypto + fonctions (27 nov 2025)
2. `012a_enable_token_encryption.sql` - Triggers automatiques (27 nov 2025)
3. `033_encrypt_remaining_tokens.sql` - Migration des tokens existants (23 déc 2025)

**Configuration requise:**

1. **Générer une clé de chiffrement forte:**

```bash
# Sur Linux/Mac
openssl rand -base64 32

# Sur Windows PowerShell
$rng = New-Object System.Security.Cryptography.RNGCryptoServiceProvider
$bytes = New-Object byte[] 32
$rng.GetBytes($bytes)
[Convert]::ToBase64String($bytes)
```

2. **Configurer dans Supabase Vault:**

- Aller sur: Dashboard > Settings > Vault
- Créer un nouveau secret:
  - **Name:** `encryption_key`
  - **Secret:** Coller la clé générée
- ⚠️ **Sauvegarder la clé dans un gestionnaire de mots de passe!**

**Fonctions disponibles:**

```sql
-- Chiffrer un token
SELECT encrypt_token('mon_token_secret');
-- Retourne: wcBMA2Z8SXYK5KqxAQwA...

-- Déchiffrer un token
SELECT decrypt_token('wcBMA2Z8SXYK5KqxAQwA...');
-- Retourne: mon_token_secret
```

**Utilisation dans le code:**

```typescript
// ✅ INSERTION: Les tokens sont automatiquement chiffrés par le trigger
const { data, error } = await supabase
  .from('social_connections')
  .insert({
    platform: 'instagram',
    access_token: 'ya29.a0AfH6SMB...', // Chiffré automatiquement par trigger
    refresh_token: '1//0gFt...'         // Chiffré automatiquement par trigger
  });
// Le trigger auto_encrypt_tokens() chiffre les tokens avant insertion
// tokens_encrypted sera automatiquement mis à TRUE

// ✅ LECTURE: Utiliser la vue social_connections_decrypted
const { data: connection } = await supabase
  .from('social_connections_decrypted') // Vue avec déchiffrement automatique
  .select('id, platform, username, access_token, refresh_token, expires_at')
  .eq('id', connectionId)
  .single();
// Les tokens sont retournés déchiffrés et prêts à l'emploi

// ❌ INCORRECT - Retourne des tokens chiffrés (inutilisables)
const { data: connection } = await supabase
  .from('social_connections') // Table sans déchiffrement
  .select('access_token')
  .eq('id', connectionId);
// connection.access_token sera une chaîne base64 chiffrée
```

**Fichiers utilisant le déchiffrement automatique:**
- `src/services/TokenService.ts` - Fonctions `validateToken()` et `validateTokens()`
  - Utilise `social_connections_decrypted` pour lire les tokens déchiffrés
  - Permet la validation et le refresh des tokens OAuth

**Vérifier le statut de chiffrement:**

```sql
-- Compter les tokens chiffrés vs non-chiffrés
SELECT
  COUNT(*) AS total_connections,
  COUNT(CASE WHEN tokens_encrypted = TRUE THEN 1 END) AS encrypted_connections,
  COUNT(CASE WHEN tokens_encrypted = FALSE OR tokens_encrypted IS NULL THEN 1 END) AS unencrypted_connections,
  ROUND(100.0 * COUNT(CASE WHEN tokens_encrypted = TRUE THEN 1 END) / COUNT(*), 2) AS percentage_encrypted
FROM social_connections;

-- Résultat attendu (23 déc 2025):
-- total_connections: 8
-- encrypted_connections: 8
-- unencrypted_connections: 0
-- percentage_encrypted: 100.00
```

**Vérifier que les fonctions et la vue existent:**

```sql
-- Vérifier les fonctions de chiffrement
SELECT routine_name, routine_type
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name IN ('encrypt_token', 'decrypt_token', 'auto_encrypt_tokens')
ORDER BY routine_name;
-- Résultat attendu : 3 fonctions

-- Vérifier que la vue déchiffrée existe
SELECT table_name, table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name = 'social_connections_decrypted';
-- Résultat attendu : 1 vue (VIEW)

-- Vérifier que le trigger est actif
SELECT trigger_name, event_manipulation, event_object_table
FROM information_schema.triggers
WHERE trigger_name = 'trigger_auto_encrypt_tokens';
-- Résultat attendu : trigger sur INSERT et UPDATE
```

**Rotation de clé:**

⚠️ Ne pas changer la clé sans suivre la procédure de rotation complète (voir section Rotation de Clé ci-dessous).

```sql
-- ⚠️ PROCÉDURE COMPLÈTE REQUISE - NE PAS EXÉCUTER SEUL
-- 1. Déchiffrer avec ancienne clé
-- 2. Changer clé dans Vault
-- 3. Rechiffrer avec nouvelle clé
-- Voir docs/SECURITY.md section "Rotation de Clé"
```

### 3. Expiration et Refresh des Tokens

```typescript
/**
 * Vérifie si un token est expiré
 */
function isTokenExpired(expiresAt: Date | null): boolean {
  if (!expiresAt) return false;
  return new Date(expiresAt) < new Date();
}

/**
 * Rafraîchit un token expiré
 */
async function refreshTokenIfNeeded(
  account: SocialAccount
): Promise<SocialAccount> {
  if (!isTokenExpired(account.expires_at)) {
    return account; // Token encore valide
  }

  logger.info('Token expired, refreshing', { platform: account.platform });

  const newTokens = await oauthManager.refreshToken(
    account.platform,
    account.refresh_token!
  );

  if (!newTokens) {
    throw new Error('Failed to refresh token');
  }

  // Sauvegarder nouveau token
  await saveConnection(account.platform, account.username, newTokens);

  return { ...account, ...newTokens };
}
```

### 4. Protection CSRF

**OAuth State Parameter :**

```typescript
import { generateRandomState, saveOAuthState, validateOAuthState } from '@/config/oauth';

// Avant redirection OAuth
const state = generateRandomState();
saveOAuthState(platform, state); // Sauvegarde dans sessionStorage

const authUrl = `${config.authorizationUrl}?state=${state}&...`;
window.location.href = authUrl;

// Au callback
const urlParams = new URLSearchParams(window.location.search);
const receivedState = urlParams.get('state');

if (!validateOAuthState(platform, receivedState)) {
  throw new Error('Invalid state - possible CSRF attack');
}
```

### 5. HTTPS Obligatoire

**En production, toujours forcer HTTPS :**

```typescript
// vite.config.ts
export default defineConfig({
  server: {
    https: import.meta.env.PROD ? true : false
  }
});
```

**Headers de sécurité (à configurer sur Vercel) :**

```json
// vercel.json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Strict-Transport-Security",
          "value": "max-age=31536000; includeSubDomains"
        },
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        },
        {
          "key": "Referrer-Policy",
          "value": "strict-origin-when-cross-origin"
        }
      ]
    }
  ]
}
```

### 6. Rate Limiting

**À implémenter pour les endpoints sensibles :**

```typescript
// Exemple de rate limiter simple (côté client)
const rateLimiter = new Map<string, number>();

function checkRateLimit(key: string, maxAttempts: number = 5): boolean {
  const now = Date.now();
  const attempts = rateLimiter.get(key) || 0;

  if (attempts >= maxAttempts) {
    logger.warn('Rate limit exceeded', { key, attempts });
    return false;
  }

  rateLimiter.set(key, attempts + 1);

  // Reset après 1 minute
  setTimeout(() => rateLimiter.delete(key), 60000);

  return true;
}

// Usage
async function connectAccount(platform: SocialPlatform) {
  const rateLimitKey = `connect_${platform}`;

  if (!checkRateLimit(rateLimitKey, 3)) {
    return {
      success: false,
      error: 'Trop de tentatives. Réessayez dans 1 minute.'
    };
  }

  // ... connexion
}
```

### 7. Permissions et RBAC

**Row Level Security (RLS) sur Supabase :**

```sql
-- Activer RLS sur la table
ALTER TABLE social_connections ENABLE ROW LEVEL SECURITY;

-- Politique: Un utilisateur ne voit que ses connexions
CREATE POLICY "Users can only see their own connections"
ON social_connections
FOR SELECT
USING (auth.uid() = user_id);

-- Politique: Un utilisateur ne peut modifier que ses connexions
CREATE POLICY "Users can only modify their own connections"
ON social_connections
FOR ALL
USING (auth.uid() = user_id);
```

---

## 🔍 Audit de Sécurité

### Checklist de Sécurité

Avant chaque déploiement, vérifier :

- [ ] Aucun secret dans le code
- [ ] `.env` dans `.gitignore`
- [ ] Variables d'environnement configurées sur Vercel
- [ ] Tous les inputs sont validés
- [ ] Logger utilisé (pas `console.log`)
- [ ] Tokens chiffrés dans Supabase (pgcrypto)
- [ ] RLS activé sur toutes les tables sensibles
- [ ] HTTPS forcé en production
- [ ] Headers de sécurité configurés
- [ ] Rate limiting implémenté
- [ ] Tests de sécurité passés

### Outils de Scan

```bash
# Scanner les secrets dans le code
npm install -g gitleaks
gitleaks detect --source . --verbose

# Scanner les dépendances vulnérables
npm audit

# Fixer automatiquement
npm audit fix
```

---

## 🚨 Réponse aux Incidents

### En cas de fuite de secret :

1. **Révoquer immédiatement** le secret compromis
2. **Générer un nouveau** secret
3. **Mettre à jour** dans .env et Vercel
4. **Redéployer** l'application
5. **Documenter** l'incident dans CHANGELOG.md
6. **Notifier** les utilisateurs si nécessaire (RGPD)

### En cas de fuite de tokens utilisateur :

1. **Invalider** tous les tokens compromis
2. **Forcer reconnexion** des utilisateurs concernés
3. **Notifier** les utilisateurs (email)
4. **Documenter** l'incident
5. **Améliorer** les mesures de sécurité

---

## 📚 Ressources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Supabase Security Best Practices](https://supabase.com/docs/guides/auth/row-level-security)
- [OAuth 2.0 Security Best Current Practice](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-security-topics)
- [GDPR Compliance](https://gdpr.eu/)

---

## ✅ Résumé des Points Critiques

1. **Ne jamais logger de secrets** → Utiliser logger qui masque auto
2. **Ne jamais stocker en clair** → Chiffrer avec pgcrypto
3. **Toujours valider inputs** → Utiliser validators/
4. **Secrets dans .env uniquement** → Jamais dans Git
5. **HTTPS en production** → Toujours
6. **RLS sur toutes les tables** → Protection côté DB
7. **Rate limiting** → Prévenir brute-force
8. **Tokens avec expiration** → Auto-refresh
9. **Protection CSRF** → State parameter OAuth
10. **Audit régulier** → npm audit + gitleaks

---

**La sécurité n'est pas optionnelle. Ces règles doivent être suivies sans exception.**

---

## 🔐 Authentification à Deux Facteurs (2FA) - Décembre 2025

### Implémentation TOTP

BasiraPublishing supporte l'authentification à deux facteurs via TOTP (Time-based One-Time Password).

#### Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  SettingsPage   │────▶│   otpauth lib   │────▶│  QR Code Gen    │
│  (Activation)   │     │  (TOTP Secret)  │     │  (qrcode lib)   │
└─────────────────┘     └─────────────────┘     └─────────────────┘
         │                       │
         ▼                       ▼
┌─────────────────┐     ┌─────────────────┐
│  Supabase DB    │◀────│  Validation     │
│ user_2fa_settings│     │  (±5 window)   │
└─────────────────┘     └─────────────────┘
```

#### Composants

| Fichier | Rôle |
|---------|------|
| `SettingsPage.tsx` | Activation 2FA, génération QR Code |
| `TwoFactorVerification.tsx` | Modal de vérification à la connexion |
| `ProtectedRoute.tsx` | Vérification 2FA sur routes protégées |
| `user_2fa_settings` | Table Supabase avec secret chiffré |

#### Flux de Vérification

1. **À l'activation** :
   - Génération d'un secret TOTP unique (Base32)
   - Affichage QR Code pour Google/Microsoft Authenticator
   - Validation du premier code pour confirmer
   - Génération de 8 codes de secours

2. **À chaque connexion** :
   - Vérification si 2FA activé dans `user_2fa_settings`
   - Affichage du modal `TwoFactorVerification`
   - Validation du code avec fenêtre ±5 périodes (150 secondes)
   - Stockage de la session vérifiée dans `sessionStorage`

#### Sécurité

```typescript
// Validation avec fenêtre étendue pour synchronisation
const delta = totpInstance.validate({ token: userCode, window: 5 });

// Fallback: comparaison directe si validate() échoue
const directMatch = userCode === totpInstance.generate();
```

---

## 🔑 Système de Clés API - Décembre 2025

### Architecture des Clés API

Les clés API permettent l'accès à l'API REST publique de BasiraPublishing.

#### Génération Sécurisée

```typescript
// Format: bp_ + 32 caractères aléatoires
const apiKey = `bp_${crypto.randomUUID().replace(/-/g, '')}`;

// Seul le hash SHA-256 est stocké
const keyHash = await crypto.subtle.digest('SHA-256', encoder.encode(apiKey));
```

#### Stockage en Base

```sql
-- La clé complète n'est JAMAIS stockée
CREATE TABLE api_keys (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  name VARCHAR(255),
  key_prefix VARCHAR(16),  -- "bp_xxxxxxxx" (pour identification)
  key_hash VARCHAR(64),    -- SHA-256 hash de la clé complète
  scopes TEXT[],           -- ['read', 'write', 'delete']
  is_active BOOLEAN,
  last_used_at TIMESTAMP
);
```

#### Validation des Requêtes API

```typescript
// Edge Function: supabase/functions/api/index.ts
async function validateApiKey(supabase, apiKey) {
  const keyPrefix = apiKey.substring(0, 11);
  const keyHash = await hashSHA256(apiKey);

  const { data } = await supabase
    .from('api_keys')
    .select('*')
    .eq('key_prefix', keyPrefix)
    .eq('key_hash', keyHash)
    .eq('is_active', true)
    .single();

  return data ? { valid: true, userId: data.user_id, scopes: data.scopes } : { valid: false };
}
```

#### Scopes et Permissions

| Scope | Permissions |
|-------|-------------|
| `read` | GET sur tous les endpoints |
| `write` | POST, PUT sur projets et posts |
| `delete` | DELETE sur projets et posts |
| `*` | Toutes les permissions |

---

## 🌐 Sécurité de l'API REST

### Headers CORS

```typescript
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-api-key, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
};
```

### Authentification Requise

Toutes les requêtes (sauf `/api/docs`) nécessitent une clé API :

```bash
# Via header x-api-key
curl -H "x-api-key: bp_votre_cle" https://api.basirapublishing.com/api/projects

# Via Bearer token
curl -H "Authorization: Bearer bp_votre_cle" https://api.basirapublishing.com/api/projects
```

### Protection des Données Sensibles

Les tokens OAuth ne sont **jamais** exposés via l'API :

```typescript
// Dans getAccount()
const { access_token, refresh_token, ...safeData } = data;
return jsonResponse({ account: safeData });
```

### Rate Limiting (Recommandé)

À implémenter pour protéger l'API :

```typescript
// Limite par clé API
const RATE_LIMIT = 100; // requêtes par minute
const rateLimiter = new Map<string, { count: number, resetAt: number }>();
```

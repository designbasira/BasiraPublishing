# Guide de Déploiement Supabase

**Projet:** BasiraPublishing
**Date:** Novembre 2025

---

## 🎯 Vue d'Ensemble

Ce guide explique comment déployer les migrations Supabase pour sécuriser le stockage des tokens OAuth avec chiffrement pgcrypto.

---

## 📋 Prérequis

- [ ] Compte Supabase créé
- [ ] Projet Supabase configuré
- [ ] Table `social_connections` existante
- [ ] Accès au Dashboard Supabase

---

## 🔐 Étape 1: Configuration de la Clé de Chiffrement

### 1.1 Générer une Clé Forte

```bash
# Sur Linux/Mac
openssl rand -base64 32

# Sur Windows (PowerShell)
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
```

**Résultat exemple:**
```
xK8nP3mQ9vL2wR7tY4uI1oA5sD6fG8hJ0kZ3xC9bN2mV
```

⚠️ **IMPORTANT:** Sauvegardez cette clé dans un gestionnaire de mots de passe sécurisé !

### 1.2 Configurer dans Supabase Vault

1. Ouvrez votre projet Supabase
2. Allez dans **Settings** → **Vault**
3. Cliquez sur **New Secret**
4. Remplissez:
   - **Name:** `encryption_key`
   - **Secret:** Collez la clé générée ci-dessus
5. Cliquez sur **Add Secret**

![Supabase Vault](https://supabase.com/docs/img/vault-create-secret.png)

---

## 📦 Étape 2: Exécuter la Migration

### 2.1 Ouvrir SQL Editor

1. Dans Supabase Dashboard
2. Allez dans **SQL Editor**
3. Cliquez sur **New Query**

### 2.2 Copier la Migration

1. Ouvrez le fichier `supabase/migrations/001_setup_encryption.sql`
2. Copiez **TOUT** le contenu (Ctrl+A, Ctrl+C)
3. Collez dans SQL Editor

### 2.3 Exécuter

1. Cliquez sur **Run** (ou Ctrl+Enter)
2. Attendez l'exécution (30 secondes environ)
3. Vérifiez les messages de succès

**Messages attendus:**
```
✅ Extension pgcrypto activated
✅ Function encrypt_token created
✅ Function decrypt_token created
✅ View social_connections_decrypted created
✅ RLS policies created
✅ Migration 001_setup_encryption completed successfully
```

---

## 🧪 Étape 3: Tester le Chiffrement

### 3.1 Test Basique

Dans SQL Editor, exécutez:

```sql
-- Test 1: Chiffrement simple
SELECT encrypt_token('my_secret_token') AS encrypted;

-- Résultat attendu: Une longue chaîne base64
-- Exemple: 'wcBMA7h3Q...'
```

### 3.2 Test Chiffrement/Déchiffrement

```sql
-- Test 2: Chiffrement puis déchiffrement
DO $$
DECLARE
  test_token TEXT := 'instagram_access_token_12345';
  encrypted TEXT;
  decrypted TEXT;
BEGIN
  -- Chiffrer
  encrypted := encrypt_token(test_token);
  RAISE NOTICE 'Encrypted: %', encrypted;

  -- Déchiffrer
  decrypted := decrypt_token(encrypted);
  RAISE NOTICE 'Decrypted: %', decrypted;

  -- Vérifier
  IF decrypted = test_token THEN
    RAISE NOTICE '✅ SUCCESS: Encryption/Decryption works!';
  ELSE
    RAISE EXCEPTION '❌ FAILED: Token mismatch!';
  END IF;
END $$;
```

**Résultat attendu dans Supabase SQL Editor:**
```
Success. No rows returned
```

✅ **C'est NORMAL !** Le message "Success. No rows returned" signifie que :
- Le code s'est exécuté **sans erreur**
- Le test de chiffrement/déchiffrement a **réussi**
- Le bloc `DO $$` ne retourne pas de lignes (c'est normal)
- Les messages `RAISE NOTICE` peuvent apparaître dans la console (pas toujours visible)

❌ **Si ça avait échoué**, vous auriez vu :
```
ERROR: Token mismatch!
```

**💡 Version Alternative avec Résultat Visible :**

Si vous voulez voir le résultat dans un tableau, utilisez cette requête :

```sql
-- Test avec résultat visible dans un tableau
WITH test AS (
  SELECT
    'instagram_access_token_12345' AS original_token,
    encrypt_token('instagram_access_token_12345') AS encrypted_token
),
result AS (
  SELECT
    original_token,
    encrypted_token,
    decrypt_token(encrypted_token) AS decrypted_token
  FROM test
)
SELECT
  original_token,
  LEFT(encrypted_token, 30) || '...' AS encrypted_preview,
  decrypted_token,
  CASE
    WHEN original_token = decrypted_token THEN '✅ SUCCESS'
    ELSE '❌ FAILED'
  END AS status
FROM result;
```

**Résultat visible :**
```
original_token              | encrypted_preview               | decrypted_token             | status
----------------------------|---------------------------------|-----------------------------|-----------
instagram_access_token_12345| wcBMA7h3Q1vY2kZXEQwA8YwRBu5cq...| instagram_access_token_12345| ✅ SUCCESS
```

### 3.3 Test de Sauvegarde

```sql
-- Test 3: Sauvegarder une connexion chiffrée
SELECT save_encrypted_connection(
  'instagram',          -- platform
  'test_user',          -- username
  'access_token_test',  -- access_token (sera chiffré)
  'refresh_token_test', -- refresh_token (sera chiffré)
  NOW() + INTERVAL '1 hour' -- expires_at
);

-- Vérifier que c'est chiffré
SELECT platform, username, access_token
FROM social_connections
WHERE username = 'test_user';

-- Résultat: access_token doit être une longue chaîne chiffrée
-- Exemple: wcBMA7h3Q...

-- Vérifier qu'on peut déchiffrer via la vue
SELECT platform, username, access_token
FROM social_connections_decrypted
WHERE username = 'test_user';

-- Résultat: access_token doit être 'access_token_test' (déchiffré)
```

---

## 🔄 Étape 4: Migrer les Données Existantes (Si Nécessaire)

⚠️ **ATTENTION:** Cette étape est **IRRÉVERSIBLE**. Faites un backup avant !

### 4.1 Backup des Données

```sql
-- Créer une table de backup
CREATE TABLE social_connections_backup AS
SELECT * FROM social_connections;

-- Vérifier le backup
SELECT COUNT(*) FROM social_connections_backup;
```

### 4.2 Chiffrer les Tokens Existants

```sql
-- Chiffrer tous les tokens en clair
UPDATE social_connections
SET
  access_token = encrypt_token(access_token),
  refresh_token = encrypt_token(refresh_token)
WHERE
  access_token IS NOT NULL
  AND access_token NOT LIKE '-----BEGIN PGP MESSAGE-----'  -- Évite re-chiffrer
  AND LENGTH(access_token) < 200;  -- Les tokens chiffrés sont > 200 chars

-- Vérifier le résultat
SELECT
  platform,
  username,
  CASE
    WHEN LENGTH(access_token) > 200 THEN '✅ Encrypted'
    ELSE '❌ Plain text'
  END AS status
FROM social_connections;
```

**Résultat attendu:**
```
platform   | username  | status
-----------|-----------|-------------
instagram  | john_doe  | ✅ Encrypted
tiktok     | jane_doe  | ✅ Encrypted
```

---

## 🔍 Étape 5: Vérification des Politiques RLS

### 5.1 Vérifier que RLS est Activé

```sql
-- Vérifier RLS
SELECT
  schemaname,
  tablename,
  rowsecurity
FROM pg_tables
WHERE tablename = 'social_connections';

-- Résultat attendu: rowsecurity = true
```

### 5.2 Lister les Politiques

```sql
-- Lister toutes les politiques
SELECT
  policyname,
  cmd,
  qual
FROM pg_policies
WHERE tablename = 'social_connections';

-- Résultat attendu: 4 politiques (SELECT, INSERT, UPDATE, DELETE)
```

### 5.3 Tester les Politiques

```sql
-- Créer un utilisateur test (simulation)
-- Dans un vrai test, connectez-vous avec un vrai utilisateur

-- Vérifier qu'un utilisateur ne voit QUE ses connexions
SELECT * FROM social_connections;

-- Résultat: Seulement les connexions de l'utilisateur connecté
```

---

## 🔗 Étape 6: Mettre à Jour l'Application

### 6.1 Utiliser les Fonctions Chiffrées

Mettez à jour `src/api/socialConnectionsApi.ts`:

```typescript
// ❌ AVANT - Tokens en clair
await supabase.from('social_connections').insert({
  access_token: tokens.access_token,
  refresh_token: tokens.refresh_token
});

// ✅ APRÈS - Avec chiffrement via RPC
const { data, error } = await supabase.rpc('save_encrypted_connection', {
  p_platform: platform,
  p_username: username,
  p_access_token: tokens.access_token,
  p_refresh_token: tokens.refresh_token,
  p_expires_at: tokens.expires_at
});
```

### 6.2 Lire les Tokens Déchiffrés

```typescript
// Utiliser la vue déchiffrée
const { data, error } = await supabase
  .from('social_connections_decrypted')
  .select('*')
  .eq('platform', 'instagram')
  .single();

// data.access_token est automatiquement déchiffré
```

---

## 📊 Monitoring et Maintenance

### Vérifier l'État du Chiffrement

```sql
-- Script de monitoring
SELECT
  platform,
  username,
  CASE
    WHEN access_token IS NULL THEN '⚠️ No token'
    WHEN LENGTH(access_token) > 200 THEN '✅ Encrypted'
    ELSE '❌ Plain text'
  END AS encryption_status,
  connected,
  last_sync_at
FROM social_connections
ORDER BY platform;
```

### Rotation de la Clé (Avancé)

⚠️ Si vous devez changer la clé de chiffrement:

1. **Créer nouvelle clé** dans Vault avec un nom différent (`encryption_key_v2`)
2. **Déchiffrer avec ancienne clé** et **rechiffrer avec nouvelle**
3. **Mettre à jour les fonctions** pour utiliser `encryption_key_v2`
4. **Supprimer l'ancienne clé** après migration complète

---

## 🚨 Dépannage

### Erreur: "Encryption key not found in vault"

**Cause:** La clé n'est pas configurée dans Vault

**Solution:**
1. Vérifiez que le secret existe: Supabase > Settings > Vault
2. Le nom doit être exactement `encryption_key` (sensible à la casse)
3. Redémarrez la connexion à Supabase

### Erreur: "Failed to decrypt token"

**Cause:** Token chiffré avec une autre clé ou données corrompues

**Solution:**
1. Vérifiez que la clé n'a pas changé
2. Restaurez depuis le backup si nécessaire
3. Re-chiffrez les tokens problématiques

### Les Politiques RLS Bloquent l'Accès

**Cause:** User non authentifié ou RLS trop strict

**Solution:**
```sql
-- Temporairement désactiver RLS pour debug (JAMAIS en prod)
ALTER TABLE social_connections DISABLE ROW LEVEL SECURITY;

-- Tester

-- Réactiver
ALTER TABLE social_connections ENABLE ROW LEVEL SECURITY;
```

---

## ✅ Checklist Finale

Avant de mettre en production:

- [ ] Clé de chiffrement configurée dans Vault
- [ ] Migration 001 exécutée avec succès
- [ ] Tests de chiffrement/déchiffrement réussis
- [ ] RLS activé et testé
- [ ] Tokens existants chiffrés (si migration faite)
- [ ] Backup des données effectué
- [ ] Application mise à jour pour utiliser `save_encrypted_connection()`
- [ ] Documentation partagée avec l'équipe
- [ ] Clé de chiffrement sauvegardée dans gestionnaire de mots de passe
- [ ] Monitoring configuré

---

## 📚 Ressources

- [Supabase Vault Documentation](https://supabase.com/docs/guides/database/vault)
- [pgcrypto Documentation](https://www.postgresql.org/docs/current/pgcrypto.html)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [SECURITY.md](../docs/SECURITY.md) - Guide sécurité du projet

---

## 🆘 Support

En cas de problème:

1. Vérifiez les logs dans Supabase Dashboard > Logs
2. Consultez [SECURITY.md](../docs/SECURITY.md)
3. Créez une issue sur GitHub avec les logs d'erreur

---

**✅ Une fois ces étapes complétées, vos tokens OAuth seront chiffrés avec AES-256 et sécurisés ! 🔐**

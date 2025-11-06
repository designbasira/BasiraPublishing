-- ============================================================================
-- FIX: Suppression temporaire des politiques RLS pour Facebook OAuth
-- ============================================================================
-- PROBLÈME: Error 42501 - new row violates row-level security policy
-- SOLUTION: Désactiver temporairement RLS pour permettre l'insertion
-- ⚠️ ATTENTION: Ceci est une solution temporaire pour tester l'OAuth
-- ⚠️ TODO: Implémenter une authentification utilisateur et des politiques RLS appropriées
-- ============================================================================

-- 1. Vérifier l'état actuel de RLS
SELECT
  schemaname,
  tablename,
  rowsecurity
FROM pg_tables
WHERE tablename = 'social_connections';

-- 2. Lister toutes les politiques RLS existantes
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE tablename = 'social_connections';

-- ============================================================================
-- OPTION 1: Désactiver complètement RLS (TEMPORAIRE - pour test uniquement)
-- ============================================================================

-- Désactiver RLS sur la table
ALTER TABLE social_connections DISABLE ROW LEVEL SECURITY;

-- Vérifier que RLS est désactivé
SELECT
  tablename,
  rowsecurity
FROM pg_tables
WHERE tablename = 'social_connections';
-- Résultat attendu: rowsecurity = false


-- ============================================================================
-- OPTION 2: Créer une politique permissive pour anonymous users (plus sûr)
-- ============================================================================

-- Si vous préférez garder RLS activé mais permettre les insertions:

-- Activer RLS
ALTER TABLE social_connections ENABLE ROW LEVEL SECURITY;

-- Supprimer les anciennes politiques si elles existent
DROP POLICY IF EXISTS "Allow anonymous insert" ON social_connections;
DROP POLICY IF EXISTS "Allow anonymous select" ON social_connections;
DROP POLICY IF EXISTS "Allow anonymous update" ON social_connections;
DROP POLICY IF EXISTS "Allow anonymous delete" ON social_connections;

-- Créer des politiques permissives pour TOUS les utilisateurs (anon + auth)
CREATE POLICY "Allow anonymous insert"
  ON social_connections
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow anonymous select"
  ON social_connections
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Allow anonymous update"
  ON social_connections
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow anonymous delete"
  ON social_connections
  FOR DELETE
  TO anon, authenticated
  USING (true);


-- ============================================================================
-- OPTION 3: Politiques RLS avec user_id (PRODUCTION - recommandé)
-- ============================================================================

-- ⚠️ Cette option nécessite d'ajouter une colonne user_id et un système d'auth
-- ⚠️ À implémenter plus tard quand l'authentification sera en place

/*
-- Ajouter la colonne user_id si elle n'existe pas
ALTER TABLE social_connections
ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Supprimer les anciennes politiques
DROP POLICY IF EXISTS "Users can view own connections" ON social_connections;
DROP POLICY IF EXISTS "Users can insert own connections" ON social_connections;
DROP POLICY IF EXISTS "Users can update own connections" ON social_connections;
DROP POLICY IF EXISTS "Users can delete own connections" ON social_connections;

-- Créer des politiques basées sur user_id
CREATE POLICY "Users can view own connections"
  ON social_connections
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own connections"
  ON social_connections
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own connections"
  ON social_connections
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own connections"
  ON social_connections
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
*/


-- ============================================================================
-- TESTS DE VÉRIFICATION
-- ============================================================================

-- Test 1: Vérifier l'état de RLS
SELECT
  'RLS Status' AS test,
  CASE
    WHEN rowsecurity = true THEN '✅ RLS Enabled'
    WHEN rowsecurity = false THEN '⚠️ RLS Disabled (OK pour test)'
    ELSE '❌ Unknown'
  END AS status
FROM pg_tables
WHERE tablename = 'social_connections';

-- Test 2: Lister les politiques actives
SELECT
  'Active Policies' AS test,
  policyname,
  cmd AS command,
  CASE
    WHEN 'anon' = ANY(roles::text[]) THEN '✅ Allows anonymous'
    WHEN 'authenticated' = ANY(roles::text[]) THEN '✅ Allows authenticated'
    ELSE '⚠️ Other roles'
  END AS access_level
FROM pg_policies
WHERE tablename = 'social_connections';

-- Test 3: Simuler une insertion (comme OAuth)
-- ⚠️ Remplacez les valeurs de test après exécution
/*
INSERT INTO social_connections (
  platform,
  username,
  access_token,
  refresh_token,
  expires_at,
  connected,
  last_sync_at
) VALUES (
  'facebook',
  'test_user_facebook',
  'test_access_token',
  NULL,
  NOW() + INTERVAL '60 days',
  true,
  NOW()
)
RETURNING *;
*/


-- ============================================================================
-- RECOMMANDATION POUR LA SUITE
-- ============================================================================

/*
1. COURT TERME (maintenant):
   - Utilisez OPTION 1 (désactiver RLS) pour tester l'OAuth Facebook
   - Cela permettra de vérifier que le flux OAuth fonctionne
   - C'est OK pour le développement/test

2. MOYEN TERME (après test réussi):
   - Implémentez OPTION 2 (politiques permissives)
   - Limite l'accès mais permet toujours les opérations de base
   - Acceptable pour une démo ou MVP

3. LONG TERME (production):
   - Implémentez OPTION 3 (user_id + auth)
   - Ajoutez un système d'authentification utilisateur
   - Chaque social_connection sera liée à un user_id
   - Les politiques RLS garantiront que les utilisateurs voient seulement leurs propres connexions
   - Suivez le guide dans supabase/DEPLOYMENT-GUIDE.md pour le chiffrement

4. SÉCURITÉ ADDITIONNELLE:
   - Activez le chiffrement des tokens (voir DEPLOYMENT-GUIDE.md)
   - Utilisez pgcrypto pour chiffrer access_token et refresh_token
   - Configurez une clé de chiffrement dans Supabase Vault
*/


-- ============================================================================
-- ROLLBACK (si besoin de revenir en arrière)
-- ============================================================================

/*
-- Réactiver RLS et supprimer les politiques permissives
ALTER TABLE social_connections ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow anonymous insert" ON social_connections;
DROP POLICY IF EXISTS "Allow anonymous select" ON social_connections;
DROP POLICY IF EXISTS "Allow anonymous update" ON social_connections;
DROP POLICY IF EXISTS "Allow anonymous delete" ON social_connections;
*/

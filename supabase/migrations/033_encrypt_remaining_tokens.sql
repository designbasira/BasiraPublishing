-- ========================================
-- Migration 033: Chiffrer les tokens restants non chiffrés
-- ========================================
--
-- Cette migration chiffre tous les tokens qui n'ont pas été chiffrés
-- par la migration 012a (tokens_encrypted = FALSE ou NULL)
--
-- Prérequis:
-- - Migration 001_setup_encryption.sql exécutée
-- - Migration 012_enable_token_encryption.sql exécutée
-- - Clé 'encryption_key' configurée dans Supabase Vault
--
-- ========================================

-- Vérifier que la clé de chiffrement existe
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM vault.decrypted_secrets WHERE name = 'encryption_key'
  ) THEN
    RAISE EXCEPTION 'La clé encryption_key n''existe pas dans le Vault.';
  END IF;

  RAISE NOTICE '✅ Clé de chiffrement trouvée dans Vault';
END $$;

-- Vérifier que les fonctions d'encryption existent
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc WHERE proname = 'encrypt_token'
  ) THEN
    RAISE EXCEPTION 'La fonction encrypt_token() n''existe pas. Exécutez d''abord la migration 001.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_proc WHERE proname = 'decrypt_token'
  ) THEN
    RAISE EXCEPTION 'La fonction decrypt_token() n''existe pas. Exécutez d''abord la migration 001.';
  END IF;

  RAISE NOTICE '✅ Fonctions encrypt_token() et decrypt_token() trouvées';
END $$;

-- ============================================================================
-- 1. IDENTIFIER LES TOKENS NON CHIFFRÉS
-- ============================================================================

DO $$
DECLARE
  unencrypted_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO unencrypted_count
  FROM social_connections
  WHERE (tokens_encrypted = FALSE OR tokens_encrypted IS NULL)
    AND (access_token IS NOT NULL OR refresh_token IS NOT NULL);

  RAISE NOTICE '📊 Connexions à chiffrer : %', unencrypted_count;
END $$;

-- ============================================================================
-- 2. CHIFFRER LES ACCESS_TOKEN NON CHIFFRÉS
-- ============================================================================

-- Chiffrer les access_token qui ne sont pas déjà chiffrés
UPDATE social_connections
SET
  access_token = encrypt_token(access_token),
  tokens_encrypted = TRUE,
  updated_at = NOW()
WHERE access_token IS NOT NULL
  AND (tokens_encrypted = FALSE OR tokens_encrypted IS NULL)
  -- Vérifier que le token n'est pas déjà chiffré (les tokens chiffrés commencent souvent par des caractères spécifiques)
  AND NOT (access_token LIKE 'w%' OR access_token LIKE 'wy%');

-- ============================================================================
-- 3. CHIFFRER LES REFRESH_TOKEN NON CHIFFRÉS
-- ============================================================================

-- Chiffrer les refresh_token qui ne sont pas déjà chiffrés
UPDATE social_connections
SET
  refresh_token = encrypt_token(refresh_token),
  tokens_encrypted = TRUE,
  updated_at = NOW()
WHERE refresh_token IS NOT NULL
  AND (tokens_encrypted = FALSE OR tokens_encrypted IS NULL)
  AND NOT (refresh_token LIKE 'w%' OR refresh_token LIKE 'wy%');

-- ============================================================================
-- 4. VÉRIFICATION FINALE
-- ============================================================================

-- Afficher les statistiques après chiffrement
DO $$
DECLARE
  total_connections INTEGER;
  encrypted_connections INTEGER;
  unencrypted_connections INTEGER;
BEGIN
  SELECT
    COUNT(*),
    COUNT(CASE WHEN tokens_encrypted = TRUE THEN 1 END),
    COUNT(CASE WHEN tokens_encrypted = FALSE OR tokens_encrypted IS NULL THEN 1 END)
  INTO
    total_connections,
    encrypted_connections,
    unencrypted_connections
  FROM social_connections;

  RAISE NOTICE '📊 Statistiques après migration 033:';
  RAISE NOTICE '   - Total connexions : %', total_connections;
  RAISE NOTICE '   - Connexions chiffrées : %', encrypted_connections;
  RAISE NOTICE '   - Connexions non chiffrées : %', unencrypted_connections;

  IF unencrypted_connections > 0 THEN
    RAISE WARNING '⚠️ Il reste % connexions non chiffrées', unencrypted_connections;
  ELSE
    RAISE NOTICE '✅ Tous les tokens sont maintenant chiffrés';
  END IF;
END $$;

-- Vérifier qu'aucun token en clair ne subsiste
SELECT
  COUNT(*) AS total_connections,
  COUNT(CASE WHEN tokens_encrypted = TRUE THEN 1 END) AS encrypted,
  COUNT(CASE WHEN tokens_encrypted = FALSE OR tokens_encrypted IS NULL THEN 1 END) AS unencrypted
FROM social_connections;

-- Message de confirmation
SELECT '✅ Migration 033 terminée : Chiffrement des tokens restants' AS status;

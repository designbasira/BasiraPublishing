-- ========================================
-- Migration 012: Activation du Chiffrement des Tokens OAuth
-- ========================================
-- SEC-003: Migrer les tokens OAuth vers un stockage sécurisé
--
-- PRÉREQUIS:
-- 1. La migration 001_setup_encryption.sql doit être exécutée
-- 2. La clé 'encryption_key' doit être configurée dans Supabase Vault
--    Dashboard > Settings > Vault > Create new secret
--    Nom: encryption_key
--    Valeur: Générer avec `openssl rand -base64 32`

-- ============================================================================
-- 1. VÉRIFICATION DE LA CLÉ DE CHIFFREMENT
-- ============================================================================

DO $$
DECLARE
  key_exists BOOLEAN := FALSE;
BEGIN
  -- Vérifier si la clé existe dans le Vault
  SELECT EXISTS(
    SELECT 1 FROM vault.decrypted_secrets WHERE name = 'encryption_key'
  ) INTO key_exists;

  IF NOT key_exists THEN
    RAISE WARNING '⚠️ ATTENTION: encryption_key non trouvée dans Vault!';
    RAISE WARNING 'Allez dans Supabase Dashboard > Settings > Vault et créez le secret.';
    RAISE WARNING 'Les tokens ne seront pas chiffrés tant que la clé n''est pas configurée.';
  ELSE
    RAISE NOTICE '✅ Clé de chiffrement trouvée dans Vault';
  END IF;
END $$;

-- ============================================================================
-- 2. AJOUTER UNE COLONNE POUR TRACKER LE STATUT DE CHIFFREMENT
-- ============================================================================

ALTER TABLE social_connections
ADD COLUMN IF NOT EXISTS tokens_encrypted BOOLEAN DEFAULT FALSE;

COMMENT ON COLUMN social_connections.tokens_encrypted IS 'Indique si les tokens sont chiffrés';

-- ============================================================================
-- 3. FONCTION POUR MIGRER LES TOKENS VERS LE FORMAT CHIFFRÉ
-- ============================================================================

CREATE OR REPLACE FUNCTION migrate_tokens_to_encrypted()
RETURNS TABLE (
  migrated_count INTEGER,
  skipped_count INTEGER,
  error_count INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  rec RECORD;
  v_migrated INTEGER := 0;
  v_skipped INTEGER := 0;
  v_errors INTEGER := 0;
  v_encryption_key TEXT;
BEGIN
  -- Vérifier que la clé existe
  SELECT decrypted_secret INTO v_encryption_key
  FROM vault.decrypted_secrets
  WHERE name = 'encryption_key'
  LIMIT 1;

  IF v_encryption_key IS NULL THEN
    RAISE EXCEPTION 'encryption_key non configurée dans Vault';
  END IF;

  -- Parcourir toutes les connexions non chiffrées
  FOR rec IN
    SELECT id, access_token, refresh_token
    FROM social_connections
    WHERE tokens_encrypted = FALSE
    AND (access_token IS NOT NULL OR refresh_token IS NOT NULL)
  LOOP
    BEGIN
      -- Chiffrer les tokens
      UPDATE social_connections
      SET
        access_token = CASE
          WHEN access_token IS NOT NULL AND access_token != ''
          THEN encrypt_token(access_token)
          ELSE access_token
        END,
        refresh_token = CASE
          WHEN refresh_token IS NOT NULL AND refresh_token != ''
          THEN encrypt_token(refresh_token)
          ELSE refresh_token
        END,
        tokens_encrypted = TRUE,
        updated_at = NOW()
      WHERE id = rec.id;

      v_migrated := v_migrated + 1;
    EXCEPTION WHEN OTHERS THEN
      v_errors := v_errors + 1;
      RAISE WARNING 'Erreur migration connexion %: %', rec.id, SQLERRM;
    END;
  END LOOP;

  -- Compter les connexions déjà chiffrées
  SELECT COUNT(*) INTO v_skipped
  FROM social_connections
  WHERE tokens_encrypted = TRUE;

  RETURN QUERY SELECT v_migrated, v_skipped, v_errors;
END;
$$;

COMMENT ON FUNCTION migrate_tokens_to_encrypted IS 'Migre les tokens en clair vers le format chiffré';

-- ============================================================================
-- 4. TRIGGER POUR CHIFFRER AUTOMATIQUEMENT LES NOUVEAUX TOKENS
-- ============================================================================

CREATE OR REPLACE FUNCTION auto_encrypt_tokens()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_encryption_key TEXT;
BEGIN
  -- Vérifier si la clé de chiffrement existe
  SELECT decrypted_secret INTO v_encryption_key
  FROM vault.decrypted_secrets
  WHERE name = 'encryption_key'
  LIMIT 1;

  -- Si pas de clé, ne pas chiffrer (mais logger)
  IF v_encryption_key IS NULL THEN
    RAISE WARNING 'Tokens non chiffrés: encryption_key manquante';
    RETURN NEW;
  END IF;

  -- Ne pas re-chiffrer si déjà chiffré
  IF NEW.tokens_encrypted = TRUE THEN
    RETURN NEW;
  END IF;

  -- Chiffrer access_token si présent et non vide
  IF NEW.access_token IS NOT NULL AND NEW.access_token != '' THEN
    -- Vérifier si déjà chiffré (commence par le header PGP)
    IF NOT (NEW.access_token LIKE 'w%' OR NEW.access_token LIKE 'wy%') THEN
      NEW.access_token := encrypt_token(NEW.access_token);
    END IF;
  END IF;

  -- Chiffrer refresh_token si présent et non vide
  IF NEW.refresh_token IS NOT NULL AND NEW.refresh_token != '' THEN
    IF NOT (NEW.refresh_token LIKE 'w%' OR NEW.refresh_token LIKE 'wy%') THEN
      NEW.refresh_token := encrypt_token(NEW.refresh_token);
    END IF;
  END IF;

  NEW.tokens_encrypted := TRUE;
  RETURN NEW;
END;
$$;

-- Supprimer l'ancien trigger si existe
DROP TRIGGER IF EXISTS trigger_auto_encrypt_tokens ON social_connections;

-- Créer le trigger sur INSERT et UPDATE
CREATE TRIGGER trigger_auto_encrypt_tokens
  BEFORE INSERT OR UPDATE OF access_token, refresh_token
  ON social_connections
  FOR EACH ROW
  EXECUTE FUNCTION auto_encrypt_tokens();

COMMENT ON TRIGGER trigger_auto_encrypt_tokens ON social_connections IS 'Chiffre automatiquement les tokens OAuth';

-- ============================================================================
-- 5. FONCTION POUR RÉCUPÉRER UN TOKEN DÉCHIFFRÉ
-- ============================================================================

CREATE OR REPLACE FUNCTION get_decrypted_token(
  p_connection_id UUID,
  p_token_type TEXT DEFAULT 'access'
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_token TEXT;
  v_encrypted BOOLEAN;
BEGIN
  -- Vérifier que l'utilisateur a accès à cette connexion
  IF p_token_type = 'access' THEN
    SELECT access_token, tokens_encrypted INTO v_token, v_encrypted
    FROM social_connections
    WHERE id = p_connection_id
    AND user_id = auth.uid();
  ELSIF p_token_type = 'refresh' THEN
    SELECT refresh_token, tokens_encrypted INTO v_token, v_encrypted
    FROM social_connections
    WHERE id = p_connection_id
    AND user_id = auth.uid();
  ELSE
    RAISE EXCEPTION 'Type de token invalide: %', p_token_type;
  END IF;

  IF v_token IS NULL THEN
    RETURN NULL;
  END IF;

  -- Déchiffrer si nécessaire
  IF v_encrypted THEN
    RETURN decrypt_token(v_token);
  ELSE
    RETURN v_token;
  END IF;
END;
$$;

COMMENT ON FUNCTION get_decrypted_token IS 'Récupère un token déchiffré de manière sécurisée';

-- ============================================================================
-- 6. FONCTION POUR METTRE À JOUR UN TOKEN (avec chiffrement automatique)
-- ============================================================================

CREATE OR REPLACE FUNCTION update_connection_tokens(
  p_connection_id UUID,
  p_access_token TEXT DEFAULT NULL,
  p_refresh_token TEXT DEFAULT NULL,
  p_expires_at TIMESTAMPTZ DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_encryption_key TEXT;
BEGIN
  -- Vérifier que l'utilisateur possède cette connexion
  IF NOT EXISTS (
    SELECT 1 FROM social_connections
    WHERE id = p_connection_id AND user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Connexion non trouvée ou accès refusé';
  END IF;

  -- Récupérer la clé de chiffrement
  SELECT decrypted_secret INTO v_encryption_key
  FROM vault.decrypted_secrets
  WHERE name = 'encryption_key'
  LIMIT 1;

  -- Mettre à jour avec chiffrement
  UPDATE social_connections
  SET
    access_token = CASE
      WHEN p_access_token IS NOT NULL THEN
        CASE WHEN v_encryption_key IS NOT NULL
          THEN encrypt_token(p_access_token)
          ELSE p_access_token
        END
      ELSE access_token
    END,
    refresh_token = CASE
      WHEN p_refresh_token IS NOT NULL THEN
        CASE WHEN v_encryption_key IS NOT NULL
          THEN encrypt_token(p_refresh_token)
          ELSE p_refresh_token
        END
      ELSE refresh_token
    END,
    expires_at = COALESCE(p_expires_at, expires_at),
    tokens_encrypted = (v_encryption_key IS NOT NULL),
    updated_at = NOW()
  WHERE id = p_connection_id;

  RETURN TRUE;
END;
$$;

COMMENT ON FUNCTION update_connection_tokens IS 'Met à jour les tokens avec chiffrement automatique';

-- ============================================================================
-- 7. INDEX POUR LES PERFORMANCES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_social_connections_encrypted
ON social_connections(tokens_encrypted)
WHERE tokens_encrypted = FALSE;

-- ============================================================================
-- 8. EXÉCUTER LA MIGRATION DES TOKENS EXISTANTS
-- ============================================================================

-- Note: Cette commande migre tous les tokens non chiffrés
-- Elle doit être exécutée manuellement si des tokens existent déjà

DO $$
DECLARE
  result RECORD;
BEGIN
  -- Vérifier si la clé existe avant de migrer
  IF EXISTS (SELECT 1 FROM vault.decrypted_secrets WHERE name = 'encryption_key') THEN
    SELECT * INTO result FROM migrate_tokens_to_encrypted();
    RAISE NOTICE 'Migration tokens: % migrés, % déjà chiffrés, % erreurs',
      result.migrated_count, result.skipped_count, result.error_count;
  ELSE
    RAISE NOTICE 'Migration ignorée: configurez encryption_key dans Vault d''abord';
  END IF;
END $$;

-- ============================================================================
-- 9. VÉRIFICATION FINALE
-- ============================================================================

SELECT 'Migration 012 - Chiffrement tokens activé' AS status;
SELECT
  COUNT(*) FILTER (WHERE tokens_encrypted = TRUE) AS tokens_chiffres,
  COUNT(*) FILTER (WHERE tokens_encrypted = FALSE OR tokens_encrypted IS NULL) AS tokens_non_chiffres,
  COUNT(*) AS total
FROM social_connections;

-- ========================================
-- Migration 030: RPC Functions for Social Connections with Decrypted Tokens
-- ========================================
-- Provides secure server-side functions to retrieve social connections
-- with automatically decrypted tokens

-- ============================================================================
-- 1. FUNCTION: Get Social Connections with Decrypted Tokens
-- ============================================================================

/**
 * Récupère les connexions sociales d'un utilisateur avec tokens déchiffrés
 *
 * @param p_user_id UUID - ID de l'utilisateur (optionnel, par défaut utilisateur connecté)
 * @param p_project_id UUID - Filtrer par projet (optionnel)
 * @param p_platform TEXT - Filtrer par plateforme (optionnel)
 * @param p_connected_only BOOLEAN - Ne retourner que les connexions actives
 *
 * @returns TABLE avec tokens déchiffrés
 *
 * @security SECURITY DEFINER - S'exécute avec les privilèges du créateur
 * @security RLS enforced - Vérifie que l'utilisateur a accès aux données
 */
CREATE OR REPLACE FUNCTION get_social_connections_decrypted(
  p_user_id UUID DEFAULT NULL,
  p_project_id UUID DEFAULT NULL,
  p_platform TEXT DEFAULT NULL,
  p_connected_only BOOLEAN DEFAULT TRUE
)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  project_id UUID,
  platform TEXT,
  external_account_id TEXT,
  username TEXT,
  access_token TEXT,      -- Déchiffré
  refresh_token TEXT,     -- Déchiffré
  token_expires_at TIMESTAMPTZ,
  is_connected BOOLEAN,
  followers_count INTEGER,
  profile_data JSONB,
  last_sync_at TIMESTAMPTZ,
  tokens_encrypted BOOLEAN,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_target_user_id UUID;
BEGIN
  -- Déterminer l'utilisateur cible
  v_target_user_id := COALESCE(p_user_id, auth.uid());

  -- Vérifier que l'utilisateur a le droit d'accéder à ces données
  IF v_target_user_id != auth.uid() THEN
    RAISE EXCEPTION 'Unauthorized: You can only access your own connections';
  END IF;

  -- Retourner les connexions avec tokens déchiffrés
  RETURN QUERY
  SELECT
    sc.id,
    sc.user_id,
    sc.project_id,
    sc.platform,
    sc.external_account_id,
    sc.username,
    -- Déchiffrer les tokens si nécessaire
    CASE
      WHEN sc.tokens_encrypted THEN decrypt_token(sc.access_token)
      ELSE sc.access_token
    END AS access_token,
    CASE
      WHEN sc.tokens_encrypted THEN decrypt_token(sc.refresh_token)
      ELSE sc.refresh_token
    END AS refresh_token,
    sc.token_expires_at,
    sc.is_connected,
    sc.followers_count,
    sc.profile_data,
    sc.last_sync_at,
    sc.tokens_encrypted,
    sc.created_at,
    sc.updated_at
  FROM social_connections sc
  WHERE sc.user_id = v_target_user_id
    AND (p_project_id IS NULL OR sc.project_id = p_project_id)
    AND (p_platform IS NULL OR sc.platform = p_platform)
    AND (NOT p_connected_only OR sc.is_connected = TRUE)
  ORDER BY sc.created_at DESC;
END;
$$;

COMMENT ON FUNCTION get_social_connections_decrypted IS 'Récupère les connexions sociales avec tokens déchiffrés (sécurisé)';

-- Grant execute to authenticated users
GRANT EXECUTE ON FUNCTION get_social_connections_decrypted TO authenticated;


-- ============================================================================
-- 2. FUNCTION: Get Single Connection with Decrypted Tokens
-- ============================================================================

/**
 * Récupère une connexion sociale spécifique avec tokens déchiffrés
 *
 * @param p_connection_id UUID - ID de la connexion
 * @returns Record avec tokens déchiffrés ou NULL si non trouvé/non autorisé
 */
CREATE OR REPLACE FUNCTION get_connection_decrypted(p_connection_id UUID)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  project_id UUID,
  platform TEXT,
  external_account_id TEXT,
  username TEXT,
  access_token TEXT,
  refresh_token TEXT,
  token_expires_at TIMESTAMPTZ,
  is_connected BOOLEAN,
  followers_count INTEGER,
  profile_data JSONB,
  last_sync_at TIMESTAMPTZ,
  tokens_encrypted BOOLEAN,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Retourner la connexion avec tokens déchiffrés
  RETURN QUERY
  SELECT
    sc.id,
    sc.user_id,
    sc.project_id,
    sc.platform,
    sc.external_account_id,
    sc.username,
    CASE
      WHEN sc.tokens_encrypted THEN decrypt_token(sc.access_token)
      ELSE sc.access_token
    END AS access_token,
    CASE
      WHEN sc.tokens_encrypted THEN decrypt_token(sc.refresh_token)
      ELSE sc.refresh_token
    END AS refresh_token,
    sc.token_expires_at,
    sc.is_connected,
    sc.followers_count,
    sc.profile_data,
    sc.last_sync_at,
    sc.tokens_encrypted,
    sc.created_at,
    sc.updated_at
  FROM social_connections sc
  WHERE sc.id = p_connection_id
    AND sc.user_id = auth.uid();  -- RLS: utilisateur propriétaire uniquement
END;
$$;

COMMENT ON FUNCTION get_connection_decrypted IS 'Récupère une connexion spécifique avec tokens déchiffrés';

GRANT EXECUTE ON FUNCTION get_connection_decrypted TO authenticated;


-- ============================================================================
-- 3. FUNCTION: Get Connection by Platform
-- ============================================================================

/**
 * Récupère une connexion sociale par plateforme avec tokens déchiffrés
 *
 * @param p_platform TEXT - Nom de la plateforme
 * @param p_project_id UUID - ID du projet (optionnel)
 * @returns Record ou NULL
 */
CREATE OR REPLACE FUNCTION get_connection_by_platform_decrypted(
  p_platform TEXT,
  p_project_id UUID DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  project_id UUID,
  platform TEXT,
  external_account_id TEXT,
  username TEXT,
  access_token TEXT,
  refresh_token TEXT,
  token_expires_at TIMESTAMPTZ,
  is_connected BOOLEAN,
  followers_count INTEGER,
  profile_data JSONB,
  last_sync_at TIMESTAMPTZ,
  tokens_encrypted BOOLEAN,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT
    sc.id,
    sc.user_id,
    sc.project_id,
    sc.platform,
    sc.external_account_id,
    sc.username,
    CASE
      WHEN sc.tokens_encrypted THEN decrypt_token(sc.access_token)
      ELSE sc.access_token
    END AS access_token,
    CASE
      WHEN sc.tokens_encrypted THEN decrypt_token(sc.refresh_token)
      ELSE sc.refresh_token
    END AS refresh_token,
    sc.token_expires_at,
    sc.is_connected,
    sc.followers_count,
    sc.profile_data,
    sc.last_sync_at,
    sc.tokens_encrypted,
    sc.created_at,
    sc.updated_at
  FROM social_connections sc
  WHERE sc.user_id = auth.uid()
    AND sc.platform = p_platform
    AND sc.is_connected = TRUE
    AND (p_project_id IS NULL OR sc.project_id = p_project_id)
  ORDER BY sc.updated_at DESC
  LIMIT 1;
END;
$$;

COMMENT ON FUNCTION get_connection_by_platform_decrypted IS 'Récupère une connexion par plateforme avec tokens déchiffrés';

GRANT EXECUTE ON FUNCTION get_connection_by_platform_decrypted TO authenticated;


-- ============================================================================
-- 4. FUNCTION: Check Token Expiration
-- ============================================================================

/**
 * Vérifie si un token est expiré ou va expirer bientôt
 *
 * @param p_connection_id UUID - ID de la connexion
 * @param p_buffer_minutes INTEGER - Minutes avant expiration pour considérer "proche"
 * @returns RECORD avec statut d'expiration
 */
CREATE OR REPLACE FUNCTION check_token_expiration(
  p_connection_id UUID,
  p_buffer_minutes INTEGER DEFAULT 5
)
RETURNS TABLE (
  is_expired BOOLEAN,
  is_expiring_soon BOOLEAN,
  expires_at TIMESTAMPTZ,
  minutes_until_expiration INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_expires_at TIMESTAMPTZ;
  v_now TIMESTAMPTZ;
  v_diff_minutes INTEGER;
BEGIN
  -- Vérifier que l'utilisateur possède cette connexion
  SELECT token_expires_at INTO v_expires_at
  FROM social_connections
  WHERE id = p_connection_id
    AND user_id = auth.uid();

  IF v_expires_at IS NULL THEN
    -- Token sans expiration ou connexion non trouvée
    RETURN QUERY SELECT FALSE, FALSE, NULL::TIMESTAMPTZ, NULL::INTEGER;
    RETURN;
  END IF;

  v_now := NOW();
  v_diff_minutes := EXTRACT(EPOCH FROM (v_expires_at - v_now))::INTEGER / 60;

  RETURN QUERY SELECT
    v_expires_at < v_now AS is_expired,
    v_diff_minutes <= p_buffer_minutes AND v_diff_minutes > 0 AS is_expiring_soon,
    v_expires_at,
    v_diff_minutes;
END;
$$;

COMMENT ON FUNCTION check_token_expiration IS 'Vérifie l''expiration d''un token';

GRANT EXECUTE ON FUNCTION check_token_expiration TO authenticated;


-- ============================================================================
-- 5. FUNCTION: Get Encryption Status
-- ============================================================================

/**
 * Retourne le statut de chiffrement des connexions
 * Utile pour monitoring et debugging
 */
CREATE OR REPLACE FUNCTION get_encryption_status()
RETURNS TABLE (
  total_connections BIGINT,
  encrypted_connections BIGINT,
  unencrypted_connections BIGINT,
  encryption_percentage NUMERIC
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_total BIGINT;
  v_encrypted BIGINT;
  v_unencrypted BIGINT;
BEGIN
  -- Compter les connexions de l'utilisateur
  SELECT COUNT(*) INTO v_total
  FROM social_connections
  WHERE user_id = auth.uid();

  SELECT COUNT(*) INTO v_encrypted
  FROM social_connections
  WHERE user_id = auth.uid()
    AND tokens_encrypted = TRUE;

  v_unencrypted := v_total - v_encrypted;

  RETURN QUERY SELECT
    v_total,
    v_encrypted,
    v_unencrypted,
    CASE WHEN v_total > 0
      THEN ROUND((v_encrypted::NUMERIC / v_total::NUMERIC) * 100, 2)
      ELSE 0
    END AS encryption_percentage;
END;
$$;

COMMENT ON FUNCTION get_encryption_status IS 'Retourne le statut de chiffrement des connexions utilisateur';

GRANT EXECUTE ON FUNCTION get_encryption_status TO authenticated;


-- ============================================================================
-- 6. VERIFICATION
-- ============================================================================

SELECT 'Migration 030 - RPC Functions for decrypted tokens created successfully' AS status;

-- Afficher les fonctions créées
SELECT
  routine_name,
  routine_type
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name LIKE '%connection%decrypt%'
ORDER BY routine_name;

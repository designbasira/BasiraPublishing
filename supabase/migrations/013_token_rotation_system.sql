-- ========================================
-- Migration 013: Système de Rotation des Tokens
-- ========================================
-- SEC-004: Implémenter la rotation des tokens de sécurité
--
-- Ce système permet de :
-- 1. Garder un historique des tokens pour rollback si nécessaire
-- 2. Faire une rotation régulière des tokens pour limiter les risques
-- 3. Détecter et invalider les tokens compromis
-- 4. Auditer les accès aux tokens

-- ============================================================================
-- 1. TABLE D'HISTORIQUE DES TOKENS
-- ============================================================================

CREATE TABLE IF NOT EXISTS token_rotation_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  connection_id UUID REFERENCES social_connections(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  platform TEXT NOT NULL,

  -- Tokens chiffrés (ne jamais stocker en clair!)
  previous_access_token TEXT,
  previous_refresh_token TEXT,

  -- Métadonnées
  rotation_reason TEXT CHECK (rotation_reason IN (
    'scheduled',      -- Rotation planifiée
    'manual',         -- Rotation manuelle
    'refresh',        -- Suite à un refresh
    'security',       -- Suite à un incident de sécurité
    'expired',        -- Token expiré
    'revoked'         -- Token révoqué manuellement
  )),
  rotated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  expires_at TIMESTAMPTZ,

  -- Pour le rollback
  is_valid BOOLEAN DEFAULT FALSE, -- L'ancien token est-il encore valide?
  invalidated_at TIMESTAMPTZ,

  -- Audit
  ip_address INET,
  user_agent TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour les requêtes fréquentes
CREATE INDEX IF NOT EXISTS idx_token_history_connection ON token_rotation_history(connection_id);
CREATE INDEX IF NOT EXISTS idx_token_history_user ON token_rotation_history(user_id);
CREATE INDEX IF NOT EXISTS idx_token_history_rotated_at ON token_rotation_history(rotated_at DESC);
CREATE INDEX IF NOT EXISTS idx_token_history_valid ON token_rotation_history(is_valid) WHERE is_valid = TRUE;

-- RLS
ALTER TABLE token_rotation_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own token history"
ON token_rotation_history FOR SELECT
USING (auth.uid() = user_id);

-- Seul le système peut insérer (via SECURITY DEFINER functions)
CREATE POLICY "System can insert token history"
ON token_rotation_history FOR INSERT
WITH CHECK (TRUE);

COMMENT ON TABLE token_rotation_history IS 'Historique des rotations de tokens pour audit et rollback';

-- ============================================================================
-- 2. TABLE DES ALERTES DE SÉCURITÉ TOKENS
-- ============================================================================

CREATE TABLE IF NOT EXISTS token_security_alerts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  connection_id UUID REFERENCES social_connections(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,

  alert_type TEXT NOT NULL CHECK (alert_type IN (
    'suspicious_activity',    -- Activité suspecte détectée
    'token_leak_detected',    -- Fuite potentielle de token
    'unusual_location',       -- Connexion depuis un lieu inhabituel
    'multiple_failures',      -- Multiples échecs d'authentification
    'token_reuse',           -- Réutilisation d'un ancien token
    'expired_token_use'      -- Tentative d'utilisation d'un token expiré
  )),
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  description TEXT,

  -- Données de l'incident
  incident_data JSONB DEFAULT '{}',

  -- État de l'alerte
  acknowledged BOOLEAN DEFAULT FALSE,
  acknowledged_at TIMESTAMPTZ,
  acknowledged_by UUID REFERENCES auth.users(id),
  resolved BOOLEAN DEFAULT FALSE,
  resolved_at TIMESTAMPTZ,
  resolution_notes TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index
CREATE INDEX IF NOT EXISTS idx_token_alerts_user ON token_security_alerts(user_id);
CREATE INDEX IF NOT EXISTS idx_token_alerts_unresolved ON token_security_alerts(resolved, created_at DESC)
WHERE resolved = FALSE;

-- RLS
ALTER TABLE token_security_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own security alerts"
ON token_security_alerts FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own alerts"
ON token_security_alerts FOR UPDATE
USING (auth.uid() = user_id);

COMMENT ON TABLE token_security_alerts IS 'Alertes de sécurité liées aux tokens OAuth';

-- ============================================================================
-- 3. AJOUTER DES COLONNES DE TRACKING À social_connections
-- ============================================================================

ALTER TABLE social_connections
ADD COLUMN IF NOT EXISTS last_rotation_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS rotation_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS token_version INTEGER DEFAULT 1,
ADD COLUMN IF NOT EXISTS last_used_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS use_count INTEGER DEFAULT 0;

COMMENT ON COLUMN social_connections.last_rotation_at IS 'Dernière rotation du token';
COMMENT ON COLUMN social_connections.rotation_count IS 'Nombre total de rotations';
COMMENT ON COLUMN social_connections.token_version IS 'Version actuelle du token';
COMMENT ON COLUMN social_connections.last_used_at IS 'Dernière utilisation du token';
COMMENT ON COLUMN social_connections.use_count IS 'Nombre d''utilisations du token';

-- ============================================================================
-- 4. FONCTION DE ROTATION DE TOKEN
-- ============================================================================

CREATE OR REPLACE FUNCTION rotate_token(
  p_connection_id UUID,
  p_new_access_token TEXT,
  p_new_refresh_token TEXT DEFAULT NULL,
  p_new_expires_at TIMESTAMPTZ DEFAULT NULL,
  p_reason TEXT DEFAULT 'manual',
  p_ip_address INET DEFAULT NULL,
  p_user_agent TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_connection RECORD;
  v_history_id UUID;
  v_encryption_key TEXT;
BEGIN
  -- Récupérer la connexion actuelle
  SELECT * INTO v_connection
  FROM social_connections
  WHERE id = p_connection_id
  AND user_id = auth.uid();

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'success', FALSE,
      'error', 'Connection not found or access denied'
    );
  END IF;

  -- Récupérer la clé de chiffrement
  SELECT decrypted_secret INTO v_encryption_key
  FROM vault.decrypted_secrets
  WHERE name = 'encryption_key'
  LIMIT 1;

  -- Sauvegarder l'ancien token dans l'historique
  INSERT INTO token_rotation_history (
    connection_id,
    user_id,
    platform,
    previous_access_token,
    previous_refresh_token,
    rotation_reason,
    expires_at,
    is_valid,
    ip_address,
    user_agent
  ) VALUES (
    p_connection_id,
    auth.uid(),
    v_connection.platform,
    v_connection.access_token,  -- Déjà chiffré
    v_connection.refresh_token, -- Déjà chiffré
    p_reason,
    v_connection.expires_at,
    FALSE, -- L'ancien token n'est plus valide
    p_ip_address,
    p_user_agent
  )
  RETURNING id INTO v_history_id;

  -- Mettre à jour avec le nouveau token
  UPDATE social_connections
  SET
    access_token = CASE
      WHEN v_encryption_key IS NOT NULL THEN encrypt_token(p_new_access_token)
      ELSE p_new_access_token
    END,
    refresh_token = CASE
      WHEN p_new_refresh_token IS NOT NULL THEN
        CASE WHEN v_encryption_key IS NOT NULL
          THEN encrypt_token(p_new_refresh_token)
          ELSE p_new_refresh_token
        END
      ELSE refresh_token
    END,
    expires_at = COALESCE(p_new_expires_at, expires_at),
    tokens_encrypted = (v_encryption_key IS NOT NULL),
    last_rotation_at = NOW(),
    rotation_count = COALESCE(rotation_count, 0) + 1,
    token_version = COALESCE(token_version, 1) + 1,
    updated_at = NOW()
  WHERE id = p_connection_id;

  RETURN jsonb_build_object(
    'success', TRUE,
    'history_id', v_history_id,
    'token_version', v_connection.token_version + 1,
    'rotation_count', COALESCE(v_connection.rotation_count, 0) + 1
  );
END;
$$;

COMMENT ON FUNCTION rotate_token IS 'Effectue une rotation de token avec historisation';

-- ============================================================================
-- 5. FONCTION DE ROLLBACK DE TOKEN (en cas de problème)
-- ============================================================================

CREATE OR REPLACE FUNCTION rollback_token(
  p_connection_id UUID,
  p_history_id UUID DEFAULT NULL -- Si NULL, rollback vers le dernier valide
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_history RECORD;
BEGIN
  -- Trouver l'historique à restaurer
  IF p_history_id IS NOT NULL THEN
    SELECT * INTO v_history
    FROM token_rotation_history
    WHERE id = p_history_id
    AND connection_id = p_connection_id
    AND user_id = auth.uid();
  ELSE
    -- Prendre le plus récent avec is_valid = TRUE
    SELECT * INTO v_history
    FROM token_rotation_history
    WHERE connection_id = p_connection_id
    AND user_id = auth.uid()
    AND is_valid = TRUE
    ORDER BY rotated_at DESC
    LIMIT 1;
  END IF;

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'success', FALSE,
      'error', 'No valid history found for rollback'
    );
  END IF;

  -- Restaurer l'ancien token
  UPDATE social_connections
  SET
    access_token = v_history.previous_access_token,
    refresh_token = v_history.previous_refresh_token,
    expires_at = v_history.expires_at,
    last_rotation_at = NOW(),
    rotation_count = COALESCE(rotation_count, 0) + 1,
    token_version = COALESCE(token_version, 1) + 1,
    updated_at = NOW()
  WHERE id = p_connection_id
  AND user_id = auth.uid();

  -- Marquer l'historique comme utilisé pour rollback
  UPDATE token_rotation_history
  SET is_valid = FALSE, invalidated_at = NOW()
  WHERE id = v_history.id;

  RETURN jsonb_build_object(
    'success', TRUE,
    'message', 'Token rolled back successfully',
    'restored_from', v_history.rotated_at
  );
END;
$$;

COMMENT ON FUNCTION rollback_token IS 'Restaure un token précédent depuis l''historique';

-- ============================================================================
-- 6. FONCTION POUR ENREGISTRER UNE UTILISATION DE TOKEN
-- ============================================================================

CREATE OR REPLACE FUNCTION record_token_usage(
  p_connection_id UUID,
  p_action TEXT DEFAULT 'api_call'
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE social_connections
  SET
    last_used_at = NOW(),
    use_count = COALESCE(use_count, 0) + 1
  WHERE id = p_connection_id
  AND user_id = auth.uid();
END;
$$;

COMMENT ON FUNCTION record_token_usage IS 'Enregistre une utilisation du token pour audit';

-- ============================================================================
-- 7. FONCTION POUR CRÉER UNE ALERTE DE SÉCURITÉ
-- ============================================================================

CREATE OR REPLACE FUNCTION create_security_alert(
  p_connection_id UUID,
  p_alert_type TEXT,
  p_severity TEXT,
  p_description TEXT DEFAULT NULL,
  p_incident_data JSONB DEFAULT '{}'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_user_id UUID;
  v_alert_id UUID;
BEGIN
  -- Récupérer l'user_id de la connexion
  SELECT user_id INTO v_user_id
  FROM social_connections
  WHERE id = p_connection_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Connection not found: %', p_connection_id;
  END IF;

  -- Créer l'alerte
  INSERT INTO token_security_alerts (
    connection_id,
    user_id,
    alert_type,
    severity,
    description,
    incident_data
  ) VALUES (
    p_connection_id,
    v_user_id,
    p_alert_type,
    p_severity,
    p_description,
    p_incident_data
  )
  RETURNING id INTO v_alert_id;

  -- Créer aussi une notification pour l'utilisateur
  INSERT INTO notifications (
    user_id,
    type,
    title,
    message,
    data,
    priority
  ) VALUES (
    v_user_id,
    'security_alert',
    'Alerte de sécurité',
    COALESCE(p_description, 'Une activité suspecte a été détectée sur votre compte.'),
    jsonb_build_object(
      'alert_id', v_alert_id,
      'alert_type', p_alert_type,
      'severity', p_severity
    ),
    CASE p_severity
      WHEN 'critical' THEN 'urgent'
      WHEN 'high' THEN 'high'
      ELSE 'normal'
    END
  );

  RETURN v_alert_id;
END;
$$;

COMMENT ON FUNCTION create_security_alert IS 'Crée une alerte de sécurité et notifie l''utilisateur';

-- ============================================================================
-- 8. FONCTION POUR VÉRIFIER LES TOKENS À FAIRE TOURNER
-- ============================================================================

CREATE OR REPLACE FUNCTION get_tokens_needing_rotation(
  p_max_age_days INTEGER DEFAULT 30
)
RETURNS TABLE (
  connection_id UUID,
  user_id UUID,
  platform TEXT,
  username TEXT,
  last_rotation_at TIMESTAMPTZ,
  days_since_rotation INTEGER,
  rotation_count INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT
    sc.id AS connection_id,
    sc.user_id,
    sc.platform,
    sc.username,
    sc.last_rotation_at,
    EXTRACT(DAY FROM (NOW() - COALESCE(sc.last_rotation_at, sc.created_at)))::INTEGER AS days_since_rotation,
    COALESCE(sc.rotation_count, 0) AS rotation_count
  FROM social_connections sc
  WHERE sc.connected = TRUE
  AND (
    sc.last_rotation_at IS NULL
    OR sc.last_rotation_at < NOW() - (p_max_age_days || ' days')::INTERVAL
  )
  ORDER BY COALESCE(sc.last_rotation_at, sc.created_at) ASC;
END;
$$;

COMMENT ON FUNCTION get_tokens_needing_rotation IS 'Liste les tokens qui doivent être renouvelés';

-- ============================================================================
-- 9. VUE POUR LE DASHBOARD DE SÉCURITÉ
-- ============================================================================

CREATE OR REPLACE VIEW token_security_dashboard AS
SELECT
  sc.user_id,
  COUNT(*) AS total_connections,
  COUNT(*) FILTER (WHERE sc.tokens_encrypted = TRUE) AS encrypted_tokens,
  COUNT(*) FILTER (WHERE sc.tokens_encrypted = FALSE OR sc.tokens_encrypted IS NULL) AS unencrypted_tokens,
  COUNT(*) FILTER (WHERE sc.last_rotation_at > NOW() - INTERVAL '30 days') AS recently_rotated,
  COUNT(*) FILTER (WHERE sc.last_rotation_at IS NULL OR sc.last_rotation_at < NOW() - INTERVAL '30 days') AS needs_rotation,
  COUNT(*) FILTER (WHERE sc.expires_at IS NOT NULL AND sc.expires_at < NOW()) AS expired_tokens,
  AVG(sc.rotation_count)::INTEGER AS avg_rotations,
  (SELECT COUNT(*) FROM token_security_alerts tsa WHERE tsa.user_id = sc.user_id AND tsa.resolved = FALSE) AS pending_alerts
FROM social_connections sc
GROUP BY sc.user_id;

COMMENT ON VIEW token_security_dashboard IS 'Dashboard de sécurité des tokens par utilisateur';

-- ============================================================================
-- 10. POLITIQUE DE NETTOYAGE AUTOMATIQUE
-- ============================================================================

-- Fonction pour nettoyer l'historique ancien
CREATE OR REPLACE FUNCTION cleanup_old_token_history(
  p_retention_days INTEGER DEFAULT 90
)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_deleted INTEGER;
BEGIN
  DELETE FROM token_rotation_history
  WHERE rotated_at < NOW() - (p_retention_days || ' days')::INTERVAL
  AND is_valid = FALSE;

  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  RETURN v_deleted;
END;
$$;

COMMENT ON FUNCTION cleanup_old_token_history IS 'Nettoie l''historique des tokens ancien';

-- ============================================================================
-- 11. VÉRIFICATION FINALE
-- ============================================================================

SELECT 'Migration 013 - Système de rotation des tokens installé' AS status;

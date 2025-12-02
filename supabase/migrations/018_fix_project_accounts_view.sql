-- ========================================
-- Migration: Correction de la vue projects_with_stats
-- ========================================
-- Cette migration corrige la vue pour compter correctement les comptes par projet

-- ============================================================================
-- 1. RECRÉER LA VUE projects_with_stats (si elle a été corrompue)
-- ============================================================================

DROP VIEW IF EXISTS projects_with_stats CASCADE;

CREATE OR REPLACE VIEW projects_with_stats AS
SELECT
  p.id,
  p.user_id,
  p.name,
  p.description,
  p.color,
  p.cover_image,
  p.created_at,
  p.updated_at,
  COUNT(CASE WHEN sc.connected = true THEN 1 END)::INTEGER AS accounts_count
FROM projects p
LEFT JOIN social_connections sc ON p.id = sc.project_id
GROUP BY p.id, p.user_id, p.name, p.description, p.color, p.cover_image, p.created_at, p.updated_at;

COMMENT ON VIEW projects_with_stats IS 'Projets avec nombre de comptes connectés';

-- ============================================================================
-- 2. RECRÉER LA FONCTION get_project_accounts (si elle a été corrompue)
-- ============================================================================

DROP FUNCTION IF EXISTS get_project_accounts(UUID);

CREATE OR REPLACE FUNCTION get_project_accounts(p_project_id UUID)
RETURNS TABLE (
  id UUID,
  platform TEXT,
  username TEXT,
  connected BOOLEAN,
  followers_count TEXT,
  posts_count TEXT,
  profile_data JSONB,
  last_sync_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT
    sc.id,
    sc.platform,
    sc.username,
    sc.connected,
    sc.followers_count,
    sc.posts_count,
    sc.profile_data,
    sc.last_sync_at,
    sc.created_at
  FROM social_connections sc
  WHERE sc.project_id = p_project_id
  AND sc.user_id = auth.uid()
  ORDER BY sc.platform ASC, sc.created_at DESC;
END;
$$;

COMMENT ON FUNCTION get_project_accounts IS 'Récupère les comptes sociaux d''un projet';

-- ============================================================================
-- 3. S'ASSURER QUE LA COLONNE project_id EXISTE
-- ============================================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'social_connections' AND column_name = 'project_id'
  ) THEN
    ALTER TABLE social_connections
    ADD COLUMN project_id UUID REFERENCES projects(id) ON DELETE CASCADE;

    CREATE INDEX IF NOT EXISTS idx_social_connections_project_id
    ON social_connections(project_id);
  END IF;
END $$;

-- ============================================================================
-- 4. VÉRIFICATION
-- ============================================================================

SELECT 'Migration 018 appliquée avec succès' AS status;
SELECT
  'Comptes dans social_connections' AS info,
  COUNT(*) AS total,
  COUNT(project_id) AS with_project_id
FROM social_connections;

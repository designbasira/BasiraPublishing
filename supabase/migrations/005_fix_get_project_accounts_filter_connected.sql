-- Migration: Correction de get_project_accounts pour filtrer les comptes déconnectés
-- Date: 2025-11-25
-- Description: Ajouter un filtre WHERE connected = true pour ne retourner que les comptes connectés

-- Supprimer l'ancienne fonction pour pouvoir changer sa signature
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
  INNER JOIN project_social_accounts psa ON sc.id = psa.social_connection_id
  WHERE psa.project_id = p_project_id
  AND sc.user_id = auth.uid()
  AND sc.connected = true  -- NOUVEAU: Filtrer uniquement les comptes connectés
  ORDER BY sc.created_at DESC;
END;
$$;

COMMENT ON FUNCTION get_project_accounts IS 'Récupère les comptes sociaux connectés d''un projet';

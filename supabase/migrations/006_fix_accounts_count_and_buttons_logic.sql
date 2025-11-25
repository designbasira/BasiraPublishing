-- Migration: Correction du compteur de comptes et logique des boutons
-- Date: 2025-11-26
-- Description:
--   1. Corriger le compteur accounts_count pour ne compter que les comptes connectés
--   2. Ajouter colonne pour gérer les "emplacements" de réseaux sociaux dans un projet

-- ============================================================================
-- 1. CORRIGER LA VUE projects_with_stats
-- ============================================================================
-- Le compteur doit uniquement compter les comptes CONNECTÉS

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
  COUNT(CASE WHEN sc.connected = true THEN 1 END) AS accounts_count
FROM projects p
LEFT JOIN project_social_accounts psa ON p.id = psa.project_id
LEFT JOIN social_connections sc ON psa.social_connection_id = sc.id
GROUP BY p.id, p.user_id, p.name, p.description, p.color, p.cover_image, p.created_at, p.updated_at;

COMMENT ON VIEW projects_with_stats IS 'Projets avec statistiques (nombre de comptes CONNECTÉS uniquement)';

-- ============================================================================
-- 2. METTRE À JOUR get_project_accounts POUR RETOURNER AUSSI LES DÉCONNECTÉS
-- ============================================================================
-- On veut voir les "emplacements" même si déconnectés (pour afficher bouton Connexion)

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
  ORDER BY sc.platform ASC, sc.created_at DESC;
END;
$$;

COMMENT ON FUNCTION get_project_accounts IS 'Récupère tous les comptes sociaux d''un projet (connectés ET déconnectés)';

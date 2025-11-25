-- Migration: Comptes sociaux indépendants par projet
-- Date: 2025-11-26
-- Description:
--   Chaque projet a ses propres comptes sociaux indépendants.
--   Déconnecter un compte dans un projet n'affecte pas les autres projets.

-- ============================================================================
-- 1. AJOUTER project_id À social_connections
-- ============================================================================
-- Cela permet d'avoir le même compte YouTube dans plusieurs projets indépendamment

ALTER TABLE social_connections
ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id) ON DELETE CASCADE;

-- Créer un index pour les requêtes par projet
CREATE INDEX IF NOT EXISTS idx_social_connections_project_id
ON social_connections(project_id);

-- ============================================================================
-- 2. SUPPRIMER L'ANCIENNE TABLE DE LIAISON project_social_accounts
-- ============================================================================
-- Cette table n'est plus nécessaire car project_id est maintenant directement dans social_connections
-- On garde les données existantes en migrant d'abord

-- Migrer les associations existantes : mettre à jour project_id dans social_connections
-- Pour les comptes déjà liés à des projets
DO $$
DECLARE
    rec RECORD;
BEGIN
    FOR rec IN
        SELECT psa.project_id, psa.social_connection_id
        FROM project_social_accounts psa
    LOOP
        -- Créer une copie du compte pour chaque projet
        INSERT INTO social_connections (
            user_id, platform, username, access_token, refresh_token,
            token_expires_at, connected, followers_count, posts_count,
            profile_data, last_sync_at, external_account_id, project_id
        )
        SELECT
            sc.user_id, sc.platform, sc.username, sc.access_token, sc.refresh_token,
            sc.token_expires_at, sc.connected, sc.followers_count, sc.posts_count,
            sc.profile_data, sc.last_sync_at, sc.external_account_id, rec.project_id
        FROM social_connections sc
        WHERE sc.id = rec.social_connection_id
        AND sc.project_id IS NULL
        ON CONFLICT DO NOTHING;
    END LOOP;
END $$;

-- Supprimer les anciens comptes sans project_id (ils ont été dupliqués)
DELETE FROM social_connections WHERE project_id IS NULL;

-- ============================================================================
-- 3. METTRE À JOUR LA CONTRAINTE UNIQUE
-- ============================================================================
-- Un utilisateur peut avoir le même compte sur la même plateforme dans DIFFÉRENTS projets

-- Supprimer les anciennes contraintes
DROP INDEX IF EXISTS social_connections_unique_per_account CASCADE;
DROP INDEX IF EXISTS social_connections_unique_per_username CASCADE;

-- Nouvelle contrainte : unique par (user_id, platform, external_account_id, project_id)
CREATE UNIQUE INDEX social_connections_unique_per_project
ON social_connections(user_id, platform, project_id, external_account_id)
WHERE external_account_id IS NOT NULL;

-- Fallback pour les comptes sans external_account_id
CREATE UNIQUE INDEX social_connections_unique_per_project_username
ON social_connections(user_id, platform, project_id, username)
WHERE external_account_id IS NULL;

-- ============================================================================
-- 4. METTRE À JOUR LA VUE projects_with_stats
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
  COUNT(CASE WHEN sc.connected = true THEN 1 END) AS accounts_count
FROM projects p
LEFT JOIN social_connections sc ON p.id = sc.project_id
GROUP BY p.id, p.user_id, p.name, p.description, p.color, p.cover_image, p.created_at, p.updated_at;

COMMENT ON VIEW projects_with_stats IS 'Projets avec nombre de comptes connectés (comptes indépendants par projet)';

-- ============================================================================
-- 5. METTRE À JOUR LA FONCTION get_project_accounts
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

COMMENT ON FUNCTION get_project_accounts IS 'Récupère les comptes sociaux d''un projet (indépendants par projet)';

-- ============================================================================
-- 6. SUPPRIMER L'ANCIENNE TABLE DE LIAISON (plus nécessaire)
-- ============================================================================

DROP TABLE IF EXISTS project_social_accounts CASCADE;

-- ============================================================================
-- 7. METTRE À JOUR LES POLICIES RLS
-- ============================================================================

-- Supprimer les anciennes policies
DROP POLICY IF EXISTS "Users can view their own social connections" ON social_connections;
DROP POLICY IF EXISTS "Users can insert their own social connections" ON social_connections;
DROP POLICY IF EXISTS "Users can update their own social connections" ON social_connections;
DROP POLICY IF EXISTS "Users can delete their own social connections" ON social_connections;

-- Recréer les policies avec project_id
CREATE POLICY "Users can view their own social connections"
ON social_connections FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own social connections"
ON social_connections FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own social connections"
ON social_connections FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own social connections"
ON social_connections FOR DELETE
USING (auth.uid() = user_id);

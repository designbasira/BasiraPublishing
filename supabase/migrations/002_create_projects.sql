/**
 * Migration 002: Système de Projets Multi-Réseaux Sociaux
 *
 * @description Permet aux utilisateurs d'organiser leurs comptes sociaux par projet thématique
 * @author BasiraPublishing Team
 * @date 2025-11
 */

-- ============================================================================
-- 1. TABLE PROJECTS
-- ============================================================================

/**
 * Table des projets
 * Permet de regrouper plusieurs comptes sociaux par thème (ex: Parfums, Sport, Mode)
 */
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  color TEXT DEFAULT '#D4AF37', -- Gold color par défaut
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Contraintes
  CONSTRAINT projects_name_min_length CHECK (char_length(name) >= 2),
  CONSTRAINT projects_name_max_length CHECK (char_length(name) <= 100),
  CONSTRAINT projects_unique_name_per_user UNIQUE (user_id, name)
);

COMMENT ON TABLE projects IS 'Projets thématiques pour organiser les comptes sociaux';
COMMENT ON COLUMN projects.name IS 'Nom du projet (ex: "Parfums", "Sport")';
COMMENT ON COLUMN projects.description IS 'Description optionnelle du projet';
COMMENT ON COLUMN projects.color IS 'Couleur du projet pour l''interface (hex)';


-- ============================================================================
-- 2. TABLE PROJECT_SOCIAL_ACCOUNTS (Relation Many-to-Many)
-- ============================================================================

/**
 * Table de liaison entre projets et comptes sociaux
 * Un projet peut avoir plusieurs comptes, un compte peut être dans plusieurs projets
 */
CREATE TABLE IF NOT EXISTS project_social_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  social_connection_id UUID NOT NULL REFERENCES social_connections(id) ON DELETE CASCADE,
  added_at TIMESTAMPTZ DEFAULT NOW(),

  -- Contrainte : éviter les doublons
  CONSTRAINT project_social_accounts_unique UNIQUE (project_id, social_connection_id)
);

COMMENT ON TABLE project_social_accounts IS 'Liaison many-to-many entre projets et comptes sociaux';


-- ============================================================================
-- 3. INDEXES POUR PERFORMANCE
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON projects(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_project_social_accounts_project_id ON project_social_accounts(project_id);
CREATE INDEX IF NOT EXISTS idx_project_social_accounts_social_connection_id ON project_social_accounts(social_connection_id);


-- ============================================================================
-- 4. FONCTION DE MISE À JOUR AUTOMATIQUE DU TIMESTAMP
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger pour mettre à jour updated_at automatiquement
CREATE TRIGGER update_projects_updated_at
BEFORE UPDATE ON projects
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();


-- ============================================================================
-- 5. ROW LEVEL SECURITY (RLS)
-- ============================================================================

-- Activer RLS sur les deux tables
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_social_accounts ENABLE ROW LEVEL SECURITY;

-- Politiques pour la table projects
DROP POLICY IF EXISTS "Users can view their own projects" ON projects;
CREATE POLICY "Users can view their own projects"
ON projects
FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create their own projects" ON projects;
CREATE POLICY "Users can create their own projects"
ON projects
FOR INSERT
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own projects" ON projects;
CREATE POLICY "Users can update their own projects"
ON projects
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own projects" ON projects;
CREATE POLICY "Users can delete their own projects"
ON projects
FOR DELETE
USING (auth.uid() = user_id);

-- Politiques pour la table project_social_accounts
DROP POLICY IF EXISTS "Users can view their own project accounts" ON project_social_accounts;
CREATE POLICY "Users can view their own project accounts"
ON project_social_accounts
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = project_social_accounts.project_id
    AND projects.user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Users can add accounts to their projects" ON project_social_accounts;
CREATE POLICY "Users can add accounts to their projects"
ON project_social_accounts
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = project_social_accounts.project_id
    AND projects.user_id = auth.uid()
  )
  AND EXISTS (
    SELECT 1 FROM social_connections
    WHERE social_connections.id = project_social_accounts.social_connection_id
    AND social_connections.user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "Users can remove accounts from their projects" ON project_social_accounts;
CREATE POLICY "Users can remove accounts from their projects"
ON project_social_accounts
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM projects
    WHERE projects.id = project_social_accounts.project_id
    AND projects.user_id = auth.uid()
  )
);


-- ============================================================================
-- 6. VUE HELPER : Projects avec leurs comptes
-- ============================================================================

/**
 * Vue qui retourne les projets avec le nombre de comptes associés
 * Facilite l'affichage dans l'UI
 */
CREATE OR REPLACE VIEW projects_with_stats AS
SELECT
  p.id,
  p.user_id,
  p.name,
  p.description,
  p.color,
  p.created_at,
  p.updated_at,
  COUNT(psa.id) AS accounts_count
FROM projects p
LEFT JOIN project_social_accounts psa ON p.id = psa.project_id
GROUP BY p.id, p.user_id, p.name, p.description, p.color, p.created_at, p.updated_at;

COMMENT ON VIEW projects_with_stats IS 'Projets avec statistiques (nombre de comptes)';


-- ============================================================================
-- 7. FONCTION HELPER : Récupérer les comptes d'un projet
-- ============================================================================

/**
 * Récupère tous les comptes sociaux associés à un projet
 *
 * @param p_project_id UUID - ID du projet
 * @returns TABLE - Liste des connexions sociales
 *
 * @example
 * SELECT * FROM get_project_accounts('project-uuid-here');
 */
CREATE OR REPLACE FUNCTION get_project_accounts(p_project_id UUID)
RETURNS TABLE (
  id UUID,
  platform TEXT,
  username TEXT,
  connected BOOLEAN,
  followers_count TEXT,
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
    sc.profile_data,
    sc.last_sync_at,
    sc.created_at
  FROM social_connections sc
  INNER JOIN project_social_accounts psa ON sc.id = psa.social_connection_id
  WHERE psa.project_id = p_project_id
  AND sc.user_id = auth.uid()
  ORDER BY sc.created_at DESC;
END;
$$;

COMMENT ON FUNCTION get_project_accounts IS 'Récupère les comptes sociaux d''un projet';


-- ============================================================================
-- 8. FONCTION HELPER : Ajouter un compte à un projet
-- ============================================================================

/**
 * Ajoute un compte social à un projet
 *
 * @param p_project_id UUID - ID du projet
 * @param p_social_connection_id UUID - ID de la connexion sociale
 * @returns BOOLEAN - Succès de l'opération
 *
 * @example
 * SELECT add_account_to_project('project-uuid', 'connection-uuid');
 */
CREATE OR REPLACE FUNCTION add_account_to_project(
  p_project_id UUID,
  p_social_connection_id UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Vérifier que le projet appartient à l'utilisateur
  IF NOT EXISTS (
    SELECT 1 FROM projects
    WHERE id = p_project_id
    AND user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Project not found or access denied';
  END IF;

  -- Vérifier que le compte social appartient à l'utilisateur
  IF NOT EXISTS (
    SELECT 1 FROM social_connections
    WHERE id = p_social_connection_id
    AND user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Social connection not found or access denied';
  END IF;

  -- Insérer (ou ignorer si déjà existant)
  INSERT INTO project_social_accounts (project_id, social_connection_id)
  VALUES (p_project_id, p_social_connection_id)
  ON CONFLICT (project_id, social_connection_id) DO NOTHING;

  RETURN TRUE;
END;
$$;

COMMENT ON FUNCTION add_account_to_project IS 'Ajoute un compte social à un projet';


-- ============================================================================
-- 9. FONCTION HELPER : Retirer un compte d'un projet
-- ============================================================================

/**
 * Retire un compte social d'un projet
 *
 * @param p_project_id UUID - ID du projet
 * @param p_social_connection_id UUID - ID de la connexion sociale
 * @returns BOOLEAN - Succès de l'opération
 */
CREATE OR REPLACE FUNCTION remove_account_from_project(
  p_project_id UUID,
  p_social_connection_id UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Vérifier que le projet appartient à l'utilisateur
  IF NOT EXISTS (
    SELECT 1 FROM projects
    WHERE id = p_project_id
    AND user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Project not found or access denied';
  END IF;

  -- Supprimer la liaison
  DELETE FROM project_social_accounts
  WHERE project_id = p_project_id
  AND social_connection_id = p_social_connection_id;

  RETURN TRUE;
END;
$$;

COMMENT ON FUNCTION remove_account_from_project IS 'Retire un compte social d''un projet';


-- ============================================================================
-- 10. DONNÉES DE TEST (OPTIONNEL)
-- ============================================================================

/**
 * Décommentez pour créer des projets de test
 *
 * INSERT INTO projects (user_id, name, description, color)
 * SELECT
 *   auth.uid(),
 *   'Projet Test',
 *   'Un projet de démonstration',
 *   '#D4AF37'
 * WHERE auth.uid() IS NOT NULL;
 */


-- ============================================================================
-- FIN DE LA MIGRATION
-- ============================================================================

DO $$
BEGIN
  RAISE NOTICE '✅ Migration 002_create_projects completed successfully';
  RAISE NOTICE 'Tables created: projects, project_social_accounts';
  RAISE NOTICE 'Functions created: get_project_accounts, add_account_to_project, remove_account_from_project';
  RAISE NOTICE 'RLS policies configured for multi-tenant security';
END $$;

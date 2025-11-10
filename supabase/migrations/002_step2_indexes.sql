-- ============================================================================
-- ÉTAPE 2 : Créer les indexes pour la performance
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON projects(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_project_social_accounts_project_id ON project_social_accounts(project_id);
CREATE INDEX IF NOT EXISTS idx_project_social_accounts_social_connection_id ON project_social_accounts(social_connection_id);

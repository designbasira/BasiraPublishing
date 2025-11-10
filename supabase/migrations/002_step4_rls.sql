-- ============================================================================
-- ÉTAPE 4 : Row Level Security (RLS)
-- ============================================================================

-- Activer RLS
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_social_accounts ENABLE ROW LEVEL SECURITY;

-- Politiques pour projects
CREATE POLICY "Users can view their own projects" ON projects FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own projects" ON projects FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own projects" ON projects FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their own projects" ON projects FOR DELETE USING (auth.uid() = user_id);

-- Politiques pour project_social_accounts
CREATE POLICY "Users can view their own project accounts" ON project_social_accounts FOR SELECT USING (
  EXISTS (SELECT 1 FROM projects WHERE projects.id = project_social_accounts.project_id AND projects.user_id = auth.uid())
);

CREATE POLICY "Users can add accounts to their projects" ON project_social_accounts FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM projects WHERE projects.id = project_social_accounts.project_id AND projects.user_id = auth.uid())
  AND EXISTS (SELECT 1 FROM social_connections WHERE social_connections.id = project_social_accounts.social_connection_id AND social_connections.user_id = auth.uid())
);

CREATE POLICY "Users can remove accounts from their projects" ON project_social_accounts FOR DELETE USING (
  EXISTS (SELECT 1 FROM projects WHERE projects.id = project_social_accounts.project_id AND projects.user_id = auth.uid())
);

-- ============================================================================
-- ÉTAPE 1 : Créer les tables projects et project_social_accounts
-- ============================================================================

-- Table projects
CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  color TEXT DEFAULT '#D4AF37',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT projects_name_min_length CHECK (char_length(name) >= 2),
  CONSTRAINT projects_name_max_length CHECK (char_length(name) <= 100),
  CONSTRAINT projects_unique_name_per_user UNIQUE (user_id, name)
);

-- Table project_social_accounts
CREATE TABLE IF NOT EXISTS project_social_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  social_connection_id UUID NOT NULL REFERENCES social_connections(id) ON DELETE CASCADE,
  added_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT project_social_accounts_unique UNIQUE (project_id, social_connection_id)
);

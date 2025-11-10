-- ============================================================================
-- ÉTAPE 6 : Fonctions helper
-- ============================================================================

-- Fonction : get_project_accounts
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
  WHERE psa.project_id = p_project_id AND sc.user_id = auth.uid()
  ORDER BY sc.created_at DESC;
END;
$$;

-- Fonction : add_account_to_project
CREATE OR REPLACE FUNCTION add_account_to_project(p_project_id UUID, p_social_connection_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM projects WHERE id = p_project_id AND user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Project not found or access denied';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM social_connections WHERE id = p_social_connection_id AND user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Social connection not found or access denied';
  END IF;

  INSERT INTO project_social_accounts (project_id, social_connection_id)
  VALUES (p_project_id, p_social_connection_id)
  ON CONFLICT (project_id, social_connection_id) DO NOTHING;

  RETURN TRUE;
END;
$$;

-- Fonction : remove_account_from_project
CREATE OR REPLACE FUNCTION remove_account_from_project(p_project_id UUID, p_social_connection_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM projects WHERE id = p_project_id AND user_id = auth.uid()) THEN
    RAISE EXCEPTION 'Project not found or access denied';
  END IF;

  DELETE FROM project_social_accounts
  WHERE project_id = p_project_id AND social_connection_id = p_social_connection_id;

  RETURN TRUE;
END;
$$;

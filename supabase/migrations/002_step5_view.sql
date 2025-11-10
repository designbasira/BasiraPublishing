-- ============================================================================
-- ÉTAPE 5 : Vue projects_with_stats
-- ============================================================================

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

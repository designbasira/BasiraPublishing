-- Mettre à jour la vue projects_with_stats pour inclure cover_image

-- D'abord, supprimer l'ancienne vue
DROP VIEW IF EXISTS projects_with_stats;

-- Recréer la vue avec la colonne cover_image
CREATE VIEW projects_with_stats AS
SELECT
  p.id,
  p.user_id,
  p.name,
  p.description,
  p.color,
  p.cover_image,  -- Nouvelle colonne ajoutée
  p.created_at,
  p.updated_at,
  COALESCE(COUNT(psa.id), 0)::INTEGER AS accounts_count
FROM projects p
LEFT JOIN project_social_accounts psa ON p.id = psa.project_id
GROUP BY p.id, p.user_id, p.name, p.description, p.color, p.cover_image, p.created_at, p.updated_at;

-- Vérifier que la vue contient bien la colonne
SELECT * FROM projects_with_stats LIMIT 1;

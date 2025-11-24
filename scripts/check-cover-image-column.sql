-- Vérifier si la colonne cover_image existe dans la table projects
SELECT
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_name = 'projects' AND column_name = 'cover_image';

-- Si la colonne n'existe pas, ce query ne retournera aucune ligne
-- Si elle existe, vous verrez: cover_image | text | YES | NULL

-- Migration: Ajouter support images de couverture aux projets
-- Date: 2025-11-24

-- 1. Ajouter la colonne cover_image à la table projects
ALTER TABLE projects ADD COLUMN IF NOT EXISTS cover_image TEXT;

-- 2. Ajouter un commentaire pour documenter la colonne
COMMENT ON COLUMN projects.cover_image IS 'URL of the project cover image stored in Supabase Storage';

-- 3. Vérifier que la colonne a été créée
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'projects' AND column_name = 'cover_image';

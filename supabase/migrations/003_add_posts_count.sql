-- ============================================================================
-- MIGRATION 003: Ajouter la colonne posts_count à social_connections
-- ============================================================================
-- Description: Ajoute le champ posts_count pour stocker le nombre de publications/vidéos
-- Date: 2025-11-13
-- Auteur: BasiraPublishing Team
-- ============================================================================

-- Ajouter la colonne posts_count si elle n'existe pas
ALTER TABLE social_connections
ADD COLUMN IF NOT EXISTS posts_count TEXT DEFAULT '0';

-- Commentaire sur la colonne
COMMENT ON COLUMN social_connections.posts_count IS 'Nombre de publications/vidéos de l''utilisateur sur la plateforme';

-- ============================================================================
-- VERIFICATION
-- ============================================================================
-- Vérifier que la colonne a bien été ajoutée
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_name = 'social_connections'
    AND column_name = 'posts_count'
  ) THEN
    RAISE NOTICE '✅ Column posts_count added successfully to social_connections';
  ELSE
    RAISE EXCEPTION 'Failed to add posts_count column';
  END IF;
END $$;

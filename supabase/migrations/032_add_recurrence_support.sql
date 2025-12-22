-- ========================================
-- Migration 032: Support Récurrence et Batch Scheduling
-- ========================================
-- Description: Ajoute le support pour les publications récurrentes et la planification en batch
-- Date: 2025-12-23
-- Author: Claude Code
-- ========================================

-- ========================================
-- ÉTAPE 1 : Ajouter les colonnes de récurrence
-- ========================================

-- Ajouter les colonnes pour supporter la récurrence
ALTER TABLE scheduled_posts
ADD COLUMN IF NOT EXISTS recurrence_rule JSONB,
ADD COLUMN IF NOT EXISTS parent_post_id UUID REFERENCES scheduled_posts(id) ON DELETE SET NULL,
ADD COLUMN IF NOT EXISTS timezone TEXT DEFAULT 'UTC',
ADD COLUMN IF NOT EXISTS batch_id UUID;

-- Commentaires pour documentation
COMMENT ON COLUMN scheduled_posts.recurrence_rule IS 'Règle de récurrence au format JSONB: {frequency: "daily"|"weekly"|"monthly", interval: number, count?: number, until?: ISO8601, byWeekDay?: string[], byMonthDay?: number[]}';
COMMENT ON COLUMN scheduled_posts.parent_post_id IS 'ID du post parent pour les posts créés par récurrence. NULL si post individuel.';
COMMENT ON COLUMN scheduled_posts.timezone IS 'Timezone de l''utilisateur pour calculer les heures de publication (ex: Europe/Paris, America/New_York)';
COMMENT ON COLUMN scheduled_posts.batch_id IS 'ID du batch pour les publications groupées. Permet de gérer plusieurs posts ensemble.';

-- ========================================
-- ÉTAPE 2 : Créer la table des batches
-- ========================================

CREATE TABLE IF NOT EXISTS scheduled_post_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  post_count INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Commentaires
COMMENT ON TABLE scheduled_post_batches IS 'Groupes de publications planifiées pour gérer plusieurs posts ensemble (ex: campagne, import CSV)';
COMMENT ON COLUMN scheduled_post_batches.name IS 'Nom du batch (ex: "Campagne Noël 2025", "Import CSV 23/12")';
COMMENT ON COLUMN scheduled_post_batches.post_count IS 'Nombre de posts dans ce batch (mis à jour automatiquement)';
COMMENT ON COLUMN scheduled_post_batches.status IS 'Statut du batch: active (en cours), paused (pausé), completed (tous posts publiés), cancelled (annulé)';

-- ========================================
-- ÉTAPE 3 : Créer les indexes pour performance
-- ========================================

-- Index sur parent_post_id pour retrouver rapidement tous les posts d'une série récurrente
CREATE INDEX IF NOT EXISTS idx_scheduled_posts_parent
  ON scheduled_posts(parent_post_id)
  WHERE parent_post_id IS NOT NULL;

-- Index sur recurrence_rule pour identifier rapidement les posts récurrents
CREATE INDEX IF NOT EXISTS idx_scheduled_posts_recurrence
  ON scheduled_posts USING GIN (recurrence_rule)
  WHERE recurrence_rule IS NOT NULL;

-- Index sur batch_id pour retrouver tous les posts d'un batch
CREATE INDEX IF NOT EXISTS idx_scheduled_posts_batch
  ON scheduled_posts(batch_id)
  WHERE batch_id IS NOT NULL;

-- Index sur timezone pour regrouper par timezone lors du processing
CREATE INDEX IF NOT EXISTS idx_scheduled_posts_timezone
  ON scheduled_posts(timezone);

-- Index composite pour le batch processing par utilisateur et projet
CREATE INDEX IF NOT EXISTS idx_scheduled_post_batches_user_project
  ON scheduled_post_batches(user_id, project_id);

-- ========================================
-- ÉTAPE 4 : Triggers pour updated_at
-- ========================================

-- Trigger pour mettre à jour automatiquement updated_at sur scheduled_post_batches
CREATE TRIGGER scheduled_post_batches_updated_at
  BEFORE UPDATE ON scheduled_post_batches
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- ÉTAPE 5 : Row Level Security (RLS)
-- ========================================

-- Activer RLS sur la table batches
ALTER TABLE scheduled_post_batches ENABLE ROW LEVEL SECURITY;

-- Policy SELECT : Les utilisateurs peuvent voir leurs propres batches
CREATE POLICY "Users can view their own batches"
  ON scheduled_post_batches FOR SELECT
  USING (auth.uid() = user_id);

-- Policy INSERT : Les utilisateurs peuvent créer leurs propres batches
CREATE POLICY "Users can create their own batches"
  ON scheduled_post_batches FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy UPDATE : Les utilisateurs peuvent modifier leurs propres batches
CREATE POLICY "Users can update their own batches"
  ON scheduled_post_batches FOR UPDATE
  USING (auth.uid() = user_id);

-- Policy DELETE : Les utilisateurs peuvent supprimer leurs propres batches
CREATE POLICY "Users can delete their own batches"
  ON scheduled_post_batches FOR DELETE
  USING (auth.uid() = user_id);

-- ========================================
-- ÉTAPE 6 : Fonctions Helper
-- ========================================

-- Fonction pour obtenir tous les posts d'une série récurrente
CREATE OR REPLACE FUNCTION get_recurring_series_posts(p_parent_post_id UUID)
RETURNS TABLE (
  id UUID,
  scheduled_at TIMESTAMPTZ,
  status TEXT,
  content TEXT,
  account_ids TEXT[],
  image_urls TEXT[]
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    sp.id,
    sp.scheduled_at,
    sp.status,
    sp.content,
    sp.account_ids,
    sp.image_urls
  FROM scheduled_posts sp
  WHERE sp.parent_post_id = p_parent_post_id
     OR sp.id = p_parent_post_id
  ORDER BY sp.scheduled_at ASC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION get_recurring_series_posts IS 'Retourne tous les posts d''une série récurrente (parent + enfants) triés par date';

-- Fonction pour obtenir tous les posts d'un batch
CREATE OR REPLACE FUNCTION get_batch_posts(p_batch_id UUID)
RETURNS TABLE (
  id UUID,
  scheduled_at TIMESTAMPTZ,
  status TEXT,
  content TEXT,
  account_ids TEXT[],
  created_at TIMESTAMPTZ
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    sp.id,
    sp.scheduled_at,
    sp.status,
    sp.content,
    sp.account_ids,
    sp.created_at
  FROM scheduled_posts sp
  WHERE sp.batch_id = p_batch_id
  ORDER BY sp.scheduled_at ASC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION get_batch_posts IS 'Retourne tous les posts d''un batch triés par date de publication';

-- Fonction pour mettre à jour le compteur de posts d'un batch
CREATE OR REPLACE FUNCTION update_batch_post_count()
RETURNS TRIGGER AS $$
BEGIN
  -- Lors de l'insertion d'un post avec batch_id
  IF (TG_OP = 'INSERT' AND NEW.batch_id IS NOT NULL) THEN
    UPDATE scheduled_post_batches
    SET post_count = post_count + 1,
        updated_at = NOW()
    WHERE id = NEW.batch_id;
    RETURN NEW;
  END IF;

  -- Lors de la suppression d'un post avec batch_id
  IF (TG_OP = 'DELETE' AND OLD.batch_id IS NOT NULL) THEN
    UPDATE scheduled_post_batches
    SET post_count = post_count - 1,
        updated_at = NOW()
    WHERE id = OLD.batch_id;
    RETURN OLD;
  END IF;

  -- Lors de la modification du batch_id
  IF (TG_OP = 'UPDATE') THEN
    -- Décrémenter l'ancien batch
    IF (OLD.batch_id IS NOT NULL AND OLD.batch_id != NEW.batch_id) THEN
      UPDATE scheduled_post_batches
      SET post_count = post_count - 1,
          updated_at = NOW()
      WHERE id = OLD.batch_id;
    END IF;

    -- Incrémenter le nouveau batch
    IF (NEW.batch_id IS NOT NULL AND OLD.batch_id != NEW.batch_id) THEN
      UPDATE scheduled_post_batches
      SET post_count = post_count + 1,
          updated_at = NOW()
      WHERE id = NEW.batch_id;
    END IF;

    RETURN NEW;
  END IF;

  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger pour mettre à jour automatiquement post_count
CREATE TRIGGER update_batch_post_count_trigger
  AFTER INSERT OR UPDATE OR DELETE ON scheduled_posts
  FOR EACH ROW
  EXECUTE FUNCTION update_batch_post_count();

-- Fonction pour annuler tous les posts d'un batch
CREATE OR REPLACE FUNCTION cancel_batch(p_batch_id UUID)
RETURNS INTEGER AS $$
DECLARE
  affected_rows INTEGER;
BEGIN
  -- Mettre à jour le statut du batch
  UPDATE scheduled_post_batches
  SET status = 'cancelled',
      updated_at = NOW()
  WHERE id = p_batch_id;

  -- Annuler tous les posts scheduled du batch
  UPDATE scheduled_posts
  SET status = 'failed',
      error_message = 'Batch annulé par l''utilisateur',
      updated_at = NOW()
  WHERE batch_id = p_batch_id
    AND status = 'scheduled';

  GET DIAGNOSTICS affected_rows = ROW_COUNT;

  RETURN affected_rows;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION cancel_batch IS 'Annule un batch et tous ses posts non encore publiés. Retourne le nombre de posts annulés.';

-- Fonction pour obtenir les statistiques d'un batch
CREATE OR REPLACE FUNCTION get_batch_stats(p_batch_id UUID)
RETURNS TABLE (
  total_posts INTEGER,
  scheduled INTEGER,
  published INTEGER,
  failed INTEGER,
  processing INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*)::INTEGER AS total_posts,
    COUNT(*) FILTER (WHERE status = 'scheduled')::INTEGER AS scheduled,
    COUNT(*) FILTER (WHERE status = 'published')::INTEGER AS published,
    COUNT(*) FILTER (WHERE status = 'failed')::INTEGER AS failed,
    COUNT(*) FILTER (WHERE status = 'publishing')::INTEGER AS processing
  FROM scheduled_posts
  WHERE batch_id = p_batch_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION get_batch_stats IS 'Retourne les statistiques d''un batch (nombre total, scheduled, published, failed, processing)';

-- ========================================
-- ÉTAPE 7 : Validation des données
-- ========================================

-- Fonction de validation du recurrence_rule JSONB
CREATE OR REPLACE FUNCTION validate_recurrence_rule(rule JSONB)
RETURNS BOOLEAN AS $$
BEGIN
  -- Vérifier que frequency est présent et valide
  IF NOT (rule ? 'frequency') THEN
    RETURN FALSE;
  END IF;

  IF NOT (rule->>'frequency' IN ('daily', 'weekly', 'monthly')) THEN
    RETURN FALSE;
  END IF;

  -- Vérifier que interval est un nombre positif
  IF (rule ? 'interval') THEN
    IF NOT ((rule->>'interval')::INTEGER > 0) THEN
      RETURN FALSE;
    END IF;
  END IF;

  -- Vérifier que count est un nombre positif si présent
  IF (rule ? 'count') THEN
    IF NOT ((rule->>'count')::INTEGER > 0) THEN
      RETURN FALSE;
    END IF;
  END IF;

  -- Si la validation passe
  RETURN TRUE;
EXCEPTION
  WHEN OTHERS THEN
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

COMMENT ON FUNCTION validate_recurrence_rule IS 'Valide le format du recurrence_rule JSONB';

-- Contrainte de validation sur recurrence_rule
ALTER TABLE scheduled_posts
  ADD CONSTRAINT valid_recurrence_rule
  CHECK (recurrence_rule IS NULL OR validate_recurrence_rule(recurrence_rule));

-- ========================================
-- ÉTAPE 8 : Vues Helper
-- ========================================

-- Vue pour voir tous les posts récurrents avec leurs informations de série
CREATE OR REPLACE VIEW recurring_posts_view AS
SELECT
  sp.id,
  sp.user_id,
  sp.content,
  sp.scheduled_at,
  sp.status,
  sp.parent_post_id,
  sp.recurrence_rule,
  sp.timezone,
  sp.created_at,
  CASE
    WHEN sp.parent_post_id IS NULL THEN true
    ELSE false
  END AS is_parent,
  (
    SELECT COUNT(*)
    FROM scheduled_posts children
    WHERE children.parent_post_id = COALESCE(sp.parent_post_id, sp.id)
  ) AS series_post_count
FROM scheduled_posts sp
WHERE sp.recurrence_rule IS NOT NULL
   OR sp.parent_post_id IS NOT NULL;

COMMENT ON VIEW recurring_posts_view IS 'Vue des posts récurrents avec informations de série (parent/enfant, nombre de posts dans la série)';

-- Vue pour les statistiques de batch
CREATE OR REPLACE VIEW batch_stats_view AS
SELECT
  b.id AS batch_id,
  b.name,
  b.description,
  b.status AS batch_status,
  b.user_id,
  b.project_id,
  b.post_count,
  b.created_at,
  COUNT(sp.id) AS actual_post_count,
  COUNT(sp.id) FILTER (WHERE sp.status = 'scheduled') AS scheduled_count,
  COUNT(sp.id) FILTER (WHERE sp.status = 'published') AS published_count,
  COUNT(sp.id) FILTER (WHERE sp.status = 'failed') AS failed_count,
  COUNT(sp.id) FILTER (WHERE sp.status = 'publishing') AS processing_count,
  MIN(sp.scheduled_at) AS first_post_date,
  MAX(sp.scheduled_at) AS last_post_date
FROM scheduled_post_batches b
LEFT JOIN scheduled_posts sp ON sp.batch_id = b.id
GROUP BY b.id, b.name, b.description, b.status, b.user_id, b.project_id, b.post_count, b.created_at;

COMMENT ON VIEW batch_stats_view IS 'Vue des statistiques de batch avec compteurs de statuts et dates de première/dernière publication';

-- ========================================
-- ÉTAPE 10 : Vérification finale
-- ========================================

-- Vérifier que les colonnes ont été ajoutées
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_name = 'scheduled_posts'
      AND column_name = 'recurrence_rule'
  ) THEN
    RAISE EXCEPTION 'Column recurrence_rule not added to scheduled_posts';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_name = 'scheduled_posts'
      AND column_name = 'parent_post_id'
  ) THEN
    RAISE EXCEPTION 'Column parent_post_id not added to scheduled_posts';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_name = 'scheduled_posts'
      AND column_name = 'timezone'
  ) THEN
    RAISE EXCEPTION 'Column timezone not added to scheduled_posts';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_name = 'scheduled_posts'
      AND column_name = 'batch_id'
  ) THEN
    RAISE EXCEPTION 'Column batch_id not added to scheduled_posts';
  END IF;
END $$;

-- Vérifier que la table batches a été créée
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.tables
    WHERE table_name = 'scheduled_post_batches'
  ) THEN
    RAISE EXCEPTION 'Table scheduled_post_batches not created';
  END IF;
END $$;

-- Afficher le résumé
SELECT
  'Migration 032 appliquée avec succès' AS status,
  COUNT(*) FILTER (WHERE table_name = 'scheduled_post_batches') AS new_tables,
  COUNT(*) FILTER (WHERE table_name = 'scheduled_posts') AS modified_tables,
  (SELECT COUNT(*) FROM pg_indexes WHERE tablename IN ('scheduled_posts', 'scheduled_post_batches')) AS total_indexes
FROM information_schema.tables
WHERE table_name IN ('scheduled_posts', 'scheduled_post_batches');

-- Message de confirmation
SELECT '✅ Support récurrence et batch scheduling activé' AS message;

-- Afficher les nouvelles fonctionnalités disponibles
SELECT
  'Nouvelles fonctionnalités' AS categorie,
  unnest(ARRAY[
    '✅ Publications récurrentes (daily, weekly, monthly)',
    '✅ Gestion de séries de posts (parent/enfants)',
    '✅ Support timezone utilisateur',
    '✅ Batch scheduling (groupes de publications)',
    '✅ Fonctions helper SQL (get_recurring_series_posts, get_batch_posts)',
    '✅ Statistiques de batch (get_batch_stats)',
    '✅ Annulation de batch (cancel_batch)',
    '✅ Vues analytics (recurring_posts_view, batch_stats_view)',
    '✅ Validation automatique recurrence_rule',
    '✅ Compteur automatique post_count dans batches'
  ]) AS fonctionnalite;

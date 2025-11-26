-- ========================================
-- Migration: Configuration des Cron Jobs Supabase
-- ========================================

-- Activer l'extension pg_cron si pas déjà fait
-- NOTE: Cette extension doit être activée depuis le Dashboard Supabase
-- Database -> Extensions -> pg_cron

-- Activer l'extension pg_net pour les appels HTTP
-- NOTE: Cette extension doit être activée depuis le Dashboard Supabase
-- Database -> Extensions -> pg_net

-- Ajouter la colonne published_at si elle n'existe pas
ALTER TABLE scheduled_posts
ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ;

-- Mettre à jour les valeurs de status pour correspondre au nouveau schema
-- 'scheduled' -> 'pending' pour cohérence avec l'Edge Function
UPDATE scheduled_posts
SET status = 'pending'
WHERE status = 'scheduled';

-- Mettre à jour la contrainte de status
ALTER TABLE scheduled_posts
DROP CONSTRAINT IF EXISTS scheduled_posts_status_check;

ALTER TABLE scheduled_posts
ADD CONSTRAINT scheduled_posts_status_check
CHECK (status IN ('pending', 'processing', 'published', 'failed', 'cancelled'));

-- ========================================
-- Fonction pour appeler l'Edge Function schedule-processor
-- ========================================

-- Cette fonction sera appelée par le cron job
CREATE OR REPLACE FUNCTION invoke_schedule_processor()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  supabase_url TEXT;
  service_role_key TEXT;
  response_status INT;
BEGIN
  -- Récupérer l'URL Supabase depuis les variables d'environnement
  -- Ces valeurs doivent être configurées dans Supabase Vault
  supabase_url := current_setting('app.settings.supabase_url', true);
  service_role_key := current_setting('app.settings.service_role_key', true);

  -- Si les settings ne sont pas configurés, utiliser les valeurs par défaut
  IF supabase_url IS NULL THEN
    -- Fallback: l'URL sera configurée lors du déploiement
    RAISE NOTICE 'Supabase URL not configured. Please set app.settings.supabase_url';
    RETURN;
  END IF;

  -- Appeler l'Edge Function via pg_net (si disponible)
  -- Note: pg_net doit être activé dans le Dashboard Supabase
  PERFORM net.http_post(
    url := supabase_url || '/functions/v1/schedule-processor',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || service_role_key
    ),
    body := '{}'::jsonb
  );

EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Error invoking schedule-processor: %', SQLERRM;
END;
$$;

-- ========================================
-- Configuration du Cron Job
-- ========================================

-- Supprimer le job existant s'il existe
SELECT cron.unschedule('process-scheduled-posts')
WHERE EXISTS (
  SELECT 1 FROM cron.job WHERE jobname = 'process-scheduled-posts'
);

-- Créer le cron job pour exécuter toutes les minutes
-- Note: Nécessite que pg_cron soit activé
SELECT cron.schedule(
  'process-scheduled-posts',           -- Nom du job
  '* * * * *',                         -- Toutes les minutes
  $$SELECT invoke_schedule_processor()$$
);

-- ========================================
-- Alternative: Trigger-based approach
-- ========================================

-- Si pg_cron n'est pas disponible, on peut utiliser un trigger
-- qui sera déclenché lorsqu'une publication arrive à échéance

CREATE OR REPLACE FUNCTION check_scheduled_posts_on_insert()
RETURNS TRIGGER AS $$
BEGIN
  -- Log pour debugging
  RAISE NOTICE 'New scheduled post created: % at %', NEW.id, NEW.scheduled_at;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Créer le trigger (optionnel, pour logging)
DROP TRIGGER IF EXISTS trigger_log_scheduled_post ON scheduled_posts;
CREATE TRIGGER trigger_log_scheduled_post
  AFTER INSERT ON scheduled_posts
  FOR EACH ROW
  EXECUTE FUNCTION check_scheduled_posts_on_insert();

-- ========================================
-- Index additionnels pour les performances
-- ========================================

-- Index pour trouver rapidement les posts en attente
CREATE INDEX IF NOT EXISTS idx_scheduled_posts_pending
ON scheduled_posts(scheduled_at)
WHERE status = 'pending';

-- Index pour les requêtes de l'Edge Function
CREATE INDEX IF NOT EXISTS idx_scheduled_posts_due
ON scheduled_posts(status, scheduled_at)
WHERE status = 'pending';

-- ========================================
-- Vue pour monitoring
-- ========================================

CREATE OR REPLACE VIEW scheduled_posts_stats AS
SELECT
  user_id,
  status,
  COUNT(*) as count,
  MIN(scheduled_at) as earliest,
  MAX(scheduled_at) as latest
FROM scheduled_posts
GROUP BY user_id, status;

-- ========================================
-- Vérification
-- ========================================

SELECT 'Cron Jobs configurés avec succès' AS status;
SELECT 'IMPORTANT: Activez pg_cron et pg_net dans le Dashboard Supabase' AS reminder;

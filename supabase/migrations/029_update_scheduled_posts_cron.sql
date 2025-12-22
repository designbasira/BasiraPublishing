-- ========================================
-- Migration: Mettre à jour le cron job pour process-scheduled-posts
-- ========================================

-- Note importante: Le status a été changé de 'pending' à 'scheduled' dans la table
-- Cette migration remet 'scheduled' comme statut par défaut

-- Réinitialiser la contrainte de status avec 'scheduled' comme valeur initiale
ALTER TABLE scheduled_posts
DROP CONSTRAINT IF EXISTS scheduled_posts_status_check;

ALTER TABLE scheduled_posts
ADD CONSTRAINT scheduled_posts_status_check
CHECK (status IN ('scheduled', 'processing', 'publishing', 'published', 'failed', 'cancelled'));

-- Remettre les posts 'pending' en 'scheduled'
UPDATE scheduled_posts
SET status = 'scheduled'
WHERE status = 'pending';

-- ========================================
-- Mise à jour de la fonction pour appeler la nouvelle Edge Function
-- ========================================

CREATE OR REPLACE FUNCTION invoke_process_scheduled_posts()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  supabase_url TEXT := 'https://cyyahmwjvfnyqjbekaom.supabase.co';
  service_role_key TEXT;
BEGIN
  -- Récupérer la clé service_role depuis les secrets Supabase
  -- Note: Cette clé doit être configurée dans Supabase Vault ou les settings
  service_role_key := current_setting('app.settings.service_role_key', true);

  -- Si la clé n'est pas configurée, log et sortir
  IF service_role_key IS NULL THEN
    RAISE NOTICE 'Service role key not configured in app.settings.service_role_key';
    RETURN;
  END IF;

  -- Appeler l'Edge Function via pg_net
  PERFORM net.http_post(
    url := supabase_url || '/functions/v1/process-scheduled-posts',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || service_role_key
    ),
    body := '{}'::jsonb
  );

EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Error invoking process-scheduled-posts: %', SQLERRM;
END;
$$;

-- ========================================
-- Reconfigurer le cron job
-- ========================================

-- Supprimer l'ancien job s'il existe
DO $$
BEGIN
  PERFORM cron.unschedule('process-scheduled-posts');
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Job process-scheduled-posts did not exist';
END;
$$;

-- Créer le nouveau cron job - toutes les minutes
SELECT cron.schedule(
  'process-scheduled-posts',
  '* * * * *',
  $$SELECT invoke_process_scheduled_posts()$$
);

-- ========================================
-- Index optimisé pour les requêtes du cron
-- ========================================

DROP INDEX IF EXISTS idx_scheduled_posts_due;
CREATE INDEX idx_scheduled_posts_due
ON scheduled_posts(scheduled_at)
WHERE status = 'scheduled';

SELECT 'Cron job mis à jour pour process-scheduled-posts' AS status;

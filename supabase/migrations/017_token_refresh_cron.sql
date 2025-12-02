-- ========================================
-- Migration: Cron Job pour rafraîchissement automatique des tokens
-- ========================================

-- Ce cron job appelle l'Edge Function refresh-tokens toutes les 30 minutes
-- Les tokens sont rafraîchis automatiquement AVANT expiration
-- Le client ne voit jamais "tokens expirés"

-- ========================================
-- Fonction pour appeler l'Edge Function refresh-tokens
-- ========================================

CREATE OR REPLACE FUNCTION invoke_token_refresh()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  project_url TEXT := 'https://cyyahmwjvfnyqjbekaom.supabase.co';
  response RECORD;
BEGIN
  -- Appeler l'Edge Function via pg_net
  PERFORM net.http_post(
    url := project_url || '/functions/v1/refresh-tokens',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || current_setting('supabase.service_role_key', true)
    ),
    body := jsonb_build_object('force', false)
  );

  RAISE NOTICE '[Token Refresh] Cron job executed at %', NOW();

EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE '[Token Refresh] Error: %', SQLERRM;
END;
$$;

-- ========================================
-- Configuration du Cron Job
-- ========================================

-- Supprimer le job existant s'il existe
DO $$
BEGIN
  PERFORM cron.unschedule('refresh-oauth-tokens');
EXCEPTION WHEN OTHERS THEN
  -- Le job n'existe pas encore, c'est normal
  NULL;
END;
$$;

-- Créer le cron job pour exécuter toutes les 30 minutes
-- Cela rafraîchit les tokens AVANT qu'ils n'expirent (buffer de 5 min dans le code)
SELECT cron.schedule(
  'refresh-oauth-tokens',           -- Nom du job
  '*/30 * * * *',                   -- Toutes les 30 minutes
  $$SELECT invoke_token_refresh()$$
);

-- ========================================
-- Vérification
-- ========================================

SELECT 'Token refresh cron job créé avec succès' AS status;
SELECT 'Les tokens seront rafraîchis automatiquement toutes les 30 minutes' AS info;

-- ========================================
-- Migration: Ajouter politique service_role pour scheduled_posts
-- Et ajouter les statuts manquants
-- ========================================

-- Mettre à jour la contrainte de statut pour inclure 'processing'
ALTER TABLE scheduled_posts DROP CONSTRAINT IF EXISTS scheduled_posts_status_check;
ALTER TABLE scheduled_posts ADD CONSTRAINT scheduled_posts_status_check
  CHECK (status IN ('scheduled', 'processing', 'publishing', 'published', 'failed', 'cancelled'));

-- Ajouter une colonne published_at si elle n'existe pas
ALTER TABLE scheduled_posts ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ;

-- Politique RLS pour service_role (pour le cron job)
-- Le service_role peut lire et modifier tous les posts programmés
CREATE POLICY "Service role can manage all scheduled posts"
  ON scheduled_posts FOR ALL
  USING (current_setting('request.jwt.claims', true)::json->>'role' = 'service_role')
  WITH CHECK (current_setting('request.jwt.claims', true)::json->>'role' = 'service_role');

-- Index pour optimiser la requête du cron job
CREATE INDEX IF NOT EXISTS idx_scheduled_posts_due
  ON scheduled_posts(status, scheduled_at)
  WHERE status = 'scheduled';

SELECT 'Politique service_role et statut processing ajoutés' AS status;

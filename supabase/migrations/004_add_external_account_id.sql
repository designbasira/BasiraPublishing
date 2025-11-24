-- Migration: Ajout de external_account_id pour supporter plusieurs comptes par plateforme
-- Date: 2025-11-25
-- Description: Permet d'avoir plusieurs comptes d'une même plateforme (ex: 2 chaînes YouTube)

-- Étape 0: Cleanup - Supprimer les anciennes contraintes et indexes
DO $$
BEGIN
    -- Supprimer l'ancienne contrainte sur platform seul
    IF EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'social_connections_platform_key'
    ) THEN
        ALTER TABLE social_connections DROP CONSTRAINT social_connections_platform_key CASCADE;
    END IF;

    -- Supprimer l'ancienne contrainte unique_per_account si elle existe
    IF EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'social_connections_unique_per_account'
    ) THEN
        ALTER TABLE social_connections DROP CONSTRAINT social_connections_unique_per_account CASCADE;
    END IF;

    -- IMPORTANT: Supprimer la contrainte unique_user_platform qui bloque tout
    IF EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'unique_user_platform'
    ) THEN
        ALTER TABLE social_connections DROP CONSTRAINT unique_user_platform CASCADE;
    END IF;
END $$;

-- Supprimer les anciens indexes s'ils existent
DROP INDEX IF EXISTS social_connections_unique_per_username CASCADE;
DROP INDEX IF EXISTS idx_social_connections_external_id CASCADE;
DROP INDEX IF EXISTS idx_social_connections_user_platform CASCADE;

-- Étape 1: Ajouter la colonne external_account_id
ALTER TABLE social_connections
ADD COLUMN IF NOT EXISTS external_account_id TEXT;

-- Étape 4: Créer une contrainte unique PARTIELLE qui ignore les NULL
-- Cela permet d'avoir plusieurs comptes sans external_account_id (pour compatibilité)
-- et plusieurs comptes d'une même plateforme avec des IDs externes différents
CREATE UNIQUE INDEX IF NOT EXISTS social_connections_unique_per_account
ON social_connections(user_id, platform, external_account_id)
WHERE external_account_id IS NOT NULL;

-- Étape 5: Pour les comptes sans external_account_id, on utilise username comme fallback
CREATE UNIQUE INDEX IF NOT EXISTS social_connections_unique_per_username
ON social_connections(user_id, platform, username)
WHERE external_account_id IS NULL;

-- Étape 6: Créer des index pour améliorer les performances des requêtes
CREATE INDEX IF NOT EXISTS idx_social_connections_external_id
ON social_connections(external_account_id)
WHERE external_account_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_social_connections_user_platform
ON social_connections(user_id, platform);

-- Note: Les comptes existants auront external_account_id = NULL
-- Ils seront mis à jour lors de la prochaine connexion OAuth

-- Migration: Ajout de external_account_id pour supporter plusieurs comptes par plateforme
-- Date: 2025-11-25
-- Description: Permet d'avoir plusieurs comptes d'une même plateforme (ex: 2 chaînes YouTube)

-- Étape 1: Ajouter la colonne external_account_id
ALTER TABLE social_connections
ADD COLUMN IF NOT EXISTS external_account_id TEXT;

-- Étape 2: Supprimer l'ancienne contrainte unique sur platform seul (si elle existe)
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'social_connections_platform_key'
    ) THEN
        ALTER TABLE social_connections DROP CONSTRAINT social_connections_platform_key;
    END IF;
END $$;

-- Étape 3: Supprimer l'ancienne contrainte si elle existe
ALTER TABLE social_connections
DROP CONSTRAINT IF EXISTS social_connections_unique_per_account;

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

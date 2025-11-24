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

-- Étape 3: Créer une nouvelle contrainte unique sur (user_id, platform, external_account_id)
-- Cela permet d'avoir plusieurs comptes d'une même plateforme avec des IDs externes différents
ALTER TABLE social_connections
DROP CONSTRAINT IF EXISTS social_connections_unique_per_account;

ALTER TABLE social_connections
ADD CONSTRAINT social_connections_unique_per_account
UNIQUE (user_id, platform, external_account_id);

-- Étape 4: Créer un index pour améliorer les performances des requêtes
CREATE INDEX IF NOT EXISTS idx_social_connections_external_id
ON social_connections(external_account_id);

CREATE INDEX IF NOT EXISTS idx_social_connections_user_platform
ON social_connections(user_id, platform);

-- Note: Les comptes existants auront external_account_id = NULL
-- Ils seront mis à jour lors de la prochaine connexion OAuth

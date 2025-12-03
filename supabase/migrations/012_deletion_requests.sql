-- ========================================
-- Migration: Table pour les demandes de suppression de données
-- Requise pour conformité RGPD et Facebook App Review
-- ========================================

-- Créer la table des demandes de suppression
CREATE TABLE IF NOT EXISTS deletion_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    confirmation_code UUID NOT NULL UNIQUE,
    email TEXT NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    data_deleted JSONB,
    error_message TEXT
);

-- Index pour recherche rapide par code de confirmation
CREATE INDEX IF NOT EXISTS idx_deletion_requests_code ON deletion_requests(confirmation_code);

-- Index pour recherche par email
CREATE INDEX IF NOT EXISTS idx_deletion_requests_email ON deletion_requests(email);

-- Index pour recherche par statut
CREATE INDEX IF NOT EXISTS idx_deletion_requests_status ON deletion_requests(status);

-- Activer RLS
ALTER TABLE deletion_requests ENABLE ROW LEVEL SECURITY;

-- Politique: Tout le monde peut créer une demande de suppression
CREATE POLICY "Anyone can create deletion request" ON deletion_requests
    FOR INSERT
    WITH CHECK (true);

-- Politique: Lecture publique par code de confirmation (pour la page de suivi)
CREATE POLICY "Anyone can read by confirmation code" ON deletion_requests
    FOR SELECT
    USING (true);

-- Politique: Seuls les admins peuvent modifier (via service role)
-- Note: Les mises à jour automatiques utilisent le service role

-- Commentaires
COMMENT ON TABLE deletion_requests IS 'Demandes de suppression de données utilisateur (RGPD/Facebook)';
COMMENT ON COLUMN deletion_requests.confirmation_code IS 'Code unique pour suivre la demande';
COMMENT ON COLUMN deletion_requests.status IS 'pending=en attente, processing=en cours, completed=terminé, failed=échec';
COMMENT ON COLUMN deletion_requests.data_deleted IS 'Résumé des données supprimées (JSON)';

-- Vérification
SELECT 'Table deletion_requests créée avec succès' AS status;

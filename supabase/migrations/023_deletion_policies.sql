-- ========================================
-- Migration: Politiques de suppression pour RGPD
-- Permet la suppression des données utilisateur via la page de suppression
-- ========================================

-- Politique pour permettre la mise à jour des demandes de suppression
CREATE POLICY "Anyone can update deletion request status" ON deletion_requests
    FOR UPDATE
    USING (true)
    WITH CHECK (true);

-- Vérification
SELECT 'Politiques de suppression créées avec succès' AS status;

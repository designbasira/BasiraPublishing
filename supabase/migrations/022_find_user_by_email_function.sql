-- ========================================
-- Migration: Fonction pour trouver un utilisateur par email
-- Nécessaire pour la suppression de données RGPD
-- ========================================

-- Fonction sécurisée pour trouver un user_id par email
-- Note: Cette fonction utilise SECURITY DEFINER pour accéder à auth.users
CREATE OR REPLACE FUNCTION find_user_id_by_email(target_email TEXT)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    found_user_id UUID;
BEGIN
    -- Chercher dans auth.users
    SELECT id INTO found_user_id
    FROM auth.users
    WHERE email = LOWER(target_email)
    LIMIT 1;

    RETURN found_user_id;
END;
$$;

-- Accorder l'accès à la fonction pour les utilisateurs anonymes (pour la page de suppression publique)
GRANT EXECUTE ON FUNCTION find_user_id_by_email(TEXT) TO anon;
GRANT EXECUTE ON FUNCTION find_user_id_by_email(TEXT) TO authenticated;

-- Commentaire
COMMENT ON FUNCTION find_user_id_by_email IS 'Trouve le user_id à partir d''un email - utilisé pour les demandes de suppression RGPD';

-- Vérification
SELECT 'Fonction find_user_id_by_email créée avec succès' AS status;

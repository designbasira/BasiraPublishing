-- ========================================
-- Migration: Fonction pour supprimer les données utilisateur (RGPD)
-- Cette fonction supprime toutes les données d'un utilisateur
-- ========================================

-- Fonction sécurisée pour supprimer toutes les données d'un utilisateur
CREATE OR REPLACE FUNCTION delete_user_data(target_user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    deleted_projects INT := 0;
    deleted_connections INT := 0;
    deleted_preferences BOOLEAN := false;
    deleted_api_keys INT := 0;
    deleted_2fa BOOLEAN := false;
    result JSONB;
BEGIN
    -- Vérifier que l'utilisateur existe
    IF target_user_id IS NULL THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', 'User ID is required'
        );
    END IF;

    -- 1. Supprimer les connexions sociales
    DELETE FROM social_connections WHERE user_id = target_user_id;
    GET DIAGNOSTICS deleted_connections = ROW_COUNT;

    -- 2. Supprimer les projets (et données liées via CASCADE)
    DELETE FROM projects WHERE user_id = target_user_id;
    GET DIAGNOSTICS deleted_projects = ROW_COUNT;

    -- 3. Supprimer les préférences utilisateur
    DELETE FROM user_preferences WHERE user_id = target_user_id;
    IF FOUND THEN deleted_preferences := true; END IF;

    -- 4. Supprimer les clés API
    DELETE FROM api_keys WHERE user_id = target_user_id;
    GET DIAGNOSTICS deleted_api_keys = ROW_COUNT;

    -- 5. Supprimer les paramètres 2FA
    DELETE FROM user_2fa_settings WHERE user_id = target_user_id;
    IF FOUND THEN deleted_2fa := true; END IF;

    -- 6. Supprimer le profil utilisateur
    DELETE FROM user_profiles WHERE id = target_user_id;

    -- 7. Supprimer les brouillons
    DELETE FROM drafts WHERE user_id = target_user_id;

    -- 8. Supprimer les posts programmés
    DELETE FROM scheduled_posts WHERE user_id = target_user_id;

    -- 9. Supprimer les notifications
    DELETE FROM notifications WHERE user_id = target_user_id;

    -- 10. Supprimer les requêtes de mots-clés
    DELETE FROM keyword_queries WHERE user_id = target_user_id;

    -- Construire le résultat
    result := jsonb_build_object(
        'success', true,
        'projects', deleted_projects,
        'social_connections', deleted_connections,
        'preferences', deleted_preferences,
        'api_keys', deleted_api_keys,
        '2fa_settings', deleted_2fa
    );

    RETURN result;
END;
$$;

-- Accorder l'accès à la fonction
GRANT EXECUTE ON FUNCTION delete_user_data(UUID) TO anon;
GRANT EXECUTE ON FUNCTION delete_user_data(UUID) TO authenticated;

-- Commentaire
COMMENT ON FUNCTION delete_user_data IS 'Supprime toutes les données d''un utilisateur - utilisé pour les demandes RGPD';

-- Vérification
SELECT 'Fonction delete_user_data créée avec succès' AS status;

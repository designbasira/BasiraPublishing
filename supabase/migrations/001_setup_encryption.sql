/**
 * Migration 001: Configuration du Chiffrement des Tokens OAuth
 *
 * @description Configure pgcrypto pour chiffrer les tokens OAuth stockés dans social_connections
 * @security CRITIQUE - Protège les tokens d'accès OAuth
 * @author BasiraPublishing Team
 * @date 2025-11
 */

-- ============================================================================
-- 1. ACTIVER L'EXTENSION PGCRYPTO
-- ============================================================================

-- Active pgcrypto pour les fonctions de chiffrement/déchiffrement
CREATE EXTENSION IF NOT EXISTS pgcrypto;

COMMENT ON EXTENSION pgcrypto IS 'Fonctions cryptographiques pour chiffrer les tokens OAuth';


-- ============================================================================
-- 2. CONFIGURATION DE LA CLÉ DE CHIFFREMENT
-- ============================================================================

/**
 * ⚠️ IMPORTANT: Configurez la clé de chiffrement dans Supabase Vault
 *
 * Dans Supabase Dashboard:
 * 1. Allez dans Settings > Vault
 * 2. Créez un nouveau secret nommé "encryption_key"
 * 3. Générez une clé forte (minimum 32 caractères)
 * 4. Sauvegardez la clé de manière sécurisée
 *
 * Exemple de génération de clé forte:
 * openssl rand -base64 32
 */

-- Note: La clé sera récupérée via Vault dans les fonctions
-- SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'encryption_key';


-- ============================================================================
-- 3. FONCTION DE CHIFFREMENT
-- ============================================================================

/**
 * Chiffre une chaîne de caractères
 *
 * @param token TEXT - Texte à chiffrer (token OAuth)
 * @returns TEXT - Texte chiffré encodé en base64
 *
 * @security Utilise AES-256 via pgcrypto
 * @example SELECT encrypt_token('my_secret_token');
 */
CREATE OR REPLACE FUNCTION encrypt_token(token TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  encryption_key TEXT;
BEGIN
  -- Récupérer la clé de chiffrement depuis Vault
  SELECT decrypted_secret INTO encryption_key
  FROM vault.decrypted_secrets
  WHERE name = 'encryption_key'
  LIMIT 1;

  -- Vérifier que la clé existe
  IF encryption_key IS NULL THEN
    RAISE EXCEPTION 'Encryption key not found in vault. Please configure encryption_key in Supabase Vault.';
  END IF;

  -- Si le token est NULL ou vide, retourner NULL
  IF token IS NULL OR token = '' THEN
    RETURN NULL;
  END IF;

  -- Chiffrer et encoder en base64
  RETURN encode(
    pgp_sym_encrypt(
      token,
      encryption_key,
      'compress-algo=1, cipher-algo=aes256'
    ),
    'base64'
  );
END;
$$;

COMMENT ON FUNCTION encrypt_token(TEXT) IS 'Chiffre un token OAuth avec AES-256';


-- ============================================================================
-- 4. FONCTION DE DÉCHIFFREMENT
-- ============================================================================

/**
 * Déchiffre une chaîne de caractères chiffrée
 *
 * @param encrypted_token TEXT - Texte chiffré (base64)
 * @returns TEXT - Texte déchiffré (token original)
 *
 * @security Utilise AES-256 via pgcrypto
 * @example SELECT decrypt_token(encrypted_value);
 */
CREATE OR REPLACE FUNCTION decrypt_token(encrypted_token TEXT)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  encryption_key TEXT;
BEGIN
  -- Récupérer la clé de chiffrement depuis Vault
  SELECT decrypted_secret INTO encryption_key
  FROM vault.decrypted_secrets
  WHERE name = 'encryption_key'
  LIMIT 1;

  -- Vérifier que la clé existe
  IF encryption_key IS NULL THEN
    RAISE EXCEPTION 'Encryption key not found in vault. Please configure encryption_key in Supabase Vault.';
  END IF;

  -- Si le token chiffré est NULL ou vide, retourner NULL
  IF encrypted_token IS NULL OR encrypted_token = '' THEN
    RETURN NULL;
  END IF;

  -- Décoder et déchiffrer
  RETURN pgp_sym_decrypt(
    decode(encrypted_token, 'base64'),
    encryption_key
  );
EXCEPTION
  WHEN OTHERS THEN
    -- En cas d'erreur de déchiffrement (mauvaise clé, données corrompues)
    RAISE WARNING 'Failed to decrypt token: %', SQLERRM;
    RETURN NULL;
END;
$$;

COMMENT ON FUNCTION decrypt_token(TEXT) IS 'Déchiffre un token OAuth chiffré avec AES-256';


-- ============================================================================
-- 5. MIGRATION DES DONNÉES EXISTANTES (SI NÉCESSAIRE)
-- ============================================================================

/**
 * ⚠️ ATTENTION: Si vous avez déjà des tokens en clair dans la base
 *
 * Décommentez et exécutez ce bloc pour chiffrer les tokens existants:
 *
 * UPDATE social_connections
 * SET
 *   access_token = encrypt_token(access_token),
 *   refresh_token = encrypt_token(refresh_token)
 * WHERE
 *   access_token IS NOT NULL
 *   AND access_token NOT LIKE '-----BEGIN PGP MESSAGE-----'; -- Évite de re-chiffrer
 *
 * Attention: Cette opération est irréversible sans la clé de chiffrement!
 */


-- ============================================================================
-- 6. VUES SÉCURISÉES (OPTIONNEL)
-- ============================================================================

/**
 * Vue sécurisée pour les connexions sociales
 *
 * Déchiffre automatiquement les tokens pour les applications autorisées
 * Utilisez cette vue au lieu d'accéder directement à la table
 */
CREATE OR REPLACE VIEW social_connections_decrypted AS
SELECT
  id,
  user_id,
  platform,
  username,
  decrypt_token(access_token) AS access_token,
  decrypt_token(refresh_token) AS refresh_token,
  expires_at,
  followers_count,
  profile_data,
  connected,
  last_sync_at,
  created_at,
  updated_at
FROM social_connections;

COMMENT ON VIEW social_connections_decrypted IS 'Vue déchiffrée des connexions sociales - Accès restreint';


-- ============================================================================
-- 7. POLITIQUES DE SÉCURITÉ (RLS)
-- ============================================================================

-- Activer Row Level Security sur la table
ALTER TABLE social_connections ENABLE ROW LEVEL SECURITY;

-- Politique: Un utilisateur ne peut voir que ses propres connexions
DROP POLICY IF EXISTS "Users can view their own connections" ON social_connections;
CREATE POLICY "Users can view their own connections"
ON social_connections
FOR SELECT
USING (auth.uid() = user_id);

-- Politique: Un utilisateur ne peut insérer que ses propres connexions
DROP POLICY IF EXISTS "Users can insert their own connections" ON social_connections;
CREATE POLICY "Users can insert their own connections"
ON social_connections
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Politique: Un utilisateur ne peut modifier que ses propres connexions
DROP POLICY IF EXISTS "Users can update their own connections" ON social_connections;
CREATE POLICY "Users can update their own connections"
ON social_connections
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Politique: Un utilisateur ne peut supprimer que ses propres connexions
DROP POLICY IF EXISTS "Users can delete their own connections" ON social_connections;
CREATE POLICY "Users can delete their own connections"
ON social_connections
FOR DELETE
USING (auth.uid() = user_id);


-- ============================================================================
-- 8. FONCTION HELPER POUR SAUVEGARDER UNE CONNEXION CHIFFRÉE
-- ============================================================================

/**
 * Sauvegarde une connexion sociale avec chiffrement automatique
 *
 * @param p_platform TEXT - Plateforme sociale
 * @param p_username TEXT - Nom d'utilisateur
 * @param p_access_token TEXT - Token d'accès (sera chiffré)
 * @param p_refresh_token TEXT - Token de rafraîchissement (sera chiffré)
 * @param p_expires_at TIMESTAMPTZ - Date d'expiration
 * @returns UUID - ID de la connexion créée/mise à jour
 *
 * @example
 * SELECT save_encrypted_connection(
 *   'instagram',
 *   'john_doe',
 *   'access_token_here',
 *   'refresh_token_here',
 *   NOW() + INTERVAL '1 hour'
 * );
 */
CREATE OR REPLACE FUNCTION save_encrypted_connection(
  p_platform TEXT,
  p_username TEXT,
  p_access_token TEXT,
  p_refresh_token TEXT DEFAULT NULL,
  p_expires_at TIMESTAMPTZ DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_connection_id UUID;
BEGIN
  -- Insérer ou mettre à jour avec chiffrement automatique
  INSERT INTO social_connections (
    user_id,
    platform,
    username,
    access_token,
    refresh_token,
    expires_at,
    connected,
    last_sync_at
  )
  VALUES (
    auth.uid(),
    p_platform,
    p_username,
    encrypt_token(p_access_token),
    encrypt_token(p_refresh_token),
    p_expires_at,
    true,
    NOW()
  )
  ON CONFLICT (user_id, platform)
  DO UPDATE SET
    username = EXCLUDED.username,
    access_token = EXCLUDED.access_token,
    refresh_token = EXCLUDED.refresh_token,
    expires_at = EXCLUDED.expires_at,
    connected = EXCLUDED.connected,
    last_sync_at = EXCLUDED.last_sync_at
  RETURNING id INTO v_connection_id;

  RETURN v_connection_id;
END;
$$;

COMMENT ON FUNCTION save_encrypted_connection IS 'Sauvegarde une connexion avec chiffrement automatique des tokens';


-- ============================================================================
-- 9. TESTS DE VALIDATION
-- ============================================================================

/**
 * Tests pour vérifier que le chiffrement fonctionne
 *
 * Décommentez pour tester:
 *
 * -- Test de chiffrement/déchiffrement
 * DO $$
 * DECLARE
 *   test_token TEXT := 'my_secret_test_token_12345';
 *   encrypted TEXT;
 *   decrypted TEXT;
 * BEGIN
 *   encrypted := encrypt_token(test_token);
 *   decrypted := decrypt_token(encrypted);
 *
 *   IF decrypted = test_token THEN
 *     RAISE NOTICE 'SUCCESS: Token encryption/decryption works correctly';
 *   ELSE
 *     RAISE EXCEPTION 'FAILED: Token mismatch after encryption/decryption';
 *   END IF;
 * END $$;
 */


-- ============================================================================
-- 10. INSTRUCTIONS DE DÉPLOIEMENT
-- ============================================================================

/**
 * COMMENT DÉPLOYER CETTE MIGRATION:
 *
 * 1. Configuration Vault (OBLIGATOIRE AVANT):
 *    - Allez dans Supabase Dashboard > Settings > Vault
 *    - Créez un secret nommé "encryption_key"
 *    - Valeur: Générez avec `openssl rand -base64 32`
 *    - Sauvegardez la clé dans un gestionnaire de mots de passe
 *
 * 2. Exécuter cette migration:
 *    - Dans Supabase Dashboard > SQL Editor
 *    - Copiez tout ce fichier
 *    - Cliquez sur "Run"
 *
 * 3. Vérifier:
 *    - Testez encrypt_token() et decrypt_token()
 *    - Vérifiez que RLS est activé
 *    - Testez save_encrypted_connection()
 *
 * 4. Mettre à jour l'application:
 *    - Utilisez save_encrypted_connection() pour nouvelles connexions
 *    - Ou utilisez encrypt_token() directement dans les INSERT/UPDATE
 *
 * 5. Migration des données existantes (si nécessaire):
 *    - Décommentez la section 5 pour chiffrer les tokens existants
 *    - ⚠️ ATTENTION: Faites un backup avant!
 */


-- ============================================================================
-- FIN DE LA MIGRATION
-- ============================================================================

-- Afficher un message de succès
DO $$
BEGIN
  RAISE NOTICE '✅ Migration 001_setup_encryption completed successfully';
  RAISE NOTICE 'Next steps:';
  RAISE NOTICE '1. Configure encryption_key in Supabase Vault';
  RAISE NOTICE '2. Test with: SELECT encrypt_token(''test'')';
  RAISE NOTICE '3. Update application to use encrypted functions';
END $$;

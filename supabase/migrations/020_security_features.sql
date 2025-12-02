-- ========================================
-- Migration: Security Features (2FA + API Keys)
-- Date: December 2025
-- ========================================

-- ========================================
-- Table: user_2fa_settings
-- Stocke les paramètres 2FA pour chaque utilisateur
-- ========================================
CREATE TABLE IF NOT EXISTS user_2fa_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  enabled BOOLEAN DEFAULT FALSE,
  secret_key TEXT, -- Clé secrète TOTP (chiffrée)
  backup_codes TEXT[], -- Codes de secours (chiffrés)
  verified_at TIMESTAMPTZ, -- Date de vérification initiale
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Index pour recherche rapide par user_id
CREATE INDEX IF NOT EXISTS idx_user_2fa_settings_user_id ON user_2fa_settings(user_id);

-- ========================================
-- Table: api_keys
-- Stocke les clés API générées par les utilisateurs
-- ========================================
CREATE TABLE IF NOT EXISTS api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL, -- Nom descriptif de la clé
  key_prefix VARCHAR(8) NOT NULL, -- Préfixe pour identification (ex: bp_xxxxx)
  key_hash TEXT NOT NULL, -- Hash de la clé (on ne stocke jamais la clé en clair)
  scopes TEXT[] DEFAULT ARRAY['read'], -- Permissions: read, write, delete
  last_used_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ, -- NULL = jamais expire
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour recherche par user_id et préfixe
CREATE INDEX IF NOT EXISTS idx_api_keys_user_id ON api_keys(user_id);
CREATE INDEX IF NOT EXISTS idx_api_keys_prefix ON api_keys(key_prefix);
CREATE INDEX IF NOT EXISTS idx_api_keys_active ON api_keys(user_id, is_active) WHERE is_active = TRUE;

-- ========================================
-- RLS Policies
-- ========================================

-- Enable RLS
ALTER TABLE user_2fa_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;

-- Policies pour user_2fa_settings
DROP POLICY IF EXISTS "Users can view own 2fa settings" ON user_2fa_settings;
CREATE POLICY "Users can view own 2fa settings" ON user_2fa_settings
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own 2fa settings" ON user_2fa_settings;
CREATE POLICY "Users can insert own 2fa settings" ON user_2fa_settings
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own 2fa settings" ON user_2fa_settings;
CREATE POLICY "Users can update own 2fa settings" ON user_2fa_settings
  FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own 2fa settings" ON user_2fa_settings;
CREATE POLICY "Users can delete own 2fa settings" ON user_2fa_settings
  FOR DELETE USING (auth.uid() = user_id);

-- Policies pour api_keys
DROP POLICY IF EXISTS "Users can view own api keys" ON api_keys;
CREATE POLICY "Users can view own api keys" ON api_keys
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own api keys" ON api_keys;
CREATE POLICY "Users can insert own api keys" ON api_keys
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own api keys" ON api_keys;
CREATE POLICY "Users can update own api keys" ON api_keys
  FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own api keys" ON api_keys;
CREATE POLICY "Users can delete own api keys" ON api_keys
  FOR DELETE USING (auth.uid() = user_id);

-- ========================================
-- Trigger pour updated_at
-- ========================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_user_2fa_settings_updated_at ON user_2fa_settings;
CREATE TRIGGER update_user_2fa_settings_updated_at
  BEFORE UPDATE ON user_2fa_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_api_keys_updated_at ON api_keys;
CREATE TRIGGER update_api_keys_updated_at
  BEFORE UPDATE ON api_keys
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- Vérification
-- ========================================
SELECT 'Tables user_2fa_settings et api_keys créées avec succès' AS status;

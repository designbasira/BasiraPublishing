-- ========================================
-- BASIRA PUBLISHING - SUPABASE SETUP
-- ========================================
-- Ce fichier contient les commandes SQL pour créer les tables nécessaires
-- Exécutez ces commandes dans Supabase SQL Editor

-- ========================================
-- 1. TABLE: user_profiles
-- ========================================
-- Stocke les informations de profil étendues des utilisateurs

CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  first_name TEXT,
  last_name TEXT,
  company TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON user_profiles(email);

-- Row Level Security (RLS)
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Politique RLS: Les utilisateurs peuvent lire leur propre profil
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = id);

-- Politique RLS: Les utilisateurs peuvent insérer leur propre profil
CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Politique RLS: Les utilisateurs peuvent mettre à jour leur propre profil
CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  USING (auth.uid() = id);

-- ========================================
-- 2. TABLE: user_preferences
-- ========================================
-- Stocke les préférences utilisateur (langue, thème, notifications)

CREATE TABLE IF NOT EXISTS user_preferences (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  language TEXT DEFAULT 'fr',
  dark_mode BOOLEAN DEFAULT true,
  notifications JSONB DEFAULT '{
    "scheduledPosts": true,
    "newComments": true,
    "socialMentions": true,
    "weeklyReports": true,
    "appUpdates": true,
    "realtimeAlerts": true,
    "importantStats": true,
    "publicationReminders": true
  }'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_user_preferences_user_id ON user_preferences(user_id);

-- Row Level Security (RLS)
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

-- Politique RLS: Les utilisateurs peuvent lire leurs propres préférences
CREATE POLICY "Users can view own preferences"
  ON user_preferences FOR SELECT
  USING (auth.uid() = user_id);

-- Politique RLS: Les utilisateurs peuvent insérer leurs propres préférences
CREATE POLICY "Users can insert own preferences"
  ON user_preferences FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Politique RLS: Les utilisateurs peuvent mettre à jour leurs propres préférences
CREATE POLICY "Users can update own preferences"
  ON user_preferences FOR UPDATE
  USING (auth.uid() = user_id);

-- ========================================
-- 3. STORAGE BUCKET: user-files
-- ========================================
-- Pour stocker les avatars et autres fichiers utilisateur
-- IMPORTANT: Exécutez ceci depuis l'interface Supabase Storage, pas SQL Editor

-- Depuis l'interface Supabase:
-- 1. Allez dans Storage
-- 2. Cliquez sur "Create a new bucket"
-- 3. Nom: user-files
-- 4. Public: OUI (cochez la case)
-- 5. Cliquez sur "Create bucket"

-- Puis, configurez les politiques de stockage:
-- 1. Cliquez sur les 3 points du bucket "user-files"
-- 2. Sélectionnez "Edit bucket policies"
-- 3. Ajoutez ces politiques:

-- Politique: Les utilisateurs peuvent uploader leurs propres fichiers
-- INSERT policy:
-- Name: Users can upload own files
-- Target roles: authenticated
-- Policy definition:
-- (bucket_id = 'user-files' AND (storage.foldername(name))[1] = auth.uid()::text)

-- Politique: Les utilisateurs peuvent lire leurs propres fichiers
-- SELECT policy:
-- Name: Users can view own files
-- Target roles: authenticated
-- Policy definition:
-- (bucket_id = 'user-files' AND (storage.foldername(name))[1] = auth.uid()::text)

-- Politique: Lecture publique des fichiers
-- SELECT policy:
-- Name: Public can view files
-- Target roles: public
-- Policy definition:
-- bucket_id = 'user-files'

-- ========================================
-- 4. FUNCTIONS & TRIGGERS (Optionnel)
-- ========================================
-- Fonction pour mettre à jour automatiquement updated_at

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger pour user_profiles
DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON user_profiles;
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger pour user_preferences
DROP TRIGGER IF EXISTS update_user_preferences_updated_at ON user_preferences;
CREATE TRIGGER update_user_preferences_updated_at
  BEFORE UPDATE ON user_preferences
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ========================================
-- 5. VERIFICATION
-- ========================================
-- Vérifiez que tout est bien créé

-- Vérifier les tables
SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename IN ('user_profiles', 'user_preferences');

-- Vérifier les politiques RLS
SELECT tablename, policyname FROM pg_policies WHERE tablename IN ('user_profiles', 'user_preferences');

-- ========================================
-- FIN DU SETUP
-- ========================================
-- Toutes les tables sont maintenant prêtes!
-- L'application fonctionnera même sans ces tables (grâce aux fallbacks),
-- mais avec ces tables vous aurez une persistance complète des données.

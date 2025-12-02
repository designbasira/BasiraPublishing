-- Table pour stocker l'historique des recherches de mots-clés
CREATE TABLE IF NOT EXISTS keyword_queries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  query TEXT NOT NULL,
  platforms TEXT[] NOT NULL DEFAULT '{}',
  language VARCHAR(5) NOT NULL DEFAULT 'fr',
  include_trending BOOLEAN DEFAULT FALSE,
  results_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_keyword_queries_user_id ON keyword_queries(user_id);
CREATE INDEX IF NOT EXISTS idx_keyword_queries_created_at ON keyword_queries(created_at DESC);

-- RLS Policies
ALTER TABLE keyword_queries ENABLE ROW LEVEL SECURITY;

-- Les utilisateurs peuvent voir leurs propres requêtes
CREATE POLICY "Users can view own keyword queries"
  ON keyword_queries FOR SELECT
  USING (auth.uid() = user_id);

-- Les utilisateurs peuvent insérer leurs propres requêtes
CREATE POLICY "Users can insert own keyword queries"
  ON keyword_queries FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Les utilisateurs peuvent mettre à jour leurs propres requêtes
CREATE POLICY "Users can update own keyword queries"
  ON keyword_queries FOR UPDATE
  USING (auth.uid() = user_id);

-- Les utilisateurs peuvent supprimer leurs propres requêtes
CREATE POLICY "Users can delete own keyword queries"
  ON keyword_queries FOR DELETE
  USING (auth.uid() = user_id);

-- Trigger pour mettre à jour automatiquement updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_keyword_queries_updated_at
  BEFORE UPDATE ON keyword_queries
  FOR EACH ROW
  EXECUTE PROCEDURE update_updated_at_column();

-- Commentaires
COMMENT ON TABLE keyword_queries IS 'Historique des recherches de mots-clés et hashtags des utilisateurs';
COMMENT ON COLUMN keyword_queries.user_id IS 'ID de l''utilisateur qui a effectué la recherche';
COMMENT ON COLUMN keyword_queries.query IS 'Texte de recherche (mot-clé ou hashtag)';
COMMENT ON COLUMN keyword_queries.platforms IS 'Plateformes sélectionnées pour la recherche';
COMMENT ON COLUMN keyword_queries.language IS 'Langue de la recherche (fr, en, es, etc.)';
COMMENT ON COLUMN keyword_queries.include_trending IS 'Indique si les hashtags tendance étaient inclus';
COMMENT ON COLUMN keyword_queries.results_count IS 'Nombre de résultats trouvés';

-- ========================================
-- Migration: Création de la fonction exec_sql pour les migrations automatiques
-- ========================================

-- Cette fonction permet d'exécuter du SQL dynamique via l'API RPC de Supabase
-- Elle est sécurisée par SECURITY DEFINER et ne peut être appelée qu'avec le service_role key

CREATE OR REPLACE FUNCTION exec_sql(query text)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result json;
BEGIN
  -- Vérifier que l'appelant a les droits service_role
  IF current_setting('request.jwt.claims', true)::json->>'role' != 'service_role' THEN
    RAISE EXCEPTION 'Cette fonction nécessite le rôle service_role';
  END IF;

  EXECUTE query;
  RETURN json_build_object('success', true);
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object('success', false, 'error', SQLERRM);
END;
$$;

-- Révoquer l'accès public et n'autoriser que service_role
REVOKE ALL ON FUNCTION exec_sql(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION exec_sql(text) FROM anon;
REVOKE ALL ON FUNCTION exec_sql(text) FROM authenticated;

-- Créer la table de suivi des migrations
CREATE TABLE IF NOT EXISTS _migrations (
  id SERIAL PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  executed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sécuriser la table
ALTER TABLE _migrations ENABLE ROW LEVEL SECURITY;

-- Seul service_role peut accéder à cette table
CREATE POLICY "Service role only" ON _migrations
  FOR ALL
  USING (current_setting('request.jwt.claims', true)::json->>'role' = 'service_role');

SELECT 'Fonction exec_sql et table _migrations créées avec succès' AS status;

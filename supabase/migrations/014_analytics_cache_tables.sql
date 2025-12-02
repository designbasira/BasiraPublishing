-- ========================================
-- Migration 014: Tables de cache pour les Analytics
-- ========================================
-- STAT-004: Support pour les graphiques d'évolution temporelle
--
-- Ces tables permettent de:
-- 1. Stocker les snapshots quotidiens des métriques
-- 2. Réduire les appels API aux plateformes
-- 3. Afficher des données historiques même si l'API est indisponible

-- ============================================================================
-- 1. TABLE DES SNAPSHOTS ANALYTICS
-- ============================================================================

CREATE TABLE IF NOT EXISTS analytics_snapshots (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  connection_id UUID REFERENCES social_connections(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  platform TEXT NOT NULL,

  -- Date du snapshot
  snapshot_date DATE NOT NULL,

  -- Métriques principales
  followers INTEGER DEFAULT 0,
  following INTEGER DEFAULT 0,
  posts_count INTEGER DEFAULT 0,
  engagement_rate DECIMAL(5, 2) DEFAULT 0,

  -- Métriques de reach/impressions
  impressions INTEGER DEFAULT 0,
  reach INTEGER DEFAULT 0,
  profile_views INTEGER DEFAULT 0,

  -- Métriques d'engagement
  likes INTEGER DEFAULT 0,
  comments INTEGER DEFAULT 0,
  shares INTEGER DEFAULT 0,
  saves INTEGER DEFAULT 0,
  clicks INTEGER DEFAULT 0,

  -- Métriques spécifiques par plateforme (stockées en JSON)
  platform_specific JSONB DEFAULT '{}',

  -- Métadonnées
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Contrainte unique: un snapshot par connexion par jour
  CONSTRAINT unique_daily_snapshot UNIQUE (connection_id, snapshot_date)
);

-- Index pour les requêtes fréquentes
CREATE INDEX IF NOT EXISTS idx_analytics_snapshots_connection ON analytics_snapshots(connection_id);
CREATE INDEX IF NOT EXISTS idx_analytics_snapshots_user ON analytics_snapshots(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_snapshots_date ON analytics_snapshots(snapshot_date DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_snapshots_platform ON analytics_snapshots(platform);
CREATE INDEX IF NOT EXISTS idx_analytics_snapshots_date_range ON analytics_snapshots(connection_id, snapshot_date);

-- RLS
ALTER TABLE analytics_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own analytics snapshots"
ON analytics_snapshots FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own analytics snapshots"
ON analytics_snapshots FOR INSERT
WITH CHECK (auth.uid() = user_id);

COMMENT ON TABLE analytics_snapshots IS 'Snapshots quotidiens des métriques analytics par compte';

-- ============================================================================
-- 2. TABLE DES MÉTRIQUES DE POSTS
-- ============================================================================

CREATE TABLE IF NOT EXISTS post_analytics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  connection_id UUID REFERENCES social_connections(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  platform TEXT NOT NULL,

  -- Identifiant du post sur la plateforme
  external_post_id TEXT NOT NULL,

  -- Informations du post
  post_type TEXT CHECK (post_type IN ('text', 'image', 'video', 'carousel', 'story', 'reel', 'short')),
  title TEXT,
  content TEXT,
  permalink TEXT,
  media_url TEXT,
  published_at TIMESTAMPTZ,

  -- Métriques (dernière mise à jour)
  likes INTEGER DEFAULT 0,
  comments INTEGER DEFAULT 0,
  shares INTEGER DEFAULT 0,
  views INTEGER DEFAULT 0,
  saves INTEGER DEFAULT 0,
  clicks INTEGER DEFAULT 0,
  impressions INTEGER DEFAULT 0,
  reach INTEGER DEFAULT 0,
  engagement_rate DECIMAL(5, 2) DEFAULT 0,

  -- Métriques spécifiques
  platform_specific JSONB DEFAULT '{}',

  -- Métadonnées
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Contrainte unique: un post par connexion
  CONSTRAINT unique_post_per_connection UNIQUE (connection_id, external_post_id)
);

-- Index
CREATE INDEX IF NOT EXISTS idx_post_analytics_connection ON post_analytics(connection_id);
CREATE INDEX IF NOT EXISTS idx_post_analytics_user ON post_analytics(user_id);
CREATE INDEX IF NOT EXISTS idx_post_analytics_published ON post_analytics(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_post_analytics_engagement ON post_analytics(engagement_rate DESC);

-- RLS
ALTER TABLE post_analytics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own post analytics"
ON post_analytics FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own post analytics"
ON post_analytics FOR ALL
USING (auth.uid() = user_id);

COMMENT ON TABLE post_analytics IS 'Métriques des posts individuels';

-- ============================================================================
-- 3. TABLE DES AGRÉGATS MENSUELS
-- ============================================================================

CREATE TABLE IF NOT EXISTS analytics_monthly_aggregates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  connection_id UUID REFERENCES social_connections(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  platform TEXT NOT NULL,

  -- Période
  year INTEGER NOT NULL,
  month INTEGER NOT NULL CHECK (month >= 1 AND month <= 12),

  -- Métriques agrégées
  avg_followers INTEGER DEFAULT 0,
  followers_gained INTEGER DEFAULT 0,
  followers_lost INTEGER DEFAULT 0,
  total_impressions BIGINT DEFAULT 0,
  total_reach BIGINT DEFAULT 0,
  total_engagement BIGINT DEFAULT 0,
  total_posts INTEGER DEFAULT 0,
  avg_engagement_rate DECIMAL(5, 2) DEFAULT 0,

  -- Métriques détaillées
  total_likes BIGINT DEFAULT 0,
  total_comments BIGINT DEFAULT 0,
  total_shares BIGINT DEFAULT 0,
  total_saves BIGINT DEFAULT 0,
  total_clicks BIGINT DEFAULT 0,

  -- Best performers du mois
  best_post_id TEXT,
  best_post_engagement INTEGER DEFAULT 0,

  -- Métadonnées
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Contrainte unique
  CONSTRAINT unique_monthly_aggregate UNIQUE (connection_id, year, month)
);

-- Index
CREATE INDEX IF NOT EXISTS idx_monthly_aggregates_connection ON analytics_monthly_aggregates(connection_id);
CREATE INDEX IF NOT EXISTS idx_monthly_aggregates_period ON analytics_monthly_aggregates(year DESC, month DESC);

-- RLS
ALTER TABLE analytics_monthly_aggregates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own monthly aggregates"
ON analytics_monthly_aggregates FOR SELECT
USING (auth.uid() = user_id);

COMMENT ON TABLE analytics_monthly_aggregates IS 'Agrégats mensuels pour les rapports';

-- ============================================================================
-- 4. FONCTION POUR SAUVEGARDER UN SNAPSHOT
-- ============================================================================

CREATE OR REPLACE FUNCTION save_analytics_snapshot(
  p_connection_id UUID,
  p_followers INTEGER DEFAULT 0,
  p_following INTEGER DEFAULT 0,
  p_posts_count INTEGER DEFAULT 0,
  p_engagement_rate DECIMAL DEFAULT 0,
  p_impressions INTEGER DEFAULT 0,
  p_reach INTEGER DEFAULT 0,
  p_likes INTEGER DEFAULT 0,
  p_comments INTEGER DEFAULT 0,
  p_shares INTEGER DEFAULT 0,
  p_platform_specific JSONB DEFAULT '{}'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_user_id UUID;
  v_platform TEXT;
  v_snapshot_id UUID;
BEGIN
  -- Récupérer les infos de la connexion
  SELECT user_id, platform INTO v_user_id, v_platform
  FROM social_connections
  WHERE id = p_connection_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Connection not found: %', p_connection_id;
  END IF;

  -- Insérer ou mettre à jour le snapshot du jour
  INSERT INTO analytics_snapshots (
    connection_id,
    user_id,
    platform,
    snapshot_date,
    followers,
    following,
    posts_count,
    engagement_rate,
    impressions,
    reach,
    likes,
    comments,
    shares,
    platform_specific
  )
  VALUES (
    p_connection_id,
    v_user_id,
    v_platform,
    CURRENT_DATE,
    p_followers,
    p_following,
    p_posts_count,
    p_engagement_rate,
    p_impressions,
    p_reach,
    p_likes,
    p_comments,
    p_shares,
    p_platform_specific
  )
  ON CONFLICT (connection_id, snapshot_date)
  DO UPDATE SET
    followers = EXCLUDED.followers,
    following = EXCLUDED.following,
    posts_count = EXCLUDED.posts_count,
    engagement_rate = EXCLUDED.engagement_rate,
    impressions = EXCLUDED.impressions,
    reach = EXCLUDED.reach,
    likes = EXCLUDED.likes,
    comments = EXCLUDED.comments,
    shares = EXCLUDED.shares,
    platform_specific = EXCLUDED.platform_specific,
    updated_at = NOW()
  RETURNING id INTO v_snapshot_id;

  RETURN v_snapshot_id;
END;
$$;

COMMENT ON FUNCTION save_analytics_snapshot IS 'Sauvegarde un snapshot quotidien des analytics';

-- ============================================================================
-- 5. FONCTION POUR RÉCUPÉRER L'ÉVOLUTION TEMPORELLE
-- ============================================================================

CREATE OR REPLACE FUNCTION get_analytics_timeline(
  p_connection_id UUID DEFAULT NULL,
  p_user_id UUID DEFAULT NULL,
  p_start_date DATE DEFAULT (CURRENT_DATE - INTERVAL '30 days')::DATE,
  p_end_date DATE DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  snapshot_date DATE,
  platform TEXT,
  followers INTEGER,
  impressions INTEGER,
  reach INTEGER,
  engagement_rate DECIMAL,
  likes INTEGER,
  comments INTEGER,
  shares INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT
    a.snapshot_date,
    a.platform,
    a.followers,
    a.impressions,
    a.reach,
    a.engagement_rate,
    a.likes,
    a.comments,
    a.shares
  FROM analytics_snapshots a
  WHERE
    (p_connection_id IS NULL OR a.connection_id = p_connection_id)
    AND (p_user_id IS NULL OR a.user_id = p_user_id)
    AND a.snapshot_date BETWEEN p_start_date AND p_end_date
    AND a.user_id = COALESCE(p_user_id, auth.uid())
  ORDER BY a.snapshot_date ASC, a.platform;
END;
$$;

COMMENT ON FUNCTION get_analytics_timeline IS 'Récupère l''évolution des métriques sur une période';

-- ============================================================================
-- 6. FONCTION POUR CALCULER LA CROISSANCE
-- ============================================================================

CREATE OR REPLACE FUNCTION calculate_growth(
  p_connection_id UUID,
  p_metric TEXT DEFAULT 'followers',
  p_days INTEGER DEFAULT 30
)
RETURNS TABLE (
  current_value INTEGER,
  previous_value INTEGER,
  absolute_change INTEGER,
  percentage_change DECIMAL
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_current INTEGER;
  v_previous INTEGER;
BEGIN
  -- Valeur actuelle (dernière connue)
  EXECUTE format(
    'SELECT %I FROM analytics_snapshots WHERE connection_id = $1 ORDER BY snapshot_date DESC LIMIT 1',
    p_metric
  ) INTO v_current USING p_connection_id;

  -- Valeur il y a N jours
  EXECUTE format(
    'SELECT %I FROM analytics_snapshots WHERE connection_id = $1 AND snapshot_date <= (CURRENT_DATE - $2) ORDER BY snapshot_date DESC LIMIT 1',
    p_metric
  ) INTO v_previous USING p_connection_id, p_days;

  v_current := COALESCE(v_current, 0);
  v_previous := COALESCE(v_previous, 0);

  RETURN QUERY SELECT
    v_current,
    v_previous,
    v_current - v_previous,
    CASE WHEN v_previous > 0 THEN ((v_current - v_previous)::DECIMAL / v_previous) * 100 ELSE 0 END;
END;
$$;

COMMENT ON FUNCTION calculate_growth IS 'Calcule la croissance d''une métrique sur une période';

-- ============================================================================
-- 7. VUE POUR LE DASHBOARD ANALYTICS
-- ============================================================================

CREATE OR REPLACE VIEW analytics_dashboard AS
SELECT
  sc.user_id,
  sc.id AS connection_id,
  sc.platform,
  sc.username,
  -- Dernières métriques
  latest.followers,
  latest.impressions,
  latest.reach,
  latest.engagement_rate,
  latest.snapshot_date AS last_updated,
  -- Croissance 7 jours
  COALESCE(latest.followers - week_ago.followers, 0) AS followers_growth_7d,
  -- Croissance 30 jours
  COALESCE(latest.followers - month_ago.followers, 0) AS followers_growth_30d
FROM social_connections sc
LEFT JOIN LATERAL (
  SELECT * FROM analytics_snapshots
  WHERE connection_id = sc.id
  ORDER BY snapshot_date DESC
  LIMIT 1
) latest ON TRUE
LEFT JOIN LATERAL (
  SELECT followers FROM analytics_snapshots
  WHERE connection_id = sc.id AND snapshot_date <= (CURRENT_DATE - 7)
  ORDER BY snapshot_date DESC
  LIMIT 1
) week_ago ON TRUE
LEFT JOIN LATERAL (
  SELECT followers FROM analytics_snapshots
  WHERE connection_id = sc.id AND snapshot_date <= (CURRENT_DATE - 30)
  ORDER BY snapshot_date DESC
  LIMIT 1
) month_ago ON TRUE
WHERE sc.connected = TRUE;

COMMENT ON VIEW analytics_dashboard IS 'Vue dashboard avec métriques et croissance';

-- ============================================================================
-- 8. TRIGGER POUR METTRE À JOUR updated_at
-- ============================================================================

CREATE OR REPLACE FUNCTION update_analytics_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_analytics_snapshots_updated_at
  BEFORE UPDATE ON analytics_snapshots
  FOR EACH ROW
  EXECUTE FUNCTION update_analytics_updated_at();

CREATE TRIGGER trigger_post_analytics_updated_at
  BEFORE UPDATE ON post_analytics
  FOR EACH ROW
  EXECUTE FUNCTION update_analytics_updated_at();

CREATE TRIGGER trigger_monthly_aggregates_updated_at
  BEFORE UPDATE ON analytics_monthly_aggregates
  FOR EACH ROW
  EXECUTE FUNCTION update_analytics_updated_at();

-- ============================================================================
-- 9. VÉRIFICATION
-- ============================================================================

SELECT 'Migration 014 - Tables de cache analytics créées' AS status;

-- ========================================
-- Migration: Publication Assistée
-- Ajout du mode de publication hybride (direct vs assisté)
-- ========================================

-- Ajouter les nouveaux statuts pour la publication assistée
ALTER TABLE scheduled_posts
  DROP CONSTRAINT IF EXISTS scheduled_posts_status_check;
ALTER TABLE scheduled_posts
  ADD CONSTRAINT scheduled_posts_status_check
  CHECK (status IN (
    'scheduled', 'publishing', 'published', 'failed', 'cancelled',
    'notified',           -- Notification envoyée, en attente de publication manuelle
    'manually_published'  -- Publié manuellement par l'utilisateur
  ));

-- Table de configuration du mode de publication par plateforme
CREATE TABLE IF NOT EXISTS platform_publishing_config (
  platform TEXT PRIMARY KEY,
  publishing_mode TEXT DEFAULT 'direct' CHECK (publishing_mode IN ('direct', 'assisted')),
  deep_link_template TEXT,
  web_url_template TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insérer la configuration initiale
-- Toutes les plateformes en mode assisté (popup côte à côte)
-- Quand une autorisation API est obtenue, changer publishing_mode à 'direct'
INSERT INTO platform_publishing_config (platform, publishing_mode, deep_link_template, web_url_template) VALUES
  -- Originaux
  ('facebook',  'assisted', NULL,                 'https://www.facebook.com/'),
  ('instagram', 'assisted', 'instagram://camera',  'https://www.instagram.com/'),
  ('whatsapp',  'assisted', 'whatsapp://send',     'https://web.whatsapp.com/'),
  ('threads',   'assisted', NULL,                  'https://www.threads.net/'),
  ('twitter',   'assisted', NULL,                  'https://x.com/compose/post'),
  ('linkedin',  'assisted', NULL,                  'https://www.linkedin.com/feed/'),
  ('tiktok',    'assisted', NULL,                  'https://www.tiktok.com/upload'),
  ('youtube',   'assisted', NULL,                  'https://studio.youtube.com/'),
  ('telegram',  'assisted', 'tg://msg',            'https://web.telegram.org/'),
  ('pinterest', 'assisted', NULL,                  'https://www.pinterest.com/pin-creation-tool/'),
  ('reddit',    'assisted', NULL,                  'https://www.reddit.com/submit'),
  ('snapchat',  'assisted', 'snapchat://',         'https://my.snapchat.com/'),
  -- Afrique
  ('facebook-messenger', 'assisted', 'fb-messenger://',   'https://www.messenger.com/'),
  ('viber',              'assisted', 'viber://',           'https://www.viber.com/'),
  ('imo',                'assisted', NULL,                 'https://imo.im/'),
  ('ayoba',              'assisted', NULL,                 'https://www.ayoba.me/'),
  ('eskimi',             'assisted', NULL,                 'https://www.eskimi.com/'),
  ('nairaland',          'assisted', NULL,                 'https://www.nairaland.com/'),
  ('tiktok-lite',        'assisted', NULL,                 'https://www.tiktok.com/upload'),
  -- Amerique du Nord
  ('discord',            'assisted', 'discord://',         'https://discord.com/channels/@me'),
  ('twitch',             'assisted', NULL,                 'https://dashboard.twitch.tv/'),
  ('tumblr',             'assisted', 'tumblr://',          'https://www.tumblr.com/new/text'),
  ('bereal',             'assisted', 'bereal://',          'https://bere.al/'),
  ('nextdoor',           'assisted', NULL,                 'https://nextdoor.com/'),
  ('quora',              'assisted', NULL,                 'https://www.quora.com/'),
  ('patreon',            'assisted', NULL,                 'https://www.patreon.com/posts/new'),
  ('substack',           'assisted', NULL,                 'https://substack.com/publish'),
  ('bluesky',            'assisted', NULL,                 'https://bsky.app/'),
  ('mastodon',           'assisted', NULL,                 'https://mastodon.social/'),
  ('truth-social',       'assisted', NULL,                 'https://truthsocial.com/'),
  ('clubhouse',          'assisted', 'clubhouse://',       'https://www.clubhouse.com/'),
  -- Amerique du Sud
  ('kwai',               'assisted', NULL,                 'https://www.kwai.com/'),
  ('likee',              'assisted', NULL,                 'https://likee.video/'),
  -- Europe
  ('vkontakte',          'assisted', NULL,                 'https://vk.com/'),
  ('odnoklassniki',      'assisted', NULL,                 'https://ok.ru/'),
  ('tenten',             'assisted', NULL,                 'https://tenten.co/'),
  ('jodel',              'assisted', 'jodel://',           'https://jodel.com/'),
  -- Asie
  ('wechat',             'assisted', 'weixin://',          'https://web.wechat.com/'),
  ('qq',                 'assisted', NULL,                 'https://web2.qq.com/'),
  ('qzone',              'assisted', NULL,                 'https://qzone.qq.com/'),
  ('sina-weibo',         'assisted', NULL,                 'https://weibo.com/'),
  ('douyin',             'assisted', NULL,                 'https://www.douyin.com/'),
  ('xiaohongshu',        'assisted', NULL,                 'https://www.xiaohongshu.com/'),
  ('bilibili',           'assisted', NULL,                 'https://member.bilibili.com/platform/upload/video/frame'),
  ('line',               'assisted', 'line://',            'https://timeline.line.me/'),
  ('kakaotalk',          'assisted', 'kakaotalk://',       'https://web.kakao.com/'),
  ('kakaostory',         'assisted', NULL,                 'https://story.kakao.com/'),
  ('zalo',               'assisted', 'zalo://',            'https://chat.zalo.me/'),
  ('naver-band',         'assisted', NULL,                 'https://band.us/'),
  ('sharechat',          'assisted', NULL,                 'https://sharechat.com/'),
  ('moj',                'assisted', NULL,                 'https://mojapp.in/'),
  ('chingari',           'assisted', NULL,                 'https://chingari.io/')
ON CONFLICT (platform) DO NOTHING;

-- RLS pour platform_publishing_config (lecture seule pour les utilisateurs authentifiés)
ALTER TABLE platform_publishing_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read platform config"
  ON platform_publishing_config FOR SELECT
  TO authenticated
  USING (true);

-- Index
CREATE INDEX IF NOT EXISTS idx_platform_config_mode ON platform_publishing_config(publishing_mode);

-- Trigger pour updated_at
CREATE OR REPLACE FUNCTION update_platform_config_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_platform_config_updated_at
  BEFORE UPDATE ON platform_publishing_config
  FOR EACH ROW
  EXECUTE FUNCTION update_platform_config_updated_at();

-- ========================================
-- Vérification
-- ========================================
SELECT 'Migration 034_assisted_publishing appliquée avec succès' AS status;

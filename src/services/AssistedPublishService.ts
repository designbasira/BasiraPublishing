/**
 * AssistedPublishService - Service de publication assistée
 *
 * Gère la publication manuelle guidée pour les plateformes en mode assisté.
 * Ouvre une fenêtre popup côte à côte avec l'app pour faciliter le copier-coller.
 *
 * Fonctionnalités:
 * - Détection du mode de publication (direct vs assisté)
 * - Fenêtre popup côte à côte pour chaque plateforme
 * - Copie dans le presse-papier (Clipboard API)
 * - Téléchargement des médias
 * - Web Share API (mobile)
 */

import { supabase } from '../lib/supabase';
import { createModuleLogger } from '../utils/logger';

const log = createModuleLogger('AssistedPublishService');

// Toutes les plateformes en mode assisté par défaut (en attente d'autorisations API)
const DEFAULT_ASSISTED_PLATFORMS = [
  'facebook', 'instagram', 'whatsapp', 'threads',
  'twitter', 'linkedin',
  'tiktok', 'youtube', 'telegram', 'pinterest', 'reddit', 'snapchat',
  // Nouveaux réseaux
  'facebook-messenger', 'viber', 'imo', 'ayoba', 'eskimi', 'nairaland', 'tiktok-lite',
  'discord', 'twitch', 'tumblr', 'bereal', 'nextdoor', 'quora', 'patreon', 'substack',
  'bluesky', 'mastodon', 'truth-social', 'clubhouse',
  'kwai', 'likee',
  'vkontakte', 'odnoklassniki', 'tenten', 'jodel',
  'wechat', 'qq', 'qzone', 'sina-weibo', 'douyin', 'xiaohongshu', 'bilibili',
  'line', 'kakaotalk', 'kakaostory', 'zalo', 'naver-band', 'sharechat', 'moj', 'chingari',
];

export type PublishingMode = 'direct' | 'assisted';

export interface PlatformLink {
  web: string;
  mobile: string | null;
  label: string;
  instructions: string;
}

// Liens d'accès aux plateformes pour la publication manuelle
const PLATFORM_LINKS: Record<string, PlatformLink> = {
  facebook: {
    web: 'https://www.facebook.com/',
    mobile: null,
    label: 'Facebook',
    instructions: 'Collez votre texte dans un nouveau post et ajoutez vos médias.',
  },
  instagram: {
    web: 'https://www.instagram.com/',
    mobile: 'instagram://',
    label: 'Instagram',
    instructions: 'Créez un nouveau post, ajoutez vos médias et collez la légende.',
  },
  whatsapp: {
    web: 'https://web.whatsapp.com/',
    mobile: 'whatsapp://send',
    label: 'WhatsApp',
    instructions: 'Ouvrez la conversation et collez votre message.',
  },
  threads: {
    web: 'https://www.threads.net/',
    mobile: null,
    label: 'Threads',
    instructions: 'Créez un nouveau thread et collez votre contenu.',
  },
  twitter: {
    web: 'https://x.com/compose/post',
    mobile: null,
    label: 'X (Twitter)',
    instructions: 'Collez votre texte et ajoutez vos médias.',
  },
  linkedin: {
    web: 'https://www.linkedin.com/feed/',
    mobile: null,
    label: 'LinkedIn',
    instructions: 'Cliquez sur "Commencer un post" puis collez votre contenu.',
  },
  tiktok: {
    web: 'https://www.tiktok.com/upload',
    mobile: null,
    label: 'TikTok',
    instructions: 'Uploadez votre vidéo et collez la description.',
  },
  youtube: {
    web: 'https://studio.youtube.com/',
    mobile: null,
    label: 'YouTube',
    instructions: 'Cliquez sur Créer > Importer une vidéo, puis collez le titre et la description.',
  },
  telegram: {
    web: 'https://web.telegram.org/',
    mobile: 'tg://msg',
    label: 'Telegram',
    instructions: 'Ouvrez votre canal ou groupe et collez votre message.',
  },
  pinterest: {
    web: 'https://www.pinterest.com/pin-creation-tool/',
    mobile: null,
    label: 'Pinterest',
    instructions: 'Créez une nouvelle épingle, ajoutez votre image et collez la description.',
  },
  reddit: {
    web: 'https://www.reddit.com/submit',
    mobile: null,
    label: 'Reddit',
    instructions: 'Choisissez un subreddit, collez votre texte et ajoutez vos médias.',
  },
  snapchat: {
    web: 'https://my.snapchat.com/',
    mobile: 'snapchat://',
    label: 'Snapchat',
    instructions: 'Créez un nouveau snap avec votre contenu.',
  },
  // --- Nouveaux réseaux ---
  'facebook-messenger': {
    web: 'https://www.messenger.com/',
    mobile: 'fb-messenger://',
    label: 'Messenger',
    instructions: 'Ouvrez une conversation et collez votre message.',
  },
  viber: {
    web: 'https://www.viber.com/',
    mobile: 'viber://',
    label: 'Viber',
    instructions: 'Ouvrez une conversation et collez votre message.',
  },
  imo: {
    web: 'https://imo.im/',
    mobile: null,
    label: 'IMO',
    instructions: 'Ouvrez IMO et partagez votre contenu.',
  },
  ayoba: {
    web: 'https://www.ayoba.me/',
    mobile: null,
    label: 'Ayoba',
    instructions: 'Ouvrez Ayoba et partagez votre contenu.',
  },
  eskimi: {
    web: 'https://www.eskimi.com/',
    mobile: null,
    label: 'Eskimi',
    instructions: 'Connectez-vous et partagez votre contenu.',
  },
  nairaland: {
    web: 'https://www.nairaland.com/',
    mobile: null,
    label: 'Nairaland',
    instructions: 'Créez un nouveau sujet ou répondez dans un forum.',
  },
  'tiktok-lite': {
    web: 'https://www.tiktok.com/upload',
    mobile: null,
    label: 'TikTok Lite',
    instructions: 'Uploadez votre vidéo et collez la description.',
  },
  discord: {
    web: 'https://discord.com/channels/@me',
    mobile: 'discord://',
    label: 'Discord',
    instructions: 'Ouvrez un canal ou DM et collez votre message.',
  },
  twitch: {
    web: 'https://dashboard.twitch.tv/',
    mobile: null,
    label: 'Twitch',
    instructions: 'Accédez à votre dashboard et partagez votre contenu.',
  },
  tumblr: {
    web: 'https://www.tumblr.com/new/text',
    mobile: 'tumblr://',
    label: 'Tumblr',
    instructions: 'Créez un nouveau post et collez votre contenu.',
  },
  bereal: {
    web: 'https://bere.al/',
    mobile: 'bereal://',
    label: 'BeReal',
    instructions: 'Ouvrez BeReal et partagez votre moment.',
  },
  nextdoor: {
    web: 'https://nextdoor.com/',
    mobile: null,
    label: 'Nextdoor',
    instructions: 'Créez un nouveau post dans votre quartier.',
  },
  quora: {
    web: 'https://www.quora.com/',
    mobile: null,
    label: 'Quora',
    instructions: 'Posez une question ou répondez avec votre contenu.',
  },
  patreon: {
    web: 'https://www.patreon.com/posts/new',
    mobile: null,
    label: 'Patreon',
    instructions: 'Créez un nouveau post pour vos patrons.',
  },
  substack: {
    web: 'https://substack.com/publish',
    mobile: null,
    label: 'Substack',
    instructions: 'Créez un nouvel article et collez votre contenu.',
  },
  bluesky: {
    web: 'https://bsky.app/',
    mobile: null,
    label: 'Bluesky',
    instructions: 'Créez un nouveau post et collez votre texte.',
  },
  mastodon: {
    web: 'https://mastodon.social/',
    mobile: null,
    label: 'Mastodon',
    instructions: 'Créez un nouveau toot et collez votre contenu.',
  },
  'truth-social': {
    web: 'https://truthsocial.com/',
    mobile: null,
    label: 'Truth Social',
    instructions: 'Créez un nouveau post et collez votre contenu.',
  },
  clubhouse: {
    web: 'https://www.clubhouse.com/',
    mobile: 'clubhouse://',
    label: 'Clubhouse',
    instructions: 'Ouvrez Clubhouse et partagez votre contenu.',
  },
  kwai: {
    web: 'https://www.kwai.com/',
    mobile: null,
    label: 'Kwai',
    instructions: 'Uploadez votre vidéo et collez la description.',
  },
  likee: {
    web: 'https://likee.video/',
    mobile: null,
    label: 'Likee',
    instructions: 'Uploadez votre vidéo et collez la description.',
  },
  vkontakte: {
    web: 'https://vk.com/',
    mobile: null,
    label: 'VKontakte',
    instructions: 'Créez un nouveau post sur votre mur.',
  },
  odnoklassniki: {
    web: 'https://ok.ru/',
    mobile: null,
    label: 'Odnoklassniki',
    instructions: 'Créez un nouveau post et collez votre contenu.',
  },
  tenten: {
    web: 'https://tenten.co/',
    mobile: null,
    label: 'Ten Ten',
    instructions: 'Ouvrez Ten Ten et partagez votre contenu.',
  },
  jodel: {
    web: 'https://jodel.com/',
    mobile: 'jodel://',
    label: 'Jodel',
    instructions: 'Créez un nouveau Jodel dans votre zone.',
  },
  wechat: {
    web: 'https://web.wechat.com/',
    mobile: 'weixin://',
    label: 'WeChat',
    instructions: 'Ouvrez une conversation ou Moments et collez votre contenu.',
  },
  qq: {
    web: 'https://web2.qq.com/',
    mobile: null,
    label: 'QQ',
    instructions: 'Ouvrez une conversation et collez votre message.',
  },
  qzone: {
    web: 'https://qzone.qq.com/',
    mobile: null,
    label: 'Qzone',
    instructions: 'Créez un nouveau post sur votre Qzone.',
  },
  'sina-weibo': {
    web: 'https://weibo.com/',
    mobile: null,
    label: 'Sina Weibo',
    instructions: 'Créez un nouveau weibo et collez votre contenu.',
  },
  douyin: {
    web: 'https://www.douyin.com/',
    mobile: null,
    label: 'Douyin',
    instructions: 'Uploadez votre vidéo et collez la description.',
  },
  xiaohongshu: {
    web: 'https://www.xiaohongshu.com/',
    mobile: null,
    label: 'Xiaohongshu',
    instructions: 'Créez une nouvelle note et collez votre contenu.',
  },
  bilibili: {
    web: 'https://member.bilibili.com/platform/upload/video/frame',
    mobile: null,
    label: 'Bilibili',
    instructions: 'Uploadez votre vidéo et collez le titre et la description.',
  },
  line: {
    web: 'https://timeline.line.me/',
    mobile: 'line://',
    label: 'LINE',
    instructions: 'Ouvrez LINE et partagez votre contenu.',
  },
  kakaotalk: {
    web: 'https://web.kakao.com/',
    mobile: 'kakaotalk://',
    label: 'KakaoTalk',
    instructions: 'Ouvrez une conversation et collez votre message.',
  },
  kakaostory: {
    web: 'https://story.kakao.com/',
    mobile: null,
    label: 'KakaoStory',
    instructions: 'Créez un nouveau post et collez votre contenu.',
  },
  zalo: {
    web: 'https://chat.zalo.me/',
    mobile: 'zalo://',
    label: 'Zalo',
    instructions: 'Ouvrez une conversation et collez votre message.',
  },
  'naver-band': {
    web: 'https://band.us/',
    mobile: null,
    label: 'Naver Band',
    instructions: 'Créez un nouveau post dans votre Band.',
  },
  sharechat: {
    web: 'https://sharechat.com/',
    mobile: null,
    label: 'ShareChat',
    instructions: 'Créez un nouveau post et collez votre contenu.',
  },
  moj: {
    web: 'https://mojapp.in/',
    mobile: null,
    label: 'Moj',
    instructions: 'Uploadez votre vidéo et collez la description.',
  },
  chingari: {
    web: 'https://chingari.io/',
    mobile: null,
    label: 'Chingari',
    instructions: 'Uploadez votre vidéo et collez la description.',
  },
};

// Tracking des popups ouverts pour pouvoir les fermer
const openPopups = new Map<string, Window>();

// Cache de la config plateforme
let platformConfigCache: Map<string, PublishingMode> | null = null;
let cacheTimestamp = 0;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Charge la configuration des modes de publication depuis la base de données
 */
async function loadPlatformConfig(): Promise<Map<string, PublishingMode>> {
  const now = Date.now();
  if (platformConfigCache && now - cacheTimestamp < CACHE_TTL_MS) {
    return platformConfigCache;
  }

  try {
    const { data, error } = await supabase
      .from('platform_publishing_config')
      .select('platform, publishing_mode');

    if (error || !data) {
      log.warn('Could not load platform config, using defaults:', error?.message);
      return getDefaultConfig();
    }

    const config = new Map<string, PublishingMode>();
    for (const row of data) {
      config.set(row.platform, row.publishing_mode as PublishingMode);
    }

    platformConfigCache = config;
    cacheTimestamp = now;
    return config;
  } catch (err) {
    log.error('Error loading platform config:', err);
    return getDefaultConfig();
  }
}

function getDefaultConfig(): Map<string, PublishingMode> {
  const config = new Map<string, PublishingMode>();
  DEFAULT_ASSISTED_PLATFORMS.forEach(p => config.set(p, 'assisted'));
  return config;
}

/**
 * Retourne le mode de publication pour une plateforme
 */
export async function getPublishingMode(platform: string): Promise<PublishingMode> {
  const config = await loadPlatformConfig();
  return config.get(platform.toLowerCase()) || 'direct';
}

/**
 * Vérifie si une plateforme est en mode assisté
 */
export async function isAssistedPlatform(platform: string): Promise<boolean> {
  return (await getPublishingMode(platform)) === 'assisted';
}

/**
 * Retourne la liste des plateformes assistées
 */
export async function getAssistedPlatforms(): Promise<string[]> {
  const config = await loadPlatformConfig();
  const assisted: string[] = [];
  for (const [platform, mode] of config) {
    if (mode === 'assisted') {
      assisted.push(platform);
    }
  }
  return assisted;
}

/**
 * Vérifie rapidement si une plateforme est assistée (version synchrone avec fallback)
 */
export function isAssistedPlatformSync(platform: string): boolean {
  if (platformConfigCache) {
    return platformConfigCache.get(platform.toLowerCase()) === 'assisted';
  }
  return DEFAULT_ASSISTED_PLATFORMS.includes(platform.toLowerCase());
}

export interface ConnectionInfo {
  id: string;
  platform: string;
  username: string;
}

export interface SplitConnections {
  direct: ConnectionInfo[];
  assisted: ConnectionInfo[];
}

/**
 * Sépare les connexions en direct et assisté
 */
export async function splitConnectionsByMode(connections: ConnectionInfo[]): Promise<SplitConnections> {
  const config = await loadPlatformConfig();
  const direct: ConnectionInfo[] = [];
  const assisted: ConnectionInfo[] = [];

  for (const conn of connections) {
    const mode = config.get(conn.platform.toLowerCase()) || 'direct';
    if (mode === 'assisted') {
      assisted.push(conn);
    } else {
      direct.push(conn);
    }
  }

  return { direct, assisted };
}

/**
 * Copie du texte dans le presse-papier
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    // Fallback pour les navigateurs plus anciens
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    return true;
  } catch (err) {
    log.error('Failed to copy to clipboard:', err);
    return false;
  }
}

/**
 * Télécharge un fichier média depuis une URL
 */
export async function downloadMedia(url: string, filename?: string): Promise<boolean> {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = filename || getFilenameFromUrl(url);
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    // Libérer le blob URL après un court délai
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    return true;
  } catch (err) {
    log.error('Failed to download media:', err);
    return false;
  }
}

/**
 * Télécharge plusieurs fichiers média
 */
export async function downloadAllMedia(urls: string[]): Promise<{ downloaded: number; failed: number }> {
  let downloaded = 0;
  let failed = 0;

  for (let i = 0; i < urls.length; i++) {
    const success = await downloadMedia(urls[i], `media_${i + 1}${getExtensionFromUrl(urls[i])}`);
    if (success) downloaded++;
    else failed++;
    // Petit délai entre les téléchargements pour éviter le blocage du navigateur
    if (i < urls.length - 1) {
      await new Promise(resolve => setTimeout(resolve, 300));
    }
  }

  return { downloaded, failed };
}

/**
 * Ouvre la plateforme dans une fenêtre popup côte à côte avec l'app.
 * La fenêtre popup occupe la moitié droite de l'écran, l'app reste à gauche.
 * Sur mobile, utilise deep links ou ouvre un nouvel onglet.
 */
export function openPlatformPopup(platform: string): Window | null {
  const link = PLATFORM_LINKS[platform.toLowerCase()];
  if (!link) {
    log.warn('No link configured for platform:', platform);
    return null;
  }

  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  if (isMobile) {
    // Sur mobile, deep link ou nouvel onglet
    if (link.mobile) {
      const timeout = setTimeout(() => {
        window.open(link.web, '_blank');
      }, 1500);
      window.location.href = link.mobile;
      window.addEventListener('blur', () => clearTimeout(timeout), { once: true });
    } else {
      window.open(link.web, '_blank');
    }
    return null;
  }

  // Sur desktop : fenêtre popup côte à côte (moitié droite de l'écran)
  const screenW = window.screen.availWidth;
  const screenH = window.screen.availHeight;
  const popupW = Math.round(screenW / 2);
  const popupH = screenH;
  const popupX = Math.round(screenW / 2);
  const popupY = 0;

  // Fermer l'ancien popup de cette plateforme s'il existe
  const existing = openPopups.get(platform.toLowerCase());
  if (existing && !existing.closed) {
    existing.focus();
    return existing;
  }

  const popup = window.open(
    link.web,
    `basira_${platform}`,
    `width=${popupW},height=${popupH},left=${popupX},top=${popupY},menubar=no,toolbar=yes,location=yes,status=no,scrollbars=yes,resizable=yes`
  );

  if (popup) {
    openPopups.set(platform.toLowerCase(), popup);
    // Nettoyer la référence quand le popup est fermé
    const checkClosed = setInterval(() => {
      if (popup.closed) {
        openPopups.delete(platform.toLowerCase());
        clearInterval(checkClosed);
      }
    }, 1000);
  }

  return popup;
}

/**
 * Ferme le popup d'une plateforme spécifique
 */
export function closePlatformPopup(platform: string): void {
  const popup = openPopups.get(platform.toLowerCase());
  if (popup && !popup.closed) {
    popup.close();
  }
  openPopups.delete(platform.toLowerCase());
}

/**
 * Ferme tous les popups ouverts
 */
export function closeAllPopups(): void {
  for (const [key, popup] of openPopups) {
    if (!popup.closed) {
      popup.close();
    }
  }
  openPopups.clear();
}

/**
 * Vérifie si un popup est ouvert pour une plateforme
 */
export function isPlatformPopupOpen(platform: string): boolean {
  const popup = openPopups.get(platform.toLowerCase());
  return !!popup && !popup.closed;
}

/**
 * @deprecated Utiliser openPlatformPopup() à la place
 */
export function openPlatform(platform: string): boolean {
  return openPlatformPopup(platform) !== null;
}

/**
 * Retourne les infos de lien pour une plateforme
 */
export function getPlatformLink(platform: string): PlatformLink | null {
  return PLATFORM_LINKS[platform.toLowerCase()] || null;
}

/**
 * Utilise la Web Share API native (mobile) pour partager du contenu
 */
export async function shareViaNativeAPI(data: {
  text?: string;
  title?: string;
  url?: string;
  files?: File[];
}): Promise<boolean> {
  if (!navigator.share) {
    log.debug('Web Share API not available');
    return false;
  }

  try {
    // Vérifier si le partage de fichiers est supporté
    if (data.files && data.files.length > 0) {
      if (!navigator.canShare || !navigator.canShare({ files: data.files })) {
        // Partager sans les fichiers
        await navigator.share({
          title: data.title,
          text: data.text,
          url: data.url,
        });
        return true;
      }
    }

    await navigator.share(data);
    return true;
  } catch (err) {
    // L'utilisateur a annulé le partage (AbortError) - c'est normal
    if (err instanceof DOMException && err.name === 'AbortError') {
      return false;
    }
    log.error('Native share failed:', err);
    return false;
  }
}

/**
 * Vérifie si la Web Share API est disponible
 */
export function isNativeShareAvailable(): boolean {
  return typeof navigator.share === 'function';
}

/**
 * Vérifie si le partage de fichiers est supporté
 */
export function isFileShareAvailable(): boolean {
  return typeof navigator.canShare === 'function';
}

/**
 * Convertit des URLs de médias en objets File pour le partage natif
 */
export async function urlsToFiles(urls: string[]): Promise<File[]> {
  const files: File[] = [];

  for (const url of urls) {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const filename = getFilenameFromUrl(url);
      files.push(new File([blob], filename, { type: blob.type }));
    } catch (err) {
      log.error('Failed to convert URL to file:', url, err);
    }
  }

  return files;
}

/**
 * Marque un post programmé comme publié manuellement
 */
export async function markAsManuallyPublished(
  scheduledPostId: string,
  postUrl?: string
): Promise<boolean> {
  try {
    const updateData: Record<string, unknown> = {
      status: 'manually_published',
    };

    if (postUrl) {
      updateData.publish_results = { manual_post_url: postUrl };
    }

    const { error } = await supabase
      .from('scheduled_posts')
      .update(updateData)
      .eq('id', scheduledPostId);

    if (error) {
      log.error('Failed to mark post as manually published:', error);
      return false;
    }

    return true;
  } catch (err) {
    log.error('Error marking post as manually published:', err);
    return false;
  }
}

/**
 * Invalide le cache de la config plateforme (utile après modification admin)
 */
export function invalidatePlatformConfigCache(): void {
  platformConfigCache = null;
  cacheTimestamp = 0;
}

// --- Utilitaires internes ---

function getFilenameFromUrl(url: string): string {
  try {
    const pathname = new URL(url).pathname;
    const parts = pathname.split('/');
    return parts[parts.length - 1] || 'media';
  } catch {
    return 'media';
  }
}

function getExtensionFromUrl(url: string): string {
  const filename = getFilenameFromUrl(url);
  const dotIndex = filename.lastIndexOf('.');
  return dotIndex >= 0 ? filename.substring(dotIndex) : '';
}

export default {
  getPublishingMode,
  isAssistedPlatform,
  isAssistedPlatformSync,
  getAssistedPlatforms,
  splitConnectionsByMode,
  copyToClipboard,
  downloadMedia,
  downloadAllMedia,
  openPlatform,
  openPlatformPopup,
  closePlatformPopup,
  closeAllPopups,
  isPlatformPopupOpen,
  getPlatformLink,
  shareViaNativeAPI,
  isNativeShareAvailable,
  isFileShareAvailable,
  urlsToFiles,
  markAsManuallyPublished,
  invalidatePlatformConfigCache,
};

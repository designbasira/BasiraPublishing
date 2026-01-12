/**
 * Configuration OAuth pour chaque plateforme
 */

import { SocialPlatform } from '../types/social';

import { createModuleLogger } from '../utils/logger';

const log = createModuleLogger('oauth');

export interface OAuthConfig {
  clientId: string;
  clientSecret?: string;
  redirectUri: string;
  authorizationUrl: string;
  tokenUrl: string;
  scopes: string[];
  responseType: string;
}

// PRODUCTION URL - BasiraPublishing.com
const PRODUCTION_URL = 'https://basirapublishing.com';

const getRedirectUri = (platform: SocialPlatform): string => {
  // Use production URL when on the actual production domain (with or without www)
  const isProduction = window.location.hostname === 'basirapublishing.com' ||
                       window.location.hostname === 'www.basirapublishing.com';
  // Always use production URL (without www) for OAuth callbacks - platforms are strict about exact URLs
  const baseUrl = isProduction ? PRODUCTION_URL : window.location.origin;

  // Instagram uses Facebook Login, so use facebook callback
  // This avoids needing to configure a separate redirect URI for Instagram
  const callbackPlatform = platform === 'instagram' ? 'facebook' : platform;

  log.debug('Platform: ${platform}, hostname: ${window.location.hostname}, baseUrl: ${baseUrl}');

  return `${baseUrl}/auth/callback/${callbackPlatform}`;
};

// Facebook and Instagram share the same App ID
// IMPORTANT: Ces valeurs doivent être configurées dans les variables d'environnement
const FACEBOOK_APP_ID = import.meta.env.VITE_FACEBOOK_APP_ID || '';
const FACEBOOK_APP_SECRET = import.meta.env.VITE_FACEBOOK_APP_SECRET || '';

// Vérification au chargement
if (typeof window !== 'undefined' && (!FACEBOOK_APP_ID || !FACEBOOK_APP_SECRET)) {
  log.warn('Facebook credentials not configured. Set VITE_FACEBOOK_APP_ID and VITE_FACEBOOK_APP_SECRET in .env');
}

// TikTok credentials - PRODUCTION
const TIKTOK_CLIENT_KEY = import.meta.env.VITE_TIKTOK_CLIENT_KEY || 'aw6p0ajx3j6setlx';
const TIKTOK_CLIENT_SECRET = import.meta.env.VITE_TIKTOK_CLIENT_SECRET || 'Eq8DWS3JjADt6w10wKyhnyO2TVgkb5Kp';

// Twitter/X credentials - FREE PLAN (Lecture seule)
const TWITTER_CLIENT_ID = 'UnQ2MWdBNmhjWVhtQUNCdlBMRUU6MTpjaQ';
const TWITTER_CLIENT_SECRET = 'i6OGEIhwBUBVTRkpgFX3XZLUOniTuEb5PaIvDgeM_35YTdE3YM';

// YouTube credentials (Google OAuth)
const YOUTUBE_CLIENT_ID = '320918778481-neebgd9a37fv5vuh4fb47krss54amjs3.apps.googleusercontent.com';
const YOUTUBE_CLIENT_SECRET = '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';

// LinkedIn credentials
const LINKEDIN_CLIENT_ID = '860ym3xzmi7qeo';
const LINKEDIN_CLIENT_SECRET = 'WPL_AP1.nNsazkZLY3MwkyAy.dIEAEQ==';

/**
 * Configuration Instagram (via Facebook Login + Instagram Graph API)
 * Documentation: https://developers.facebook.com/docs/instagram-api/getting-started
 * NOTE: Instagram Graph API nécessite Facebook Login et une Page Facebook liée au compte Instagram Business
 *
 * IMPORTANT: Instagram utilise maintenant la même App ID que Facebook car ils partagent le même système OAuth
 */

export const instagramConfig: OAuthConfig = {
  clientId: FACEBOOK_APP_ID, // Utilise la même App ID que Facebook
  clientSecret: FACEBOOK_APP_SECRET, // Utilise le même secret que Facebook
  redirectUri: getRedirectUri('instagram'),
  // Utiliser Facebook Login pour accéder à Instagram Graph API
  authorizationUrl: 'https://www.facebook.com/v18.0/dialog/oauth',
  tokenUrl: 'https://graph.facebook.com/v18.0/oauth/access_token',
  // Scopes pour Instagram Business (Dev mode = ton compte seulement)
  // Note: Ton compte Instagram doit être un compte Business/Creator lié à une Page Facebook
  scopes: [
    'public_profile',
    'instagram_basic',            // Accès au profil Instagram Business
    'instagram_content_publish',  // Publier sur Instagram
    'instagram_manage_insights',  // Voir les analytics
    'pages_show_list',            // Voir les Pages (requis pour Instagram)
    'pages_read_engagement'       // Lire engagement des Pages
  ],
  responseType: 'code'
};

/**
 * Configuration TikTok - PRODUCTION
 * App: BasiraPublishing
 * Documentation: https://developers.tiktok.com/doc/login-kit-web
 *
 * CONFIGURATION dans TikTok Developer Portal:
 * 1. Products → "Login Kit" activé
 * 2. Scopes → user.info.basic, video.upload, video.publish
 * 3. Redirect URIs configurés:
 *    - https://basirapublishing.com/auth/callback/tiktok
 * 4. Webhooks → https://basirapublishing.com/api/webhooks/tiktok
 */
export const tiktokConfig: OAuthConfig = {
  clientId: TIKTOK_CLIENT_KEY,
  clientSecret: TIKTOK_CLIENT_SECRET,
  // Use env variable for redirect URI to ensure it matches TikTok Portal configuration
  redirectUri: import.meta.env.VITE_TIKTOK_REDIRECT_URI || getRedirectUri('tiktok'),
  authorizationUrl: 'https://www.tiktok.com/v2/auth/authorize/',
  tokenUrl: 'https://open.tiktokapis.com/v2/oauth/token/',
  // Sandbox scopes: Scopes activés dans le TikTok Portal
  scopes: [
    'user.info.basic',    // Info utilisateur basique - Included in Login Kit
    'user.info.stats',    // Statistiques utilisateur (followers, videos) - TEST
    'video.upload'        // Upload vidéos en draft - Included in Content Posting API
  ],
  responseType: 'code'
};

/**
 * Configuration YouTube (Google OAuth)
 * Documentation: https://developers.google.com/youtube/v3/guides/auth/server-side-web-apps
 */
export const youtubeConfig: OAuthConfig = {
  clientId: YOUTUBE_CLIENT_ID,
  clientSecret: YOUTUBE_CLIENT_SECRET,
  redirectUri: getRedirectUri('youtube'),
  authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenUrl: 'https://oauth2.googleapis.com/token',
  scopes: [
    'https://www.googleapis.com/auth/youtube.readonly',
    'https://www.googleapis.com/auth/youtube.upload',
    'https://www.googleapis.com/auth/userinfo.profile'
  ],
  responseType: 'code'
};

/**
 * Configuration Twitter/X (OAuth 2.0) - FREE PLAN
 * Documentation: https://developer.twitter.com/en/docs/authentication/oauth-2-0
 * NOTE: Plan Free - lecture seule (pas de publication de tweets)
 */
export const twitterConfig: OAuthConfig = {
  clientId: TWITTER_CLIENT_ID,
  clientSecret: TWITTER_CLIENT_SECRET,
  redirectUri: getRedirectUri('twitter'),
  authorizationUrl: 'https://twitter.com/i/oauth2/authorize',
  tokenUrl: 'https://api.twitter.com/2/oauth2/token',
  // FREE PLAN scopes - lecture seule uniquement
  scopes: [
    'tweet.read',      // Lecture des tweets
    'users.read',      // Lecture des profils utilisateurs
    'offline.access'   // Refresh token pour accès persistant
  ],
  responseType: 'code'
};

/**
 * Configuration LinkedIn
 * Documentation: https://docs.microsoft.com/en-us/linkedin/shared/authentication/authentication
 */
export const linkedinConfig: OAuthConfig = {
  clientId: LINKEDIN_CLIENT_ID,
  clientSecret: LINKEDIN_CLIENT_SECRET,
  redirectUri: getRedirectUri('linkedin'),
  authorizationUrl: 'https://www.linkedin.com/oauth/v2/authorization',
  tokenUrl: 'https://www.linkedin.com/oauth/v2/accessToken',
  // OpenID Connect scopes + Share on LinkedIn
  scopes: ['openid', 'profile', 'w_member_social'],
  responseType: 'code'
};

/**
 * Configuration Telegram (Login Widget)
 * Documentation: https://core.telegram.org/widgets/login
 *
 * Bot: @BasiraPublishingBot
 * Created via @BotFather - December 2025
 * Domain configuré: basirapublishing.com
 *
 * NOTE: Telegram utilise un Login Widget (pas OAuth standard)
 * L'authentification se fait via un widget JavaScript ou une popup
 *
 * IMPORTANT SÉCURITÉ:
 * - Le bot_id (partie avant le ':') est public et utilisé pour le widget
 * - Le token complet (avec le secret après ':') est SERVEUR ONLY
 * - La vérification HMAC-SHA-256 se fait via l'Edge Function telegram-verify-admin
 */
export const telegramConfig: OAuthConfig = {
  // SÉCURITÉ: Seulement l'ID du bot (partie publique), PAS le token secret
  clientId: '8534533125', // Bot ID only - extracted from bot token
  redirectUri: getRedirectUri('telegram'),
  authorizationUrl: 'https://oauth.telegram.org/auth',
  tokenUrl: '', // Telegram utilise un système différent (Login Widget)
  scopes: [], // Pas de scopes pour Telegram
  responseType: 'code'
};

/**
 * Configuration Facebook
 * Documentation: https://developers.facebook.com/docs/facebook-login/web
 *
 * CONFIGURATION REQUISE dans Meta Developer Portal:
 * 1. Créer une app sur developers.facebook.com
 * 2. Ajouter les Redirect URIs:
 *    - http://localhost:3000/auth/callback/facebook (dev)
 *    - http://localhost:5173/auth/callback/facebook (Vite dev)
 *    - https://basirapublishing.com/auth/callback/facebook (prod)
 * 3. Ajouter les comptes testeurs dans "Rôles" (mode développement)
 * 4. Configurer VITE_FACEBOOK_APP_ID et VITE_FACEBOOK_APP_SECRET dans .env
 */

export const facebookConfig: OAuthConfig = {
  clientId: FACEBOOK_APP_ID,
  clientSecret: FACEBOOK_APP_SECRET,
  redirectUri: getRedirectUri('facebook'),
  authorizationUrl: 'https://www.facebook.com/v18.0/dialog/oauth',
  tokenUrl: 'https://graph.facebook.com/v18.0/oauth/access_token',
  // Scopes pour publier sur Pages Facebook (Dev mode = ton compte seulement)
  scopes: [
    'public_profile',
    'pages_show_list',         // Voir la liste des Pages
    'pages_read_engagement',   // Lire les stats d'engagement
    'pages_manage_posts',      // Publier sur les Pages
    'pages_read_user_content'  // Lire le contenu des Pages
  ],
  responseType: 'code'
};

/**
 * Configuration Pinterest
 * Documentation: https://developers.pinterest.com/docs/getting-started/authentication/
 * Portal: https://developers.pinterest.com/
 *
 * App: BasiraPublishing (Trial)
 * Redirect URI: https://basirapublishing.com/auth/callback/pinterest
 */
export const pinterestConfig: OAuthConfig = {
  clientId: import.meta.env.VITE_PINTEREST_APP_ID || '1538215',
  clientSecret: import.meta.env.VITE_PINTEREST_APP_SECRET || '6c625f6ecfa8579101d8a957f69b6ddbcc4e2a10',
  redirectUri: getRedirectUri('pinterest'),
  authorizationUrl: 'https://www.pinterest.com/oauth/',
  tokenUrl: 'https://api.pinterest.com/v5/oauth/token',
  // Trial mode scopes - limited permissions
  scopes: [
    'boards:read',
    'pins:read',
    'user_accounts:read'
  ],
  responseType: 'code'
};

/**
 * Configuration Snapchat (Snap Kit - Login Kit)
 * Documentation: https://developers.snap.com/snap-kit/login-kit/overview
 * Portal: https://developers.snap.com/
 *
 * CONFIGURATION REQUISE dans Snap Kit Developer Portal:
 * 1. Créer une app sur developers.snap.com
 * 2. Activer Login Kit
 * 3. Ajouter le Redirect URI: https://basirapublishing.com/auth/callback/snapchat
 * 4. Générer le Confidential Client ID + Secret
 * 5. Redirect URI: https://basirapublishing.com/auth/callback/snapchat
 * 6. Platform Identifier Origin: https://basirapublishing.com
 *
 * STATUS: PRODUCTION (Approved December 2025)
 */
export const snapchatConfig: OAuthConfig = {
  // PRODUCTION credentials - Confidential OAuth 2.0 Client ID
  clientId: (import.meta.env.VITE_SNAPCHAT_CLIENT_ID || 'a6ac5898-9f81-4f76-b90e-a920271ba7f4').trim(),
  clientSecret: (import.meta.env.VITE_SNAPCHAT_CLIENT_SECRET || 'Bf5sKStd8hgGi04BeKoXJjKhtRIN8E_mAe4WRJ8_bXg').trim(),
  redirectUri: getRedirectUri('snapchat'),
  authorizationUrl: 'https://accounts.snapchat.com/accounts/oauth2/auth',
  tokenUrl: 'https://accounts.snapchat.com/accounts/oauth2/token',
  // Login Kit scopes - format URL complet requis par Snapchat
  scopes: [
    'https://auth.snapchat.com/oauth2/api/user.display_name',
    'https://auth.snapchat.com/oauth2/api/user.bitmoji.avatar'
  ],
  responseType: 'code'
};

/**
 * Configuration WhatsApp Business
 * Documentation: https://developers.facebook.com/docs/whatsapp/business-management-api/
 */
export const whatsappConfig: OAuthConfig = {
  clientId: import.meta.env.VITE_WHATSAPP_APP_ID || '',
  clientSecret: import.meta.env.VITE_WHATSAPP_APP_SECRET || '',
  redirectUri: getRedirectUri('whatsapp'),
  authorizationUrl: 'https://www.facebook.com/v18.0/dialog/oauth',
  tokenUrl: 'https://graph.facebook.com/v18.0/oauth/access_token',
  scopes: [
    'whatsapp_business_management',
    'whatsapp_business_messaging'
  ],
  responseType: 'code'
};

/**
 * Configuration Threads (Meta)
 * Documentation: https://developers.facebook.com/docs/threads
 */
export const threadsConfig: OAuthConfig = {
  clientId: import.meta.env.VITE_THREADS_APP_ID || '',
  clientSecret: import.meta.env.VITE_THREADS_APP_SECRET || '',
  redirectUri: getRedirectUri('threads'),
  authorizationUrl: 'https://threads.net/oauth/authorize',
  tokenUrl: 'https://graph.threads.net/oauth/access_token',
  scopes: [
    'threads_basic',
    'threads_content_publish',
    'threads_manage_insights',
    'threads_manage_replies'
  ],
  responseType: 'code'
};

/**
 * Configuration Reddit
 * Documentation: https://github.com/reddit-archive/reddit/wiki/OAuth2
 */
export const redditConfig: OAuthConfig = {
  clientId: import.meta.env.VITE_REDDIT_CLIENT_ID || '',
  clientSecret: import.meta.env.VITE_REDDIT_CLIENT_SECRET || '',
  redirectUri: getRedirectUri('reddit'),
  authorizationUrl: 'https://www.reddit.com/api/v1/authorize',
  tokenUrl: 'https://www.reddit.com/api/v1/access_token',
  scopes: [
    'identity',
    'submit',
    'read',
    'mysubreddits'
  ],
  responseType: 'code'
};

/**
 * Récupère la configuration OAuth pour une plateforme
 */
export const getOAuthConfig = (platform: SocialPlatform): OAuthConfig | null => {
  const configs: Record<SocialPlatform, OAuthConfig> = {
    instagram: instagramConfig,
    tiktok: tiktokConfig,
    youtube: youtubeConfig,
    twitter: twitterConfig,
    linkedin: linkedinConfig,
    telegram: telegramConfig,
    facebook: facebookConfig,
    pinterest: pinterestConfig,
    snapchat: snapchatConfig,
    whatsapp: whatsappConfig,
    threads: threadsConfig,
    reddit: redditConfig
  };

  return configs[platform] || null;
};

/**
 * Génère l'URL d'autorisation OAuth
 */
export const generateAuthUrl = (platform: SocialPlatform): string | null => {
  const config = getOAuthConfig(platform);

  // DEBUG LOG
  log.debug('[generateAuthUrl] Platform: ${platform}', config);

  if (!config || !config.clientId) {
    log.error('OAuth config not found or incomplete for ${platform}', {
      config,
      clientId: config?.clientId,
      hasConfig: !!config
    });
    return null;
  }

  const params = new URLSearchParams({
    redirect_uri: config.redirectUri,
    response_type: config.responseType,
  });

  // TikTok uses comma-separated scopes, other platforms use space-separated
  if (platform === 'tiktok') {
    params.append('scope', config.scopes.join(','));  // Comma for TikTok
    params.append('client_key', config.clientId);     // client_key for TikTok
  } else if (platform === 'telegram') {
    // Telegram uses bot_id (just the numeric part before the colon)
    const botId = config.clientId.split(':')[0];
    params.append('bot_id', botId);
    // IMPORTANT: Use production domain without www (must match BotFather /setdomain)
    params.append('origin', 'https://basirapublishing.com');
    // Don't add scope for Telegram
  } else {
    params.append('scope', config.scopes.join(' '));  // Space for other platforms
    params.append('client_id', config.clientId);      // client_id for others
  }

  // Paramètres spécifiques par plateforme
  if (platform === 'twitter') {
    const state = generateRandomState();
    params.append('state', state);

    // IMPORTANT: Twitter OAuth 2.0 is problematic with our current implementation
    // The async nature of PKCE S256 doesn't work well with synchronous URL generation
    // For now, we'll use plain method which is simpler but Twitter may reject it
    const codeVerifier = generateCodeVerifier();
    sessionStorage.setItem('twitter_code_verifier', codeVerifier);

    log.debug('code_verifier generated:', codeVerifier.substring(0, 10) + '...');

    params.append('code_challenge', codeVerifier);
    params.append('code_challenge_method', 'plain');
  }

  if (platform === 'youtube') {
    params.append('access_type', 'offline');
    params.append('prompt', 'consent');
  }

  if (platform === 'tiktok') {
    params.append('state', generateRandomState());
    // Force TikTok to ask for login and authorization again (allows switching accounts)
    // force_verify=1: Forces re-authorization even if already authorized
    // force_login=1: Forces re-login even if already logged in to TikTok
    params.append('force_verify', '1');
    params.append('force_login', '1');
  }

  if (platform === 'facebook' || platform === 'instagram' || platform === 'whatsapp') {
    const state = generateRandomState();
    saveOAuthState(platform, state);
    params.append('state', state);
    // Force Facebook to ask for login credentials every time
    // This allows choosing which Facebook account to connect
    params.append('auth_type', 'reauthenticate');
  }

  if (platform === 'linkedin') {
    params.append('state', generateRandomState());
  }

  if (platform === 'pinterest') {
    params.append('state', generateRandomState());
  }

  if (platform === 'snapchat') {
    params.append('state', generateRandomState());
  }

  if (platform === 'threads') {
    params.append('state', generateRandomState());
  }

  if (platform === 'reddit') {
    params.append('state', generateRandomState());
    params.append('duration', 'permanent');
  }

  return `${config.authorizationUrl}?${params.toString()}`;
};

/**
 * Génère un state aléatoire pour CSRF protection
 */
export const generateRandomState = (): string => {
  return Math.random().toString(36).substring(2, 15) +
         Math.random().toString(36).substring(2, 15);
};

/**
 * Génère un code_verifier pour PKCE (43-128 caractères)
 */
export const generateCodeVerifier = (): string => {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return base64URLEncode(array);
};

/**
 * Génère un code_challenge à partir du code_verifier (SHA-256)
 */
export const generateCodeChallenge = async (verifier: string): Promise<string> => {
  const encoder = new TextEncoder();
  const data = encoder.encode(verifier);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return base64URLEncode(new Uint8Array(hash));
};

/**
 * Encode en Base64 URL-safe
 */
const base64URLEncode = (buffer: Uint8Array): string => {
  const base64 = btoa(String.fromCharCode(...buffer));
  return base64
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
};

/**
 * Sauvegarde le state dans sessionStorage pour validation
 */
export const saveOAuthState = (platform: SocialPlatform, state: string): void => {
  sessionStorage.setItem(`oauth_state_${platform}`, state);
};

/**
 * Valide le state OAuth
 */
export const validateOAuthState = (platform: SocialPlatform, state: string): boolean => {
  const savedState = sessionStorage.getItem(`oauth_state_${platform}`);
  sessionStorage.removeItem(`oauth_state_${platform}`);
  return savedState === state;
};

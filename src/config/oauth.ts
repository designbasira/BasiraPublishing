/**
 * Configuration OAuth pour chaque plateforme
 */

import { SocialPlatform } from '../types/social';

export interface OAuthConfig {
  clientId: string;
  clientSecret?: string;
  redirectUri: string;
  authorizationUrl: string;
  tokenUrl: string;
  scopes: string[];
  responseType: string;
}

const getRedirectUri = (platform: SocialPlatform): string => {
  const baseUrl = import.meta.env.VITE_APP_URL || window.location.origin;
  return `${baseUrl}/auth/callback/${platform}`;
};

/**
 * Configuration Instagram (via Facebook Login + Instagram Graph API)
 * Documentation: https://developers.facebook.com/docs/instagram-api/getting-started
 * NOTE: Instagram Graph API nécessite Facebook Login et une Page Facebook liée au compte Instagram Business
 */
export const instagramConfig: OAuthConfig = {
  clientId: import.meta.env.VITE_INSTAGRAM_CLIENT_ID || '',
  clientSecret: import.meta.env.VITE_INSTAGRAM_CLIENT_SECRET || '',
  redirectUri: getRedirectUri('instagram'),
  // Utiliser Facebook Login pour accéder à Instagram Graph API
  authorizationUrl: 'https://www.facebook.com/v18.0/dialog/oauth',
  tokenUrl: 'https://graph.facebook.com/v18.0/oauth/access_token',
  scopes: [
    'instagram_basic',
    'instagram_content_publish',
    'pages_show_list',
    'pages_read_engagement',
    'instagram_manage_comments',
    'instagram_manage_insights'
  ],
  responseType: 'code'
};

/**
 * Configuration TikTok
 * Documentation: https://developers.tiktok.com/doc/login-kit-web
 */
export const tiktokConfig: OAuthConfig = {
  clientId: import.meta.env.VITE_TIKTOK_CLIENT_KEY || '',
  clientSecret: import.meta.env.VITE_TIKTOK_CLIENT_SECRET || '',
  redirectUri: getRedirectUri('tiktok'),
  authorizationUrl: 'https://www.tiktok.com/v2/auth/authorize/',
  tokenUrl: 'https://open.tiktokapis.com/v2/oauth/token/',
  scopes: ['user.info.basic', 'video.upload', 'video.publish'],
  responseType: 'code'
};

/**
 * Configuration YouTube (Google OAuth)
 * Documentation: https://developers.google.com/youtube/v3/guides/auth/server-side-web-apps
 */
export const youtubeConfig: OAuthConfig = {
  clientId: import.meta.env.VITE_YOUTUBE_CLIENT_ID || '',
  clientSecret: import.meta.env.VITE_YOUTUBE_CLIENT_SECRET || '',
  redirectUri: getRedirectUri('youtube'),
  authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenUrl: 'https://oauth2.googleapis.com/token',
  scopes: [
    'https://www.googleapis.com/auth/youtube.upload',
    'https://www.googleapis.com/auth/youtube.readonly',
    'https://www.googleapis.com/auth/userinfo.profile'
  ],
  responseType: 'code'
};

/**
 * Configuration Twitter/X (OAuth 2.0)
 * Documentation: https://developer.twitter.com/en/docs/authentication/oauth-2-0
 */
export const twitterConfig: OAuthConfig = {
  clientId: import.meta.env.VITE_TWITTER_CLIENT_ID || '',
  clientSecret: import.meta.env.VITE_TWITTER_CLIENT_SECRET || '',
  redirectUri: getRedirectUri('twitter'),
  authorizationUrl: 'https://twitter.com/i/oauth2/authorize',
  tokenUrl: 'https://api.twitter.com/2/oauth2/token',
  scopes: ['tweet.read', 'tweet.write', 'users.read', 'offline.access'],
  responseType: 'code'
};

/**
 * Configuration LinkedIn
 * Documentation: https://docs.microsoft.com/en-us/linkedin/shared/authentication/authentication
 */
export const linkedinConfig: OAuthConfig = {
  clientId: import.meta.env.VITE_LINKEDIN_CLIENT_ID || '',
  clientSecret: import.meta.env.VITE_LINKEDIN_CLIENT_SECRET || '',
  redirectUri: getRedirectUri('linkedin'),
  authorizationUrl: 'https://www.linkedin.com/oauth/v2/authorization',
  tokenUrl: 'https://www.linkedin.com/oauth/v2/accessToken',
  scopes: ['r_liteprofile', 'w_member_social'],
  responseType: 'code'
};

/**
 * Configuration Telegram
 * Documentation: https://core.telegram.org/widgets/login
 */
export const telegramConfig: OAuthConfig = {
  clientId: import.meta.env.VITE_TELEGRAM_BOT_TOKEN || '',
  redirectUri: getRedirectUri('telegram'),
  authorizationUrl: 'https://oauth.telegram.org/auth',
  tokenUrl: '', // Telegram utilise un système différent
  scopes: [],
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
    telegram: telegramConfig
  };

  return configs[platform] || null;
};

/**
 * Génère l'URL d'autorisation OAuth
 */
export const generateAuthUrl = (platform: SocialPlatform): string | null => {
  const config = getOAuthConfig(platform);
  if (!config || !config.clientId) {
    console.error(`OAuth config not found or incomplete for ${platform}`);
    return null;
  }

  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: config.responseType,
    scope: config.scopes.join(' '),
  });

  // Paramètres spécifiques par plateforme
  if (platform === 'twitter') {
    params.append('state', generateRandomState());
    params.append('code_challenge', 'challenge');
    params.append('code_challenge_method', 'plain');
  }

  if (platform === 'youtube') {
    params.append('access_type', 'offline');
    params.append('prompt', 'consent');
  }

  if (platform === 'tiktok') {
    params.append('state', generateRandomState());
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

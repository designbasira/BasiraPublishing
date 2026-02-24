/**
 * Types pour le système de publication multi-réseaux sociaux
 */

export type SocialPlatform =
  // Originaux
  | 'instagram'
  | 'tiktok'
  | 'youtube'
  | 'twitter'
  | 'linkedin'
  | 'telegram'
  | 'facebook'
  | 'pinterest'
  | 'snapchat'
  | 'whatsapp'
  | 'threads'
  | 'reddit'
  // Afrique
  | 'facebook-messenger'
  | 'viber'
  | 'imo'
  | 'ayoba'
  | 'eskimi'
  | 'nairaland'
  | 'tiktok-lite'
  // Amérique du Nord
  | 'discord'
  | 'twitch'
  | 'tumblr'
  | 'bereal'
  | 'nextdoor'
  | 'quora'
  | 'patreon'
  | 'substack'
  | 'bluesky'
  | 'mastodon'
  | 'truth-social'
  | 'clubhouse'
  // Amérique du Sud
  | 'kwai'
  | 'likee'
  // Europe
  | 'vkontakte'
  | 'odnoklassniki'
  | 'tenten'
  | 'jodel'
  // Asie
  | 'wechat'
  | 'qq'
  | 'qzone'
  | 'sina-weibo'
  | 'douyin'
  | 'xiaohongshu'
  | 'bilibili'
  | 'line'
  | 'kakaotalk'
  | 'kakaostory'
  | 'zalo'
  | 'naver-band'
  | 'sharechat'
  | 'moj'
  | 'chingari';

export interface OAuthTokens {
  access_token: string;
  refresh_token?: string;
  expires_at?: number;
  token_type?: string;
  scope?: string;
}

export interface SocialAccount {
  id: string;
  user_id: string;
  platform: SocialPlatform;
  username: string;
  access_token: string;
  refresh_token?: string;
  expires_at?: Date | string;
  followers_count?: string;
  posts_count?: string;
  profile_data?: Record<string, any>;
  connected: boolean;
  last_sync_at?: Date | string;
  project_id?: string;
  external_account_id?: string;
  created_at?: Date | string;
}

export interface PostContent {
  text: string;
  media?: MediaItem[];
  platforms: SocialPlatform[];
}

export interface MediaItem {
  type: 'image' | 'video';
  url: string;
  alt?: string;
}

export interface PostStatus {
  id: string;
  post_id: string;
  platform: SocialPlatform;
  status: 'pending' | 'publishing' | 'published' | 'failed';
  platform_post_id?: string;
  error_message?: string;
  published_at?: Date;
  attempt_count: number;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface PublishResult {
  success: boolean;
  platform_post_id?: string;
  error?: string;
}


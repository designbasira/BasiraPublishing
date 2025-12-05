// Token utilities for OAuth management
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

export interface TokenRefreshConfig {
  platform: string;
  tokenUrl: string;
  clientId: string;
  clientSecret: string;
  grantType?: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  token_type?: string;
  scope?: string;
}

export interface SocialConnection {
  id: string;
  user_id: string;
  platform: string;
  username: string;
  access_token: string;
  refresh_token?: string;
  expires_at?: string;
  connected: boolean;
  external_account_id?: string;
  profile_data?: {
    chat_id?: string;
    chat_title?: string;
    chat_username?: string;
    chat_type?: string;
    [key: string]: unknown;
  };
}

// Platform-specific token refresh configurations
export const platformConfigs: Record<string, Omit<TokenRefreshConfig, 'clientId' | 'clientSecret'>> = {
  facebook: {
    platform: 'facebook',
    tokenUrl: 'https://graph.facebook.com/v18.0/oauth/access_token',
    grantType: 'fb_exchange_token',
  },
  instagram: {
    platform: 'instagram',
    tokenUrl: 'https://graph.facebook.com/v18.0/oauth/access_token',
    grantType: 'fb_exchange_token',
  },
  youtube: {
    platform: 'youtube',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    grantType: 'refresh_token',
  },
  tiktok: {
    platform: 'tiktok',
    tokenUrl: 'https://open.tiktokapis.com/v2/oauth/token/',
    grantType: 'refresh_token',
  },
  twitter: {
    platform: 'twitter',
    tokenUrl: 'https://api.twitter.com/2/oauth2/token',
    grantType: 'refresh_token',
  },
  linkedin: {
    platform: 'linkedin',
    tokenUrl: 'https://www.linkedin.com/oauth/v2/accessToken',
    grantType: 'refresh_token',
  },
  pinterest: {
    platform: 'pinterest',
    tokenUrl: 'https://api.pinterest.com/v5/oauth/token',
    grantType: 'refresh_token',
  },
  reddit: {
    platform: 'reddit',
    tokenUrl: 'https://www.reddit.com/api/v1/access_token',
    grantType: 'refresh_token',
  },
  threads: {
    platform: 'threads',
    tokenUrl: 'https://graph.threads.net/refresh_access_token',
    grantType: 'th_refresh_token',
  },
  snapchat: {
    platform: 'snapchat',
    tokenUrl: 'https://accounts.snapchat.com/login/oauth2/access_token',
    grantType: 'refresh_token',
  },
};

/**
 * Check if a token is expired or about to expire (within 5 minutes)
 */
export function isTokenExpired(expiresAt: string | null | undefined): boolean {
  if (!expiresAt) return false; // No expiration = assume valid

  const expirationTime = new Date(expiresAt).getTime();
  const now = Date.now();
  const bufferMs = 5 * 60 * 1000; // 5 minutes buffer

  return now >= (expirationTime - bufferMs);
}

/**
 * Refresh token for Facebook/Instagram (uses token exchange)
 */
export async function refreshFacebookToken(
  accessToken: string,
  clientId: string,
  clientSecret: string
): Promise<TokenResponse> {
  const params = new URLSearchParams({
    grant_type: 'fb_exchange_token',
    client_id: clientId,
    client_secret: clientSecret,
    fb_exchange_token: accessToken,
  });

  const response = await fetch(
    `https://graph.facebook.com/v18.0/oauth/access_token?${params.toString()}`,
    { method: 'GET' }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Facebook token refresh failed: ${error}`);
  }

  return response.json();
}

/**
 * Refresh token for Google/YouTube
 */
export async function refreshGoogleToken(
  refreshToken: string,
  clientId: string,
  clientSecret: string
): Promise<TokenResponse> {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Google token refresh failed: ${error}`);
  }

  return response.json();
}

/**
 * Refresh token for TikTok
 */
export async function refreshTikTokToken(
  refreshToken: string,
  clientKey: string,
  clientSecret: string
): Promise<TokenResponse> {
  const response = await fetch('https://open.tiktokapis.com/v2/oauth/token/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_key: clientKey,
      client_secret: clientSecret,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`TikTok token refresh failed: ${error}`);
  }

  const data = await response.json();

  // TikTok returns tokens in a nested structure
  if (data.data) {
    return {
      access_token: data.data.access_token,
      refresh_token: data.data.refresh_token,
      expires_in: data.data.expires_in,
      token_type: data.data.token_type,
      scope: data.data.scope,
    };
  }

  return data;
}

/**
 * Refresh token for Twitter
 */
export async function refreshTwitterToken(
  refreshToken: string,
  clientId: string,
  clientSecret: string
): Promise<TokenResponse> {
  const credentials = btoa(`${clientId}:${clientSecret}`);

  const response = await fetch('https://api.twitter.com/2/oauth2/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': `Basic ${credentials}`,
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Twitter token refresh failed: ${error}`);
  }

  return response.json();
}

/**
 * Refresh token for LinkedIn
 */
export async function refreshLinkedInToken(
  refreshToken: string,
  clientId: string,
  clientSecret: string
): Promise<TokenResponse> {
  const response = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`LinkedIn token refresh failed: ${error}`);
  }

  return response.json();
}

/**
 * Refresh token for Pinterest
 */
export async function refreshPinterestToken(
  refreshToken: string,
  clientId: string,
  clientSecret: string
): Promise<TokenResponse> {
  const credentials = btoa(`${clientId}:${clientSecret}`);

  const response = await fetch('https://api.pinterest.com/v5/oauth/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': `Basic ${credentials}`,
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Pinterest token refresh failed: ${error}`);
  }

  return response.json();
}

/**
 * Refresh token for Reddit
 */
export async function refreshRedditToken(
  refreshToken: string,
  clientId: string,
  clientSecret: string
): Promise<TokenResponse> {
  const credentials = btoa(`${clientId}:${clientSecret}`);

  const response = await fetch('https://www.reddit.com/api/v1/access_token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': `Basic ${credentials}`,
      'User-Agent': 'BasiraPublishing/1.0',
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Reddit token refresh failed: ${error}`);
  }

  return response.json();
}

/**
 * Refresh token for Threads (Meta)
 */
export async function refreshThreadsToken(
  accessToken: string
): Promise<TokenResponse> {
  const params = new URLSearchParams({
    grant_type: 'th_refresh_token',
    access_token: accessToken,
  });

  const response = await fetch(
    `https://graph.threads.net/refresh_access_token?${params.toString()}`,
    { method: 'GET' }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Threads token refresh failed: ${error}`);
  }

  return response.json();
}

/**
 * Generic token refresh dispatcher
 */
export async function refreshToken(
  connection: SocialConnection,
  secrets: Record<string, string>
): Promise<TokenResponse | null> {
  const platform = connection.platform;

  switch (platform) {
    case 'facebook':
    case 'instagram':
      return refreshFacebookToken(
        connection.access_token,
        secrets.FACEBOOK_APP_ID,
        secrets.FACEBOOK_APP_SECRET
      );

    case 'youtube':
      if (!connection.refresh_token) return null;
      return refreshGoogleToken(
        connection.refresh_token,
        secrets.YOUTUBE_CLIENT_ID,
        secrets.YOUTUBE_CLIENT_SECRET
      );

    case 'tiktok':
      if (!connection.refresh_token) return null;
      return refreshTikTokToken(
        connection.refresh_token,
        secrets.TIKTOK_CLIENT_KEY,
        secrets.TIKTOK_CLIENT_SECRET
      );

    case 'twitter':
      if (!connection.refresh_token) return null;
      return refreshTwitterToken(
        connection.refresh_token,
        secrets.TWITTER_CLIENT_ID,
        secrets.TWITTER_CLIENT_SECRET
      );

    case 'linkedin':
      if (!connection.refresh_token) return null;
      return refreshLinkedInToken(
        connection.refresh_token,
        secrets.LINKEDIN_CLIENT_ID,
        secrets.LINKEDIN_CLIENT_SECRET
      );

    case 'pinterest':
      if (!connection.refresh_token) return null;
      return refreshPinterestToken(
        connection.refresh_token,
        secrets.PINTEREST_CLIENT_ID,
        secrets.PINTEREST_CLIENT_SECRET
      );

    case 'reddit':
      if (!connection.refresh_token) return null;
      return refreshRedditToken(
        connection.refresh_token,
        secrets.REDDIT_CLIENT_ID,
        secrets.REDDIT_CLIENT_SECRET
      );

    case 'threads':
      return refreshThreadsToken(connection.access_token);

    default:
      console.log(`No refresh implementation for platform: ${platform}`);
      return null;
  }
}

/**
 * Get Supabase admin client
 */
export function getSupabaseAdmin() {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Get OAuth secrets from environment
 */
export function getOAuthSecrets(): Record<string, string> {
  return {
    FACEBOOK_APP_ID: Deno.env.get('FACEBOOK_APP_ID') || '',
    FACEBOOK_APP_SECRET: Deno.env.get('FACEBOOK_APP_SECRET') || '',
    YOUTUBE_CLIENT_ID: Deno.env.get('YOUTUBE_CLIENT_ID') || '',
    YOUTUBE_CLIENT_SECRET: Deno.env.get('YOUTUBE_CLIENT_SECRET') || '',
    TIKTOK_CLIENT_KEY: Deno.env.get('TIKTOK_CLIENT_KEY') || '',
    TIKTOK_CLIENT_SECRET: Deno.env.get('TIKTOK_CLIENT_SECRET') || '',
    TWITTER_CLIENT_ID: Deno.env.get('TWITTER_CLIENT_ID') || '',
    TWITTER_CLIENT_SECRET: Deno.env.get('TWITTER_CLIENT_SECRET') || '',
    LINKEDIN_CLIENT_ID: Deno.env.get('LINKEDIN_CLIENT_ID') || '',
    LINKEDIN_CLIENT_SECRET: Deno.env.get('LINKEDIN_CLIENT_SECRET') || '',
    PINTEREST_CLIENT_ID: Deno.env.get('PINTEREST_CLIENT_ID') || '',
    PINTEREST_CLIENT_SECRET: Deno.env.get('PINTEREST_CLIENT_SECRET') || '',
    REDDIT_CLIENT_ID: Deno.env.get('REDDIT_CLIENT_ID') || '',
    REDDIT_CLIENT_SECRET: Deno.env.get('REDDIT_CLIENT_SECRET') || '',
    SNAPCHAT_CLIENT_ID: Deno.env.get('SNAPCHAT_CLIENT_ID') || '',
    SNAPCHAT_CLIENT_SECRET: Deno.env.get('SNAPCHAT_CLIENT_SECRET') || '',
  };
}

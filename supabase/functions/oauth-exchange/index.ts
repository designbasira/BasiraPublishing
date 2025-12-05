// OAuth Token Exchange Edge Function
// This function handles the server-side token exchange for OAuth flows
// Required because browsers cannot make direct calls to OAuth token endpoints (CORS)

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface TokenRequest {
  platform: string;
  code: string;
  redirect_uri: string;
  code_verifier?: string; // For PKCE (Twitter)
}

// Platform configurations
const platformConfigs: Record<string, {
  tokenUrl: string;
  clientIdKey: string;
  clientSecretKey: string;
  useClientKey?: boolean; // TikTok uses client_key instead of client_id
}> = {
  twitter: {
    tokenUrl: 'https://api.twitter.com/2/oauth2/token',
    clientIdKey: 'TWITTER_CLIENT_ID',
    clientSecretKey: 'TWITTER_CLIENT_SECRET',
  },
  tiktok: {
    tokenUrl: 'https://open.tiktokapis.com/v2/oauth/token/',
    clientIdKey: 'TIKTOK_CLIENT_KEY',
    clientSecretKey: 'TIKTOK_CLIENT_SECRET',
    useClientKey: true,
  },
  youtube: {
    tokenUrl: 'https://oauth2.googleapis.com/token',
    clientIdKey: 'YOUTUBE_CLIENT_ID',
    clientSecretKey: 'YOUTUBE_CLIENT_SECRET',
  },
  facebook: {
    tokenUrl: 'https://graph.facebook.com/v18.0/oauth/access_token',
    clientIdKey: 'FACEBOOK_APP_ID',
    clientSecretKey: 'FACEBOOK_APP_SECRET',
  },
  linkedin: {
    tokenUrl: 'https://www.linkedin.com/oauth/v2/accessToken',
    clientIdKey: 'LINKEDIN_CLIENT_ID',
    clientSecretKey: 'LINKEDIN_CLIENT_SECRET',
  },
  pinterest: {
    tokenUrl: 'https://api.pinterest.com/v5/oauth/token',
    clientIdKey: 'PINTEREST_CLIENT_ID',
    clientSecretKey: 'PINTEREST_CLIENT_SECRET',
  },
  reddit: {
    tokenUrl: 'https://www.reddit.com/api/v1/access_token',
    clientIdKey: 'REDDIT_CLIENT_ID',
    clientSecretKey: 'REDDIT_CLIENT_SECRET',
  },
  threads: {
    tokenUrl: 'https://graph.threads.net/oauth/access_token',
    clientIdKey: 'THREADS_CLIENT_ID',
    clientSecretKey: 'THREADS_CLIENT_SECRET',
  },
  snapchat: {
    tokenUrl: 'https://accounts.snapchat.com/accounts/oauth2/token',
    clientIdKey: 'SNAPCHAT_CLIENT_ID',
    clientSecretKey: 'SNAPCHAT_CLIENT_SECRET',
  },
};

serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { platform, code, redirect_uri, code_verifier } = await req.json() as TokenRequest;

    console.log(`[oauth-exchange] Processing ${platform} token exchange`);

    const config = platformConfigs[platform];
    if (!config) {
      return new Response(
        JSON.stringify({ error: `Unsupported platform: ${platform}` }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get credentials from environment
    const clientId = Deno.env.get(config.clientIdKey);
    const clientSecret = Deno.env.get(config.clientSecretKey);

    if (!clientId || !clientSecret) {
      console.error(`[oauth-exchange] Missing credentials for ${platform}`);
      return new Response(
        JSON.stringify({ error: `Missing credentials for ${platform}` }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Build request body
    const body = new URLSearchParams({
      code: code,
      redirect_uri: redirect_uri,
      grant_type: 'authorization_code',
    });

    // Add client credentials based on platform
    if (config.useClientKey) {
      body.append('client_key', clientId);
      body.append('client_secret', clientSecret);
    } else {
      body.append('client_id', clientId);
      body.append('client_secret', clientSecret);
    }

    // Add code_verifier for PKCE (Twitter)
    if (code_verifier) {
      body.append('code_verifier', code_verifier);
    }

    console.log(`[oauth-exchange] Calling ${config.tokenUrl}`);

    // Special handling for platforms requiring Basic Auth
    let headers: HeadersInit = {
      'Content-Type': 'application/x-www-form-urlencoded',
    };

    // Twitter, Reddit, and Pinterest require Basic Auth header
    if (platform === 'twitter' || platform === 'reddit' || platform === 'pinterest') {
      const basicAuth = btoa(`${clientId}:${clientSecret}`);
      headers['Authorization'] = `Basic ${basicAuth}`;
      // These platforms don't want client_id/secret in body when using Basic Auth
      body.delete('client_id');
      body.delete('client_secret');
      console.log(`[oauth-exchange] Using Basic Auth for ${platform}`);
    }

    const response = await fetch(config.tokenUrl, {
      method: 'POST',
      headers,
      body: body.toString(),
    });

    const responseText = await response.text();
    console.log(`[oauth-exchange] Response status: ${response.status}`);

    if (!response.ok) {
      console.error(`[oauth-exchange] Error response: ${responseText}`);
      return new Response(
        JSON.stringify({
          error: 'Token exchange failed',
          details: responseText,
          status: response.status
        }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse response (handle both JSON and form-encoded responses)
    let data;
    try {
      data = JSON.parse(responseText);
    } catch {
      // Some platforms return form-encoded data
      data = Object.fromEntries(new URLSearchParams(responseText));
    }

    console.log(`[oauth-exchange] Token exchange successful for ${platform}`);

    return new Response(
      JSON.stringify(data),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('[oauth-exchange] Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

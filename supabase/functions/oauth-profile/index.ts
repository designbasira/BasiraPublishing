// OAuth Profile Fetch Edge Function
// This function fetches user profile from social platforms
// Required because browsers cannot make direct calls to some OAuth APIs (CORS)

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface ProfileRequest {
  platform: string;
  access_token: string;
}

// Profile URLs for each platform
const profileUrls: Record<string, string> = {
  twitter: 'https://api.twitter.com/2/users/me?user.fields=profile_image_url,public_metrics',
  tiktok: 'https://open.tiktokapis.com/v2/user/info/?fields=open_id,union_id,avatar_url,display_name,follower_count,video_count',
  linkedin: 'https://api.linkedin.com/v2/userinfo', // OpenID Connect userinfo endpoint
  pinterest: 'https://api.pinterest.com/v5/user_account',
  reddit: 'https://oauth.reddit.com/api/v1/me',
  threads: 'https://graph.threads.net/me?fields=id,username,threads_profile_picture_url',
  // Snapchat Login Kit - uses /v1/me endpoint for user info
  // Returns: externalId, displayName, bitmoji (avatar)
  snapchat: 'https://kit.snapchat.com/v1/me',
};

serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { platform, access_token } = await req.json() as ProfileRequest;

    console.log(`[oauth-profile] Fetching profile for ${platform}`);

    const profileUrl = profileUrls[platform];
    if (!profileUrl) {
      return new Response(
        JSON.stringify({ error: `Profile fetch not supported for: ${platform}` }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Build headers based on platform
    let headers: HeadersInit = {
      'Authorization': `Bearer ${access_token}`,
    };

    // Reddit requires User-Agent
    if (platform === 'reddit') {
      headers['User-Agent'] = 'BasiraPublishing/1.0';
    }

    // TikTok requires Content-Type
    if (platform === 'tiktok') {
      headers['Content-Type'] = 'application/json';
    }

    console.log(`[oauth-profile] Calling ${profileUrl}`);

    let response;

    // Snapchat uses GraphQL POST request
    if (platform === 'snapchat') {
      response = await fetch(profileUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: '{me{displayName bitmoji{avatar} externalId}}'
        }),
      });
    } else {
      response = await fetch(profileUrl, {
        method: 'GET',
        headers,
      });
    }

    const responseText = await response.text();
    console.log(`[oauth-profile] Response status: ${response.status}`);

    if (!response.ok) {
      console.error(`[oauth-profile] Error response: ${responseText}`);
      return new Response(
        JSON.stringify({
          error: 'Profile fetch failed',
          details: responseText,
          status: response.status
        }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse response
    let data;
    try {
      data = JSON.parse(responseText);
    } catch {
      data = { raw: responseText };
    }

    console.log(`[oauth-profile] Profile fetch successful for ${platform}`);

    return new Response(
      JSON.stringify(data),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('[oauth-profile] Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// Edge Function: schedule-processor
// Processes scheduled posts that are due for publication
// Should be called by Supabase Cron Job every minute

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders, handleCors } from '../_shared/cors.ts';
import {
  getSupabaseAdmin,
  getOAuthSecrets,
  isTokenExpired,
  refreshToken,
  SocialConnection,
} from '../_shared/token-utils.ts';

interface ScheduledPost {
  id: string;
  user_id: string;
  content: string;
  account_ids: string[];
  platform_formats?: Record<string, string>;
  media_type?: 'image' | 'video' | 'carousel';
  image_urls?: string[];
  video_url?: string;
  scheduled_at: string;
  status: 'pending' | 'processing' | 'published' | 'failed' | 'cancelled';
}

interface PublishResult {
  connectionId: string;
  platform: string;
  username: string;
  success: boolean;
  postId?: string;
  postUrl?: string;
  error?: string;
}

// Import publish functions from publish-post
async function publishToFacebook(
  connection: SocialConnection,
  content: { text: string; media_urls?: string[]; media_type?: string }
): Promise<{ postId: string; postUrl?: string }> {
  const pageId = connection.external_account_id;

  if (!pageId) {
    throw new Error('No Facebook page ID found');
  }

  if (!content.media_urls || content.media_urls.length === 0) {
    const response = await fetch(
      `https://graph.facebook.com/v18.0/${pageId}/feed`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: content.text,
          access_token: connection.access_token,
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Facebook API error');
    }

    const data = await response.json();
    return {
      postId: data.id,
      postUrl: `https://facebook.com/${data.id}`,
    };
  }

  if (content.media_type === 'image' && content.media_urls.length === 1) {
    const response = await fetch(
      `https://graph.facebook.com/v18.0/${pageId}/photos`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: content.media_urls[0],
          caption: content.text,
          access_token: connection.access_token,
        }),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Facebook photo API error');
    }

    const data = await response.json();
    return {
      postId: data.id,
      postUrl: `https://facebook.com/${data.id}`,
    };
  }

  throw new Error('Unsupported media type for Facebook');
}

async function publishToInstagram(
  connection: SocialConnection,
  content: { text: string; media_urls?: string[]; media_type?: string }
): Promise<{ postId: string; postUrl?: string }> {
  const igUserId = connection.external_account_id;

  if (!igUserId) {
    throw new Error('No Instagram user ID found');
  }

  if (!content.media_urls || content.media_urls.length === 0) {
    throw new Error('Instagram requires at least one media file');
  }

  const containerResponse = await fetch(
    `https://graph.facebook.com/v18.0/${igUserId}/media`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        image_url: content.media_urls[0],
        caption: content.text,
        access_token: connection.access_token,
      }),
    }
  );

  if (!containerResponse.ok) {
    const error = await containerResponse.json();
    throw new Error(error.error?.message || 'Instagram container creation failed');
  }

  const containerData = await containerResponse.json();
  const containerId = containerData.id;

  const publishResponse = await fetch(
    `https://graph.facebook.com/v18.0/${igUserId}/media_publish`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        creation_id: containerId,
        access_token: connection.access_token,
      }),
    }
  );

  if (!publishResponse.ok) {
    const error = await publishResponse.json();
    throw new Error(error.error?.message || 'Instagram publish failed');
  }

  const publishData = await publishResponse.json();
  return {
    postId: publishData.id,
    postUrl: `https://instagram.com/p/${publishData.id}`,
  };
}

async function publishToTikTok(
  connection: SocialConnection,
  content: { text: string; media_urls?: string[]; media_type?: string }
): Promise<{ postId: string; postUrl?: string }> {
  if (!content.media_urls || content.media_urls.length === 0) {
    throw new Error('TikTok requires a video file');
  }

  const initResponse = await fetch(
    'https://open.tiktokapis.com/v2/post/publish/video/init/',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${connection.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        post_info: {
          title: content.text.substring(0, 150),
          privacy_level: 'PUBLIC_TO_EVERYONE',
        },
        source_info: {
          source: 'PULL_FROM_URL',
          video_url: content.media_urls[0],
        },
      }),
    }
  );

  if (!initResponse.ok) {
    const error = await initResponse.json();
    throw new Error(error.error?.message || 'TikTok upload initialization failed');
  }

  const initData = await initResponse.json();
  return {
    postId: initData.data?.publish_id || 'pending',
    postUrl: undefined,
  };
}

async function publishToLinkedIn(
  connection: SocialConnection,
  content: { text: string; media_urls?: string[]; media_type?: string }
): Promise<{ postId: string; postUrl?: string }> {
  const personUrn = `urn:li:person:${connection.external_account_id}`;

  const postBody = {
    author: personUrn,
    lifecycleState: 'PUBLISHED',
    specificContent: {
      'com.linkedin.ugc.ShareContent': {
        shareCommentary: {
          text: content.text,
        },
        shareMediaCategory: 'NONE',
      },
    },
    visibility: {
      'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
    },
  };

  const response = await fetch('https://api.linkedin.com/v2/ugcPosts', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${connection.access_token}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0',
    },
    body: JSON.stringify(postBody),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'LinkedIn API error');
  }

  const data = await response.json();
  return {
    postId: data.id,
    postUrl: `https://linkedin.com/feed/update/${data.id}`,
  };
}

async function publishToThreads(
  connection: SocialConnection,
  content: { text: string; media_urls?: string[]; media_type?: string }
): Promise<{ postId: string; postUrl?: string }> {
  const userId = connection.external_account_id;

  if (!userId) {
    throw new Error('No Threads user ID found');
  }

  const createResponse = await fetch(
    `https://graph.threads.net/v1.0/${userId}/threads`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        media_type: content.media_urls?.length ? 'IMAGE' : 'TEXT',
        text: content.text,
        image_url: content.media_urls?.[0],
        access_token: connection.access_token,
      }),
    }
  );

  if (!createResponse.ok) {
    const error = await createResponse.json();
    throw new Error(error.error?.message || 'Threads creation failed');
  }

  const createData = await createResponse.json();

  const publishResponse = await fetch(
    `https://graph.threads.net/v1.0/${userId}/threads_publish`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        creation_id: createData.id,
        access_token: connection.access_token,
      }),
    }
  );

  if (!publishResponse.ok) {
    const error = await publishResponse.json();
    throw new Error(error.error?.message || 'Threads publish failed');
  }

  const publishData = await publishResponse.json();
  return {
    postId: publishData.id,
    postUrl: `https://threads.net/@${connection.username}/post/${publishData.id}`,
  };
}

async function publishToPlatform(
  connection: SocialConnection,
  content: { text: string; media_urls?: string[]; media_type?: string }
): Promise<{ postId: string; postUrl?: string }> {
  switch (connection.platform) {
    case 'facebook':
      return publishToFacebook(connection, content);
    case 'instagram':
      return publishToInstagram(connection, content);
    case 'tiktok':
      return publishToTikTok(connection, content);
    case 'linkedin':
      return publishToLinkedIn(connection, content);
    case 'threads':
      return publishToThreads(connection, content);
    case 'twitter':
      throw new Error('Twitter publishing requires Basic or Pro API plan');
    case 'youtube':
      throw new Error('YouTube video publishing not yet implemented');
    case 'pinterest':
      throw new Error('Pinterest publishing requires board_id - not yet implemented');
    case 'reddit':
      throw new Error('Reddit publishing requires subreddit selection - not yet implemented');
    default:
      throw new Error(`Unsupported platform: ${connection.platform}`);
  }
}

async function processScheduledPost(
  supabase: ReturnType<typeof createClient>,
  post: ScheduledPost,
  secrets: Record<string, string>
): Promise<{
  success: boolean;
  results: PublishResult[];
}> {
  const results: PublishResult[] = [];
  let successCount = 0;

  // Mark post as processing
  await supabase
    .from('scheduled_posts')
    .update({ status: 'processing' })
    .eq('id', post.id);

  // Fetch connections for this post
  const { data: connections, error: connError } = await supabase
    .from('social_connections')
    .select('*')
    .eq('user_id', post.user_id)
    .in('id', post.account_ids)
    .eq('connected', true);

  if (connError || !connections || connections.length === 0) {
    await supabase
      .from('scheduled_posts')
      .update({
        status: 'failed',
        error_message: 'No valid connections found',
      })
      .eq('id', post.id);

    return { success: false, results: [] };
  }

  // Process each connection
  for (const connection of connections as SocialConnection[]) {
    const result: PublishResult = {
      connectionId: connection.id,
      platform: connection.platform,
      username: connection.username,
      success: false,
    };

    try {
      // Refresh token if needed
      if (isTokenExpired(connection.expires_at)) {
        console.log(`[schedule-processor] Refreshing token for ${connection.platform}:${connection.username}`);

        const newTokens = await refreshToken(connection, secrets);

        if (newTokens) {
          const expiresAt = newTokens.expires_in
            ? new Date(Date.now() + newTokens.expires_in * 1000).toISOString()
            : null;

          await supabase
            .from('social_connections')
            .update({
              access_token: newTokens.access_token,
              refresh_token: newTokens.refresh_token || connection.refresh_token,
              expires_at: expiresAt,
              updated_at: new Date().toISOString(),
            })
            .eq('id', connection.id);

          connection.access_token = newTokens.access_token;
        } else {
          throw new Error('Token refresh failed');
        }
      }

      // Publish
      const publishResult = await publishToPlatform(connection, {
        text: post.content,
        media_urls: post.image_urls || (post.video_url ? [post.video_url] : undefined),
        media_type: post.media_type,
      });

      result.success = true;
      result.postId = publishResult.postId;
      result.postUrl = publishResult.postUrl;
      successCount++;

      console.log(`[schedule-processor] Published to ${connection.platform}:${connection.username}`);
    } catch (error) {
      result.error = error instanceof Error ? error.message : 'Unknown error';
      console.error(`[schedule-processor] Failed to publish to ${connection.platform}:`, error);
    }

    results.push(result);
  }

  // Update post status
  const finalStatus = successCount > 0 ? 'published' : 'failed';
  const errorMessage = successCount === 0
    ? results.map(r => `${r.platform}: ${r.error}`).join('; ')
    : null;

  await supabase
    .from('scheduled_posts')
    .update({
      status: finalStatus,
      published_at: successCount > 0 ? new Date().toISOString() : null,
      error_message: errorMessage,
      publish_results: results,
    })
    .eq('id', post.id);

  // Create notification for user
  try {
    const postTitle = post.content.substring(0, 50) + (post.content.length > 50 ? '...' : '');

    if (successCount > 0) {
      const platforms = results.filter(r => r.success).map(r => r.platform);
      await supabase.from('notifications').insert({
        user_id: post.user_id,
        type: 'post_published',
        title: 'Publication programmée effectuée',
        message: `Votre publication "${postTitle}" a été publiée sur ${platforms.join(', ')}`,
        data: { post_id: post.id, results },
      });
    } else {
      await supabase.from('notifications').insert({
        user_id: post.user_id,
        type: 'post_failed',
        title: 'Échec de publication programmée',
        message: `La publication "${postTitle}" a échoué: ${errorMessage}`,
        data: { post_id: post.id, results },
      });
    }
  } catch (notifError) {
    console.error('[schedule-processor] Failed to create notification:', notifError);
  }

  return { success: successCount > 0, results };
}

serve(async (req) => {
  // Handle CORS preflight
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  try {
    const supabase = getSupabaseAdmin();
    const secrets = getOAuthSecrets();

    // Get current time
    const now = new Date().toISOString();

    // Find all pending scheduled posts that are due
    const { data: pendingPosts, error: fetchError } = await supabase
      .from('scheduled_posts')
      .select('*')
      .eq('status', 'pending')
      .lte('scheduled_at', now)
      .order('scheduled_at', { ascending: true })
      .limit(10); // Process max 10 posts per run to avoid timeouts

    if (fetchError) {
      throw new Error(`Failed to fetch scheduled posts: ${fetchError.message}`);
    }

    if (!pendingPosts || pendingPosts.length === 0) {
      return new Response(
        JSON.stringify({
          success: true,
          message: 'No scheduled posts to process',
          processed: 0,
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );
    }

    console.log(`[schedule-processor] Found ${pendingPosts.length} posts to process`);

    const processedResults: Array<{
      postId: string;
      success: boolean;
      publishedTo: number;
      failedTo: number;
    }> = [];

    // Process each post
    for (const post of pendingPosts as ScheduledPost[]) {
      console.log(`[schedule-processor] Processing post ${post.id}`);

      const { success, results } = await processScheduledPost(supabase, post, secrets);

      processedResults.push({
        postId: post.id,
        success,
        publishedTo: results.filter(r => r.success).length,
        failedTo: results.filter(r => !r.success).length,
      });
    }

    const totalSuccess = processedResults.filter(r => r.success).length;
    const totalFailed = processedResults.filter(r => !r.success).length;

    return new Response(
      JSON.stringify({
        success: true,
        message: `Processed ${pendingPosts.length} scheduled posts`,
        processed: pendingPosts.length,
        successful: totalSuccess,
        failed: totalFailed,
        results: processedResults,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('[schedule-processor] Error:', error);

    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});

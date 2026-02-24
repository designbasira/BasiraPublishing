/**
 * Edge Function: process-scheduled-posts
 *
 * Processes scheduled posts that are due for publication.
 * This function should be called by a cron job every minute.
 *
 * It finds all posts with status 'scheduled' and scheduled_at <= now,
 * then publishes them using the publish-post function.
 *
 * For assisted platforms (Meta + Twitter + LinkedIn),
 * it creates a notification instead of publishing via API.
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { corsHeaders } from '../_shared/cors.ts';
import { getSupabaseAdmin } from '../_shared/token-utils.ts';

// All platforms use assisted publishing (popup side-by-side) until API authorization is obtained
const ASSISTED_PLATFORMS = [
  'facebook', 'instagram', 'whatsapp', 'threads',
  'twitter', 'linkedin',
  'tiktok', 'youtube', 'telegram', 'pinterest', 'reddit', 'snapchat',
  'facebook-messenger', 'viber', 'imo', 'ayoba', 'eskimi', 'nairaland', 'tiktok-lite',
  'discord', 'twitch', 'tumblr', 'bereal', 'nextdoor', 'quora', 'patreon', 'substack',
  'bluesky', 'mastodon', 'truth-social', 'clubhouse',
  'kwai', 'likee',
  'vkontakte', 'odnoklassniki', 'tenten', 'jodel',
  'wechat', 'qq', 'qzone', 'sina-weibo', 'douyin', 'xiaohongshu', 'bilibili',
  'line', 'kakaotalk', 'kakaostory', 'zalo', 'naver-band', 'sharechat', 'moj', 'chingari',
];

serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    console.log('[process-scheduled-posts] Starting scheduled posts processing...');

    const supabaseAdmin = getSupabaseAdmin();
    const now = new Date().toISOString();

    // Load assisted platforms config from DB (fallback to hardcoded list)
    let assistedPlatforms = ASSISTED_PLATFORMS;
    try {
      const { data: configData } = await supabaseAdmin
        .from('platform_publishing_config')
        .select('platform')
        .eq('publishing_mode', 'assisted');
      if (configData && configData.length > 0) {
        assistedPlatforms = configData.map((c: { platform: string }) => c.platform);
      }
    } catch (e) {
      console.warn('[process-scheduled-posts] Could not load platform config, using defaults');
    }

    // Find all pending scheduled posts that are due
    const { data: pendingPosts, error: fetchError } = await supabaseAdmin
      .from('scheduled_posts')
      .select('*')
      .eq('status', 'scheduled')
      .lte('scheduled_at', now)
      .order('scheduled_at', { ascending: true });

    if (fetchError) {
      console.error('[process-scheduled-posts] Error fetching posts:', fetchError);
      return new Response(
        JSON.stringify({
          success: false,
          error: fetchError.message,
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!pendingPosts || pendingPosts.length === 0) {
      console.log('[process-scheduled-posts] No pending posts to process');
      return new Response(
        JSON.stringify({
          success: true,
          message: 'No pending posts',
          processed: 0,
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`[process-scheduled-posts] Found ${pendingPosts.length} posts to process`);

    const results: Array<{
      postId: string;
      success: boolean;
      error?: string;
      mode?: 'direct' | 'assisted' | 'mixed';
    }> = [];

    // Process each post
    for (const post of pendingPosts) {
      console.log(`[process-scheduled-posts] Processing post ${post.id}...`);

      try {
        // Mark as processing to prevent duplicate processing
        await supabaseAdmin
          .from('scheduled_posts')
          .update({ status: 'processing' })
          .eq('id', post.id);

        // Lookup the platforms for each account_id
        const { data: connections } = await supabaseAdmin
          .from('social_connections')
          .select('id, platform')
          .in('id', post.account_ids || []);

        const connectionMap = new Map<string, string>();
        (connections || []).forEach((c: { id: string; platform: string }) => {
          connectionMap.set(c.id, c.platform.toLowerCase());
        });

        // Split account_ids into direct and assisted
        const directAccountIds: string[] = [];
        const assistedAccountIds: string[] = [];
        const assistedPlatformNames: string[] = [];

        for (const accountId of (post.account_ids || [])) {
          const platform = connectionMap.get(accountId);
          if (platform && assistedPlatforms.includes(platform)) {
            assistedAccountIds.push(accountId);
            if (!assistedPlatformNames.includes(platform)) {
              assistedPlatformNames.push(platform);
            }
          } else {
            directAccountIds.push(accountId);
          }
        }

        console.log(`[process-scheduled-posts] Post ${post.id}: ${directAccountIds.length} direct, ${assistedAccountIds.length} assisted`);

        let directSuccess = true;
        let directError: string | undefined;

        // --- Direct publishing for non-assisted accounts ---
        if (directAccountIds.length > 0) {
          const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
          const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

          const publishResponse = await fetch(
            `${supabaseUrl}/functions/v1/publish-post`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${supabaseServiceKey}`,
              },
              body: JSON.stringify({
                user_id: post.user_id,
                connection_ids: directAccountIds,
                content: (() => {
                  const allImages = post.media_urls || post.image_urls || [];
                  const httpUrls = allImages.filter((url: string) =>
                    url && (url.startsWith('http://') || url.startsWith('https://'))
                  );
                  const base64Images = allImages.filter((url: string) =>
                    url && url.startsWith('data:')
                  );

                  return {
                    text: post.content,
                    media_urls: httpUrls.length > 0 ? httpUrls : undefined,
                    media_base64: base64Images.length > 0 ? base64Images : undefined,
                    media_type: post.media_type,
                    platform_formats: post.platform_formats,
                  };
                })(),
                scheduled_post_id: post.id,
              }),
            }
          );

          const publishResult = await publishResponse.json();
          directSuccess = publishResult.success;
          directError = publishResult.message;
        }

        // --- Assisted publishing: create notification instead of API call ---
        if (assistedAccountIds.length > 0) {
          const postTitle = (post.content || '').substring(0, 50) +
            ((post.content || '').length > 50 ? '...' : '');

          // Create an in-app notification for the user
          await supabaseAdmin
            .from('notifications')
            .insert({
              user_id: post.user_id,
              type: 'assisted_publish',
              title: 'Publication prête !',
              message: `"${postTitle}" est prêt à publier sur ${assistedPlatformNames.join(', ')}. Cliquez pour publier manuellement.`,
              read: false,
              data: {
                postTitle,
                platforms: assistedPlatformNames,
                scheduledPostId: post.id,
                content: {
                  text: post.content,
                  mediaUrls: post.media_urls || post.image_urls,
                  mediaType: post.media_type,
                },
              },
              created_at: new Date().toISOString(),
            });

          console.log(`[process-scheduled-posts] Post ${post.id}: notification created for assisted platforms: ${assistedPlatformNames.join(', ')}`);
        }

        // Determine overall post status
        if (directAccountIds.length === 0 && assistedAccountIds.length > 0) {
          // All accounts are assisted -> status = notified
          await supabaseAdmin
            .from('scheduled_posts')
            .update({ status: 'notified' })
            .eq('id', post.id);

          results.push({ postId: post.id, success: true, mode: 'assisted' });
        } else if (directAccountIds.length > 0 && assistedAccountIds.length === 0) {
          // All accounts are direct -> normal status
          if (directSuccess) {
            await supabaseAdmin
              .from('scheduled_posts')
              .update({ status: 'published' })
              .eq('id', post.id);
            results.push({ postId: post.id, success: true, mode: 'direct' });
          } else {
            await supabaseAdmin
              .from('scheduled_posts')
              .update({ status: 'failed', error_message: directError })
              .eq('id', post.id);
            results.push({ postId: post.id, success: false, error: directError, mode: 'direct' });
          }
        } else {
          // Mixed: some direct, some assisted
          // If direct succeeded, mark as notified (assisted part still pending)
          // If direct failed, still mark as notified for assisted portion
          const status = directSuccess ? 'notified' : 'notified';
          await supabaseAdmin
            .from('scheduled_posts')
            .update({
              status,
              publish_results: {
                direct_success: directSuccess,
                direct_error: directError,
                assisted_platforms: assistedPlatformNames,
              },
            })
            .eq('id', post.id);

          results.push({ postId: post.id, success: true, mode: 'mixed' });
        }

        console.log(`[process-scheduled-posts] Post ${post.id} processed successfully`);

      } catch (err) {
        console.error(`[process-scheduled-posts] Error processing post ${post.id}:`, err);

        // Update post status to failed
        await supabaseAdmin
          .from('scheduled_posts')
          .update({
            status: 'failed',
            error_message: err instanceof Error ? err.message : 'Unknown error',
          })
          .eq('id', post.id);

        results.push({
          postId: post.id,
          success: false,
          error: err instanceof Error ? err.message : 'Unknown error',
        });
      }
    }

    const successful = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;

    console.log(`[process-scheduled-posts] Completed: ${successful} successful, ${failed} failed`);

    return new Response(
      JSON.stringify({
        success: true,
        processed: pendingPosts.length,
        successful,
        failed,
        results,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('[process-scheduled-posts] Error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

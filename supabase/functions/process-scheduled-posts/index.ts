/**
 * Edge Function: process-scheduled-posts
 *
 * Processes scheduled posts that are due for publication.
 * This function should be called by a cron job every minute.
 *
 * It finds all posts with status 'scheduled' and scheduled_at <= now,
 * then publishes them using the publish-post function.
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { corsHeaders } from '../_shared/cors.ts';
import { getSupabaseAdmin } from '../_shared/token-utils.ts';

serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    console.log('[process-scheduled-posts] Starting scheduled posts processing...');

    const supabaseAdmin = getSupabaseAdmin();
    const now = new Date().toISOString();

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

        // Call the publish-post function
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
              connection_ids: post.account_ids,
              content: (() => {
                // Get all image URLs from the post
                const allImages = post.media_urls || post.image_urls || [];

                // Separate HTTP URLs from base64/data URLs
                const httpUrls = allImages.filter((url: string) =>
                  url && (url.startsWith('http://') || url.startsWith('https://'))
                );
                const base64Images = allImages.filter((url: string) =>
                  url && url.startsWith('data:')
                );

                console.log(`[process-scheduled-posts] Post ${post.id}: ${httpUrls.length} HTTP URLs, ${base64Images.length} base64 images`);

                return {
                  text: post.content,
                  // Only include http/https URLs in media_urls
                  media_urls: httpUrls.length > 0 ? httpUrls : undefined,
                  // Include base64/data URLs in media_base64 for direct upload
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

        if (publishResult.success) {
          // Update post status to published
          await supabaseAdmin
            .from('scheduled_posts')
            .update({
              status: 'published',
              published_at: new Date().toISOString(),
            })
            .eq('id', post.id);

          console.log(`[process-scheduled-posts] Post ${post.id} published successfully`);
          results.push({ postId: post.id, success: true });
        } else {
          // Update post status to failed
          await supabaseAdmin
            .from('scheduled_posts')
            .update({
              status: 'failed',
              error_message: publishResult.message || 'Publication failed',
            })
            .eq('id', post.id);

          console.error(`[process-scheduled-posts] Post ${post.id} failed:`, publishResult.message);
          results.push({ postId: post.id, success: false, error: publishResult.message });
        }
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

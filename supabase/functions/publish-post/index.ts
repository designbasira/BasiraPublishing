// Edge Function: publish-post
// Securely publishes content to social media platforms
// Handles token validation, refresh, and actual API calls

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { corsHeaders, handleCors } from '../_shared/cors.ts';
import {
  getSupabaseAdmin,
  getOAuthSecrets,
  isTokenExpired,
  refreshToken,
  SocialConnection,
} from '../_shared/token-utils.ts';

interface PublishRequest {
  user_id: string;
  connection_ids: string[];
  content: {
    text: string;
    media_urls?: string[];
    media_base64?: string[]; // For direct upload (faster for Telegram)
    media_type?: 'image' | 'video' | 'carousel';
    platform_formats?: Record<string, string>;
  };
  scheduled_post_id?: string;
}

// Helper to decode base64 for direct upload
function base64ToUint8Array(base64: string): Uint8Array {
  const base64Data = base64.includes(',') ? base64.split(',')[1] : base64;
  const binaryString = atob(base64Data);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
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

// Platform-specific publishers
async function publishToFacebook(
  connection: SocialConnection,
  content: PublishRequest['content']
): Promise<{ postId: string; postUrl?: string }> {
  const pageId = connection.external_account_id;

  if (!pageId) {
    throw new Error('No Facebook page ID found');
  }

  // For text-only posts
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

  // For photo posts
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
  content: PublishRequest['content']
): Promise<{ postId: string; postUrl?: string }> {
  const igUserId = connection.external_account_id;

  if (!igUserId) {
    throw new Error('No Instagram user ID found');
  }

  if (!content.media_urls || content.media_urls.length === 0) {
    throw new Error('Instagram requires at least one media file');
  }

  // Step 1: Create media container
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

  // Step 2: Publish the container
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

async function publishToTwitter(
  connection: SocialConnection,
  content: PublishRequest['content']
): Promise<{ postId: string; postUrl?: string }> {
  // Twitter Free plan only allows read access
  // This is a placeholder for when upgraded to Basic/Pro plan
  throw new Error('Twitter publishing requires Basic or Pro API plan');
}

async function publishToYouTube(
  connection: SocialConnection,
  content: PublishRequest['content']
): Promise<{ postId: string; postUrl?: string }> {
  // YouTube requires video upload which is more complex
  // This would need to handle video upload to YouTube
  throw new Error('YouTube video publishing not yet implemented');
}

async function publishToTikTok(
  connection: SocialConnection,
  content: PublishRequest['content']
): Promise<{ postId: string; postUrl?: string }> {
  if (!content.media_urls || content.media_urls.length === 0) {
    throw new Error('TikTok requires a video file');
  }

  // TikTok Content Posting API - Initialize video upload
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
          title: content.text.substring(0, 150), // TikTok title limit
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
    postUrl: undefined, // TikTok doesn't return URL immediately
  };
}

async function publishToLinkedIn(
  connection: SocialConnection,
  content: PublishRequest['content']
): Promise<{ postId: string; postUrl?: string }> {
  const personUrn = `urn:li:person:${connection.external_account_id}`;

  const postBody: Record<string, unknown> = {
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

async function publishToPinterest(
  connection: SocialConnection,
  content: PublishRequest['content']
): Promise<{ postId: string; postUrl?: string }> {
  if (!content.media_urls || content.media_urls.length === 0) {
    throw new Error('Pinterest requires at least one image');
  }

  // Pinterest requires a board_id - this would need to be passed in the request
  throw new Error('Pinterest publishing requires board_id - not yet implemented');
}

async function publishToReddit(
  connection: SocialConnection,
  content: PublishRequest['content']
): Promise<{ postId: string; postUrl?: string }> {
  // Reddit requires subreddit selection
  throw new Error('Reddit publishing requires subreddit selection - not yet implemented');
}

async function publishToThreads(
  connection: SocialConnection,
  content: PublishRequest['content']
): Promise<{ postId: string; postUrl?: string }> {
  const userId = connection.external_account_id;

  if (!userId) {
    throw new Error('No Threads user ID found');
  }

  // Create a text post on Threads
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

  // Publish the thread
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

// Telegram Publisher
async function publishToTelegram(
  connection: SocialConnection,
  content: PublishRequest['content']
): Promise<{ postId: string; postUrl?: string }> {
  const BOT_TOKEN = Deno.env.get('TELEGRAM_BOT_TOKEN');

  if (!BOT_TOKEN) {
    throw new Error('TELEGRAM_BOT_TOKEN not configured');
  }

  // Get chat_id from profile_data (stored during connection)
  const chatId = connection.profile_data?.chat_id;

  if (!chatId) {
    throw new Error('Chat ID non configuré. Veuillez reconnecter votre compte Telegram et spécifier un canal.');
  }

  const text = content.text || '';
  const photoUrl = content.media_urls?.[0];
  const photoBase64 = content.media_base64?.[0];

  let result;

  // FAST PATH: Direct base64 upload (no need for Supabase Storage)
  if (photoBase64 && content.media_type === 'image') {
    console.log(`[Telegram] Using FAST direct base64 upload`);

    const sendPhotoUrl = `https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`;

    // Convert base64 to binary
    const imageBytes = base64ToUint8Array(photoBase64);
    const filename = `image_${Date.now()}.jpg`;

    // Create multipart form data for direct upload
    const formData = new FormData();
    formData.append('chat_id', chatId);
    formData.append('photo', new Blob([imageBytes], { type: 'image/jpeg' }), filename);
    if (text) {
      formData.append('caption', text);
      formData.append('parse_mode', 'HTML');
    }

    const photoResponse = await fetch(sendPhotoUrl, {
      method: 'POST',
      body: formData,
    });

    result = await photoResponse.json();
  }
  // URL-based upload (slower, requires image to be already uploaded to Supabase)
  else {
    // Check if we have a valid photo URL (must be http/https, not base64 or blob)
    const isValidPhotoUrl = photoUrl &&
      (photoUrl.startsWith('http://') || photoUrl.startsWith('https://')) &&
      !photoUrl.startsWith('data:') &&
      !photoUrl.startsWith('blob:');

    if (isValidPhotoUrl && content.media_type === 'image') {
      // Try to send photo with caption
      console.log(`[Telegram] Sending photo via URL: ${photoUrl.substring(0, 100)}...`);

      const sendPhotoUrl = `https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`;
      const photoResponse = await fetch(sendPhotoUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          photo: photoUrl,
          caption: text,
          parse_mode: 'HTML',
        }),
      });

      result = await photoResponse.json();

      // If photo fails, fallback to text with link
      if (!result.ok && result.description?.includes('wrong')) {
        console.log(`[Telegram] Photo failed, falling back to text message`);

        const textWithLink = text + (text ? '\n\n' : '') + '📷 ' + photoUrl;
        const sendMessageUrl = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;
        const messageResponse = await fetch(sendMessageUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: textWithLink,
            parse_mode: 'HTML',
            disable_web_page_preview: false,
          }),
        });

        result = await messageResponse.json();
      }
    } else {
      // Send text message (with image link if photo URL exists but isn't valid for Telegram)
      let finalText = text;
      if (photoUrl && !isValidPhotoUrl) {
        console.log(`[Telegram] Photo URL not valid for Telegram API, sending as text`);
      }

      const sendMessageUrl = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;
      const messageResponse = await fetch(sendMessageUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: finalText || 'Message from BasiraPublishing',
          parse_mode: 'HTML',
          disable_web_page_preview: false,
        }),
      });

      result = await messageResponse.json();
    }
  }

  if (!result.ok) {
    let errorMessage = 'Échec de la publication Telegram';
    if (result.description?.includes('chat not found')) {
      errorMessage = 'Canal/groupe introuvable';
    } else if (result.description?.includes('not enough rights')) {
      errorMessage = 'Le bot n\'a pas les droits nécessaires pour publier';
    } else if (result.description?.includes('CHAT_WRITE_FORBIDDEN')) {
      errorMessage = 'Le bot ne peut pas écrire dans ce chat';
    } else if (result.description) {
      errorMessage = result.description;
    }
    throw new Error(errorMessage);
  }

  const chatTitle = connection.profile_data?.chat_title || connection.username;
  const chatUsername = connection.profile_data?.chat_username;

  return {
    postId: result.result.message_id.toString(),
    postUrl: chatUsername ? `https://t.me/${chatUsername}/${result.result.message_id}` : undefined,
  };
}

// WhatsApp Business API Publisher
async function publishToWhatsApp(
  connection: SocialConnection,
  content: PublishRequest['content'],
  recipients?: string[]
): Promise<{ postId: string; postUrl?: string }> {
  const whatsappAccessToken = Deno.env.get('WHATSAPP_ACCESS_TOKEN');
  const whatsappPhoneId = Deno.env.get('WHATSAPP_PHONE_NUMBER_ID');

  if (!whatsappAccessToken || !whatsappPhoneId) {
    throw new Error('WhatsApp credentials not configured in environment variables');
  }

  // Si pas de destinataires fournis, utiliser external_account_id comme numéro par défaut
  // (pour compatibilité avec l'ancien système)
  const phoneNumbers = recipients && recipients.length > 0
    ? recipients
    : connection.external_account_id
    ? [connection.external_account_id]
    : [];

  if (phoneNumbers.length === 0) {
    throw new Error('No recipients specified for WhatsApp message');
  }

  const results = [];
  let successCount = 0;
  let failCount = 0;

  // Envoi à tous les destinataires
  for (const phoneNumber of phoneNumbers) {
    try {
      const url = `https://graph.facebook.com/v18.0/${whatsappPhoneId}/messages`;

      let messageData: any = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: phoneNumber,
      };

      // Déterminer le type de message
      if (content.media_urls && content.media_urls.length > 0) {
        if (content.media_type === 'image') {
          messageData.type = 'image';
          messageData.image = {
            link: content.media_urls[0],
            caption: content.text || '',
          };
        } else if (content.media_type === 'video') {
          messageData.type = 'video';
          messageData.video = {
            link: content.media_urls[0],
            caption: content.text || '',
          };
        } else {
          // Autre type de média, envoyer comme document
          messageData.type = 'document';
          messageData.document = {
            link: content.media_urls[0],
            caption: content.text || '',
            filename: content.media_urls[0].split('/').pop() || 'document',
          };
        }
      } else {
        // Message texte simple
        messageData.type = 'text';
        messageData.text = {
          body: content.text,
          preview_url: true,
        };
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${whatsappAccessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(messageData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'WhatsApp API error');
      }

      const data = await response.json();
      results.push({
        phoneNumber,
        messageId: data.messages[0].id,
        success: true,
      });
      successCount++;
    } catch (error) {
      console.error(`Failed to send to ${phoneNumber}:`, error);
      results.push({
        phoneNumber,
        error: error.message,
        success: false,
      });
      failCount++;
    }
  }

  // Si tous les envois ont échoué, throw error
  if (successCount === 0) {
    throw new Error(`Failed to send WhatsApp message to all ${failCount} recipients`);
  }

  // Retourner un résumé
  return {
    postId: `whatsapp_broadcast_${Date.now()}`,
    postUrl: undefined,
    metadata: {
      totalSent: successCount,
      totalFailed: failCount,
      recipients: results,
    },
  };
}

// Main publisher dispatcher
async function publishToplatform(
  connection: SocialConnection,
  content: PublishRequest['content']
): Promise<{ postId: string; postUrl?: string }> {
  switch (connection.platform) {
    case 'facebook':
      return publishToFacebook(connection, content);
    case 'instagram':
      return publishToInstagram(connection, content);
    case 'twitter':
      return publishToTwitter(connection, content);
    case 'youtube':
      return publishToYouTube(connection, content);
    case 'tiktok':
      return publishToTikTok(connection, content);
    case 'linkedin':
      return publishToLinkedIn(connection, content);
    case 'pinterest':
      return publishToPinterest(connection, content);
    case 'reddit':
      return publishToReddit(connection, content);
    case 'threads':
      return publishToThreads(connection, content);
    case 'telegram':
      return publishToTelegram(connection, content);
    case 'snapchat':
      // Snapchat Creative Kit requires user interaction - cannot publish automatically
      throw new Error('Snapchat utilise Creative Kit - utilisez le bouton "Partager sur Snapchat" pour publier.');
    case 'whatsapp':
      return publishToWhatsApp(connection, content);
    default:
      throw new Error(`Unsupported platform: ${connection.platform}`);
  }
}

serve(async (req) => {
  // Handle CORS preflight
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 405,
      }
    );
  }

  try {
    const supabase = getSupabaseAdmin();
    const secrets = getOAuthSecrets();

    // Parse request body
    const body: PublishRequest = await req.json();

    if (!body.user_id || !body.connection_ids || !body.content) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: user_id, connection_ids, content' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      );
    }

    // Fetch requested connections
    const { data: connections, error: fetchError } = await supabase
      .from('social_connections')
      .select('*')
      .eq('user_id', body.user_id)
      .in('id', body.connection_ids)
      .eq('connected', true);

    if (fetchError) {
      throw new Error(`Failed to fetch connections: ${fetchError.message}`);
    }

    if (!connections || connections.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No valid connections found' }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 404,
        }
      );
    }

    const results: PublishResult[] = [];
    let successCount = 0;

    // Process each connection
    for (const connection of connections as SocialConnection[]) {
      const result: PublishResult = {
        connectionId: connection.id,
        platform: connection.platform,
        username: connection.username,
        success: false,
      };

      try {
        // Check if token needs refresh
        if (isTokenExpired(connection.expires_at)) {
          console.log(`[publish-post] Refreshing expired token for ${connection.platform}:${connection.username}`);

          const newTokens = await refreshToken(connection, secrets);

          if (newTokens) {
            // Update token in database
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

            // Update local connection object for publishing
            connection.access_token = newTokens.access_token;
          } else {
            throw new Error('Token refresh failed - no new tokens returned');
          }
        }

        // Publish to the platform
        const publishResult = await publishToplatform(connection, body.content);

        result.success = true;
        result.postId = publishResult.postId;
        result.postUrl = publishResult.postUrl;
        successCount++;

        console.log(`[publish-post] Successfully published to ${connection.platform}:${connection.username}`);
      } catch (error) {
        result.error = error instanceof Error ? error.message : 'Unknown error';
        console.error(`[publish-post] Failed to publish to ${connection.platform}:${connection.username}:`, error);
      }

      results.push(result);
    }

    // Update scheduled post status if provided
    if (body.scheduled_post_id) {
      await supabase
        .from('scheduled_posts')
        .update({
          status: successCount > 0 ? 'published' : 'failed',
          published_at: successCount > 0 ? new Date().toISOString() : null,
          error_message: successCount === 0 ? 'All platforms failed' : null,
        })
        .eq('id', body.scheduled_post_id);
    }

    return new Response(
      JSON.stringify({
        success: successCount > 0,
        message: `Published to ${successCount}/${connections.length} platforms`,
        results,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('[publish-post] Error:', error);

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

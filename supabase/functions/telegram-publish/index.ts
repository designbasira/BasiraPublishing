import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { checkRateLimit, RATE_LIMITS, rateLimitResponse, getRateLimitHeaders } from '../_shared/rateLimit.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

/**
 * Edge Function: telegram-publish
 *
 * Publishes a message to a Telegram channel/group.
 * Supports text messages and photos with captions.
 *
 * Request body:
 * - chat_id: string (e.g., "-1001234567890")
 * - message: string (text content)
 * - photo_url?: string (optional - URL of image to send)
 * - photo_base64?: string (optional - base64 encoded image for direct upload - FASTER)
 * - photo_filename?: string (optional - filename for base64 image)
 * - parse_mode?: string (optional - "HTML" or "MarkdownV2", default: "HTML")
 *
 * Response:
 * - success: boolean
 * - message_id?: number (if successful)
 * - error?: string (if failed)
 */

// Helper to decode base64
function base64ToUint8Array(base64: string): Uint8Array {
  // Remove data URL prefix if present
  const base64Data = base64.includes(',') ? base64.split(',')[1] : base64;
  const binaryString = atob(base64Data);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const BOT_TOKEN = Deno.env.get('TELEGRAM_BOT_TOKEN');

    if (!BOT_TOKEN) {
      console.error('[telegram-publish] TELEGRAM_BOT_TOKEN not configured');
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Bot token non configuré'
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Authentifier l'utilisateur et appliquer le rate limiting
    const authHeader = req.headers.get('Authorization');
    let userId = 'anonymous';

    if (authHeader) {
      const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
      const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
      const supabase = createClient(supabaseUrl, supabaseServiceKey);

      const token = authHeader.replace('Bearer ', '');
      const { data: { user } } = await supabase.auth.getUser(token);
      if (user) {
        userId = user.id;
      }
    }

    // Rate limiting par utilisateur
    const rateLimitResult = await checkRateLimit(
      userId,
      RATE_LIMITS.publish,
      'telegram-publish'
    );

    if (!rateLimitResult.allowed) {
      return rateLimitResponse(rateLimitResult, RATE_LIMITS.publish);
    }

    const { chat_id, message, photo_url, photo_base64, photo_filename, parse_mode = 'HTML' } = await req.json();

    if (!chat_id) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Chat ID requis'
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!message && !photo_url && !photo_base64) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Message ou photo requis'
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`[telegram-publish] Publishing to chat: ${chat_id}`);

    let result;

    if (photo_base64) {
      // FAST PATH: Direct upload from base64 using multipart/form-data
      console.log(`[telegram-publish] Sending photo via direct upload (base64)`);

      const sendPhotoUrl = `https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`;

      // Convert base64 to binary
      const imageBytes = base64ToUint8Array(photo_base64);
      const filename = photo_filename || 'image.jpg';

      // Create multipart form data
      const formData = new FormData();
      formData.append('chat_id', chat_id);
      formData.append('photo', new Blob([imageBytes], { type: 'image/jpeg' }), filename);
      if (message) {
        formData.append('caption', message);
        formData.append('parse_mode', parse_mode);
      }

      const photoResponse = await fetch(sendPhotoUrl, {
        method: 'POST',
        body: formData,
      });

      result = await photoResponse.json();
    } else if (photo_url) {
      // Send photo with caption via URL
      console.log(`[telegram-publish] Sending photo via URL: ${photo_url}`);

      const sendPhotoUrl = `https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`;
      const photoResponse = await fetch(sendPhotoUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chat_id,
          photo: photo_url,
          caption: message || '',
          parse_mode: parse_mode,
        }),
      });

      result = await photoResponse.json();
    } else {
      // Send text message
      console.log(`[telegram-publish] Sending text message`);

      const sendMessageUrl = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;
      const messageResponse = await fetch(sendMessageUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chat_id,
          text: message,
          parse_mode: parse_mode,
          disable_web_page_preview: false,
        }),
      });

      result = await messageResponse.json();
    }

    if (!result.ok) {
      console.error('[telegram-publish] Telegram API error:', result);

      let errorMessage = 'Échec de la publication';
      if (result.description?.includes('chat not found')) {
        errorMessage = 'Canal/groupe introuvable';
      } else if (result.description?.includes('not enough rights')) {
        errorMessage = 'Le bot n\'a pas les droits nécessaires pour publier';
      } else if (result.description?.includes('CHAT_WRITE_FORBIDDEN')) {
        errorMessage = 'Le bot ne peut pas écrire dans ce chat';
      } else if (result.description) {
        errorMessage = result.description;
      }

      return new Response(
        JSON.stringify({
          success: false,
          error: errorMessage
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`[telegram-publish] Message sent successfully, ID: ${result.result.message_id}`);

    return new Response(
      JSON.stringify({
        success: true,
        message_id: result.result.message_id,
        chat_id: chat_id,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('[telegram-publish] Error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'Erreur lors de la publication'
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

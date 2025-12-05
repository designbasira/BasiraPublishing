import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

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
 * - parse_mode?: string (optional - "HTML" or "MarkdownV2", default: "HTML")
 *
 * Response:
 * - success: boolean
 * - message_id?: number (if successful)
 * - error?: string (if failed)
 */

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

    const { chat_id, message, photo_url, parse_mode = 'HTML' } = await req.json();

    if (!chat_id) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Chat ID requis'
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!message && !photo_url) {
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

    if (photo_url) {
      // Send photo with caption
      console.log(`[telegram-publish] Sending photo: ${photo_url}`);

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

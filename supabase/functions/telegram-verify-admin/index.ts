import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

/**
 * Edge Function: telegram-verify-admin
 *
 * Verifies that the BasiraPublishing bot is an admin in the specified chat
 * and can post messages.
 *
 * Request body:
 * - chat_id: string (e.g., "@channelname" or "-1001234567890")
 *
 * Response:
 * - success: boolean
 * - chat_id: string (normalized chat ID)
 * - chat_title: string (name of the channel/group)
 * - chat_type: string (channel, group, supergroup)
 * - error?: string (if success is false)
 */

serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const BOT_TOKEN = Deno.env.get('TELEGRAM_BOT_TOKEN');

    if (!BOT_TOKEN) {
      console.error('[telegram-verify-admin] TELEGRAM_BOT_TOKEN not configured');
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Bot token non configuré'
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let { chat_id } = await req.json();

    if (!chat_id) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Chat ID requis'
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Normalize chat_id: add @ prefix if it looks like a username (not a numeric ID)
    chat_id = chat_id.trim();
    if (!chat_id.startsWith('@') && !chat_id.startsWith('-') && !/^\d+$/.test(chat_id)) {
      chat_id = '@' + chat_id;
    }

    console.log(`[telegram-verify-admin] Verifying chat: ${chat_id}`);

    // Step 1: Get chat info to verify it exists and get its details
    const getChatUrl = `https://api.telegram.org/bot${BOT_TOKEN}/getChat?chat_id=${encodeURIComponent(chat_id)}`;
    const chatResponse = await fetch(getChatUrl);
    const chatResult = await chatResponse.json();

    if (!chatResult.ok) {
      console.error('[telegram-verify-admin] getChat failed:', chatResult);

      let errorMessage = 'Canal/groupe introuvable';
      if (chatResult.description?.includes('chat not found')) {
        errorMessage = 'Canal/groupe introuvable. Vérifiez le @username ou l\'ID.';
      } else if (chatResult.description?.includes('bot is not a member')) {
        errorMessage = 'Le bot n\'est pas membre de ce canal/groupe. Ajoutez @BasiraPublishingBot d\'abord.';
      }

      return new Response(
        JSON.stringify({
          success: false,
          error: errorMessage
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const chat = chatResult.result;
    console.log(`[telegram-verify-admin] Chat found: ${chat.title} (${chat.type})`);

    // Step 2: Get bot's member status in the chat
    const getMemberUrl = `https://api.telegram.org/bot${BOT_TOKEN}/getChatMember?chat_id=${encodeURIComponent(chat_id)}&user_id=${BOT_TOKEN.split(':')[0]}`;
    const memberResponse = await fetch(getMemberUrl);
    const memberResult = await memberResponse.json();

    if (!memberResult.ok) {
      console.error('[telegram-verify-admin] getChatMember failed:', memberResult);
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Impossible de vérifier les droits du bot'
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const member = memberResult.result;
    const status = member.status;

    console.log(`[telegram-verify-admin] Bot status: ${status}`);

    // Check if bot is admin with post rights
    if (status !== 'administrator' && status !== 'creator') {
      return new Response(
        JSON.stringify({
          success: false,
          error: `Le bot n'est pas administrateur. Statut actuel: ${status}. Donnez les droits admin au bot.`
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // For channels, check if bot can post messages
    if (chat.type === 'channel' && !member.can_post_messages) {
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Le bot n\'a pas le droit de publier des messages. Activez "Publier des messages" dans les droits admin.'
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Success! Return chat info
    console.log(`[telegram-verify-admin] Verification successful for ${chat.title}`);

    return new Response(
      JSON.stringify({
        success: true,
        chat_id: chat.id.toString(),
        chat_title: chat.title,
        chat_type: chat.type,
        chat_username: chat.username || null,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('[telegram-verify-admin] Error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'Erreur lors de la vérification'
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

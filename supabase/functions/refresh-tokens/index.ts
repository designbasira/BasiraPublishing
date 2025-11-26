// Edge Function: refresh-tokens
// Refreshes OAuth tokens that are expired or about to expire
// Can be called manually or via Supabase Cron Job

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { corsHeaders, handleCors } from '../_shared/cors.ts';
import {
  getSupabaseAdmin,
  getOAuthSecrets,
  isTokenExpired,
  refreshToken,
  SocialConnection,
} from '../_shared/token-utils.ts';

interface RefreshResult {
  connectionId: string;
  platform: string;
  username: string;
  success: boolean;
  error?: string;
}

serve(async (req) => {
  // Handle CORS preflight
  const corsResponse = handleCors(req);
  if (corsResponse) return corsResponse;

  try {
    const supabase = getSupabaseAdmin();
    const secrets = getOAuthSecrets();

    // Get request body for optional filtering
    let userId: string | null = null;
    let connectionId: string | null = null;
    let forceRefresh = false;

    if (req.method === 'POST') {
      try {
        const body = await req.json();
        userId = body.user_id || null;
        connectionId = body.connection_id || null;
        forceRefresh = body.force || false;
      } catch {
        // No body or invalid JSON, continue with defaults
      }
    }

    // Build query for connections to check
    let query = supabase
      .from('social_connections')
      .select('*')
      .eq('connected', true);

    if (userId) {
      query = query.eq('user_id', userId);
    }

    if (connectionId) {
      query = query.eq('id', connectionId);
    }

    const { data: connections, error: fetchError } = await query;

    if (fetchError) {
      throw new Error(`Failed to fetch connections: ${fetchError.message}`);
    }

    if (!connections || connections.length === 0) {
      return new Response(
        JSON.stringify({
          success: true,
          message: 'No connections to refresh',
          refreshed: 0,
          results: [],
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      );
    }

    const results: RefreshResult[] = [];
    let refreshedCount = 0;

    // Process each connection
    for (const connection of connections as SocialConnection[]) {
      const result: RefreshResult = {
        connectionId: connection.id,
        platform: connection.platform,
        username: connection.username,
        success: false,
      };

      try {
        // Check if token needs refresh
        if (!forceRefresh && !isTokenExpired(connection.expires_at)) {
          result.success = true;
          result.error = 'Token still valid, skipped';
          results.push(result);
          continue;
        }

        // Attempt to refresh the token
        const newTokens = await refreshToken(connection, secrets);

        if (!newTokens) {
          result.error = 'No refresh implementation or missing refresh_token';
          results.push(result);
          continue;
        }

        // Calculate new expiration time
        const expiresAt = newTokens.expires_in
          ? new Date(Date.now() + newTokens.expires_in * 1000).toISOString()
          : null;

        // Update the connection with new tokens
        const updateData: Record<string, unknown> = {
          access_token: newTokens.access_token,
          updated_at: new Date().toISOString(),
        };

        if (newTokens.refresh_token) {
          updateData.refresh_token = newTokens.refresh_token;
        }

        if (expiresAt) {
          updateData.expires_at = expiresAt;
        }

        const { error: updateError } = await supabase
          .from('social_connections')
          .update(updateData)
          .eq('id', connection.id);

        if (updateError) {
          throw new Error(`Database update failed: ${updateError.message}`);
        }

        result.success = true;
        refreshedCount++;

        // Log successful refresh
        console.log(
          `[refresh-tokens] Refreshed token for ${connection.platform}:${connection.username}`
        );
      } catch (error) {
        result.error = error instanceof Error ? error.message : 'Unknown error';
        console.error(
          `[refresh-tokens] Failed to refresh ${connection.platform}:${connection.username}:`,
          error
        );
      }

      results.push(result);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: `Processed ${connections.length} connections`,
        refreshed: refreshedCount,
        total: connections.length,
        results,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('[refresh-tokens] Error:', error);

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

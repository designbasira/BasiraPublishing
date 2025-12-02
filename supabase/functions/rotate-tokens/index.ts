/**
 * Edge Function: rotate-tokens
 *
 * SEC-004: Rotation automatique des tokens OAuth
 *
 * Cette fonction peut être appelée:
 * - Manuellement par l'utilisateur
 * - Par un Cron Job pour rotation planifiée
 * - Suite à une alerte de sécurité
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface RotationRequest {
  connection_id?: string; // Si spécifié, rotation d'une seule connexion
  user_id?: string; // Si spécifié avec service_role, rotation pour un utilisateur
  force?: boolean; // Forcer même si pas nécessaire
  reason?: string; // Raison de la rotation
  max_age_days?: number; // Âge max avant rotation (défaut: 30)
}

interface TokenRefreshResult {
  connection_id: string;
  platform: string;
  success: boolean;
  new_expires_at?: string;
  error?: string;
}

// Configuration OAuth par plateforme
const oauthConfigs: Record<string, {
  tokenUrl: string;
  getRefreshBody: (refreshToken: string, clientId: string, clientSecret: string) => URLSearchParams;
}> = {
  facebook: {
    tokenUrl: 'https://graph.facebook.com/v18.0/oauth/access_token',
    getRefreshBody: (refreshToken, clientId, clientSecret) => {
      const params = new URLSearchParams();
      params.append('grant_type', 'fb_exchange_token');
      params.append('client_id', clientId);
      params.append('client_secret', clientSecret);
      params.append('fb_exchange_token', refreshToken);
      return params;
    },
  },
  instagram: {
    tokenUrl: 'https://graph.instagram.com/refresh_access_token',
    getRefreshBody: (refreshToken, _clientId, _clientSecret) => {
      const params = new URLSearchParams();
      params.append('grant_type', 'ig_refresh_token');
      params.append('access_token', refreshToken);
      return params;
    },
  },
  youtube: {
    tokenUrl: 'https://oauth2.googleapis.com/token',
    getRefreshBody: (refreshToken, clientId, clientSecret) => {
      const params = new URLSearchParams();
      params.append('grant_type', 'refresh_token');
      params.append('refresh_token', refreshToken);
      params.append('client_id', clientId);
      params.append('client_secret', clientSecret);
      return params;
    },
  },
  tiktok: {
    tokenUrl: 'https://open.tiktokapis.com/v2/oauth/token/',
    getRefreshBody: (refreshToken, clientId, clientSecret) => {
      const params = new URLSearchParams();
      params.append('grant_type', 'refresh_token');
      params.append('refresh_token', refreshToken);
      params.append('client_key', clientId);
      params.append('client_secret', clientSecret);
      return params;
    },
  },
  twitter: {
    tokenUrl: 'https://api.twitter.com/2/oauth2/token',
    getRefreshBody: (refreshToken, clientId, _clientSecret) => {
      const params = new URLSearchParams();
      params.append('grant_type', 'refresh_token');
      params.append('refresh_token', refreshToken);
      params.append('client_id', clientId);
      return params;
    },
  },
  linkedin: {
    tokenUrl: 'https://www.linkedin.com/oauth/v2/accessToken',
    getRefreshBody: (refreshToken, clientId, clientSecret) => {
      const params = new URLSearchParams();
      params.append('grant_type', 'refresh_token');
      params.append('refresh_token', refreshToken);
      params.append('client_id', clientId);
      params.append('client_secret', clientSecret);
      return params;
    },
  },
  pinterest: {
    tokenUrl: 'https://api.pinterest.com/v5/oauth/token',
    getRefreshBody: (refreshToken, clientId, clientSecret) => {
      const params = new URLSearchParams();
      params.append('grant_type', 'refresh_token');
      params.append('refresh_token', refreshToken);
      params.append('client_id', clientId);
      params.append('client_secret', clientSecret);
      return params;
    },
  },
  reddit: {
    tokenUrl: 'https://www.reddit.com/api/v1/access_token',
    getRefreshBody: (refreshToken, _clientId, _clientSecret) => {
      const params = new URLSearchParams();
      params.append('grant_type', 'refresh_token');
      params.append('refresh_token', refreshToken);
      return params;
    },
  },
  snapchat: {
    tokenUrl: 'https://accounts.snapchat.com/accounts/oauth2/token',
    getRefreshBody: (refreshToken, clientId, clientSecret) => {
      const params = new URLSearchParams();
      params.append('grant_type', 'refresh_token');
      params.append('refresh_token', refreshToken);
      params.append('client_id', clientId);
      params.append('client_secret', clientSecret);
      return params;
    },
  },
};

// Récupérer les credentials OAuth depuis les secrets
function getOAuthCredentials(platform: string): { clientId: string; clientSecret: string } | null {
  const platformUpper = platform.toUpperCase();

  const clientId = Deno.env.get(`${platformUpper}_CLIENT_ID`) ||
    Deno.env.get(`${platformUpper}_APP_ID`) ||
    Deno.env.get(`${platformUpper}_CLIENT_KEY`);

  const clientSecret = Deno.env.get(`${platformUpper}_CLIENT_SECRET`) ||
    Deno.env.get(`${platformUpper}_APP_SECRET`);

  if (!clientId || !clientSecret) {
    return null;
  }

  return { clientId, clientSecret };
}

// Rafraîchir un token pour une plateforme spécifique
async function refreshPlatformToken(
  platform: string,
  refreshToken: string,
  accessToken: string
): Promise<{
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
} | null> {
  const config = oauthConfigs[platform];
  if (!config) {
    console.log(`No OAuth config for platform: ${platform}`);
    return null;
  }

  const credentials = getOAuthCredentials(platform);
  if (!credentials) {
    console.log(`No credentials found for platform: ${platform}`);
    return null;
  }

  // Pour certaines plateformes, utiliser l'access_token comme refresh_token
  const tokenToUse = refreshToken || accessToken;

  const headers: Record<string, string> = {
    'Content-Type': 'application/x-www-form-urlencoded',
  };

  // Reddit nécessite Basic Auth
  if (platform === 'reddit') {
    const basicAuth = btoa(`${credentials.clientId}:${credentials.clientSecret}`);
    headers['Authorization'] = `Basic ${basicAuth}`;
  }

  try {
    const body = config.getRefreshBody(tokenToUse, credentials.clientId, credentials.clientSecret);

    const response = await fetch(config.tokenUrl, {
      method: 'POST',
      headers,
      body: body.toString(),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Token refresh failed for ${platform}:`, errorText);
      return null;
    }

    const data = await response.json();

    return {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_in: data.expires_in,
    };
  } catch (error) {
    console.error(`Error refreshing token for ${platform}:`, error);
    return null;
  }
}

Deno.serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    // Client avec service role pour accès complet
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Récupérer le token utilisateur si présent
    const authHeader = req.headers.get('Authorization');
    let userId: string | null = null;

    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.replace('Bearer ', '');
      if (token !== supabaseServiceKey) {
        const { data: { user } } = await supabase.auth.getUser(token);
        userId = user?.id || null;
      }
    }

    // Parser la requête
    const body: RotationRequest = req.method === 'POST' ? await req.json() : {};
    const {
      connection_id,
      user_id: requestUserId,
      force = false,
      reason = 'scheduled',
      max_age_days = 30,
    } = body;

    // Déterminer le user_id à utiliser
    const targetUserId = requestUserId || userId;

    console.log(`[rotate-tokens] Starting rotation`, {
      targetUserId,
      connectionId: connection_id,
      force,
      reason,
    });

    // Construire la requête pour les connexions à traiter
    let query = supabase
      .from('social_connections')
      .select(`
        id,
        user_id,
        platform,
        username,
        access_token,
        refresh_token,
        expires_at,
        last_rotation_at,
        rotation_count,
        token_version,
        tokens_encrypted
      `)
      .eq('connected', true);

    if (connection_id) {
      query = query.eq('id', connection_id);
    } else if (targetUserId) {
      query = query.eq('user_id', targetUserId);
    }

    // Si pas forcé, filtrer par âge
    if (!force && !connection_id) {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - max_age_days);
      query = query.or(`last_rotation_at.is.null,last_rotation_at.lt.${cutoffDate.toISOString()}`);
    }

    const { data: connections, error: fetchError } = await query;

    if (fetchError) {
      throw fetchError;
    }

    console.log(`[rotate-tokens] Found ${connections?.length || 0} connections to process`);

    const results: TokenRefreshResult[] = [];

    // Traiter chaque connexion
    for (const connection of connections || []) {
      console.log(`[rotate-tokens] Processing ${connection.platform} - ${connection.username}`);

      // Déchiffrer les tokens si nécessaire
      let accessToken = connection.access_token;
      let refreshToken = connection.refresh_token;

      if (connection.tokens_encrypted) {
        // Utiliser la fonction de déchiffrement
        const { data: decryptedAccess } = await supabase.rpc('decrypt_token', {
          encrypted_token: accessToken,
        });
        const { data: decryptedRefresh } = await supabase.rpc('decrypt_token', {
          encrypted_token: refreshToken,
        });
        accessToken = decryptedAccess;
        refreshToken = decryptedRefresh;
      }

      // Tenter le rafraîchissement
      const newTokens = await refreshPlatformToken(
        connection.platform,
        refreshToken,
        accessToken
      );

      if (newTokens) {
        // Calculer la nouvelle date d'expiration
        const newExpiresAt = newTokens.expires_in
          ? new Date(Date.now() + newTokens.expires_in * 1000).toISOString()
          : null;

        // Appeler la fonction de rotation qui gère l'historique et le chiffrement
        const { error: rotateError } = await supabase.rpc('rotate_token', {
          p_connection_id: connection.id,
          p_new_access_token: newTokens.access_token,
          p_new_refresh_token: newTokens.refresh_token || null,
          p_new_expires_at: newExpiresAt,
          p_reason: reason,
        });

        if (rotateError) {
          console.error(`[rotate-tokens] Rotation failed for ${connection.id}:`, rotateError);
          results.push({
            connection_id: connection.id,
            platform: connection.platform,
            success: false,
            error: rotateError.message,
          });
        } else {
          console.log(`[rotate-tokens] Successfully rotated ${connection.platform}`);
          results.push({
            connection_id: connection.id,
            platform: connection.platform,
            success: true,
            new_expires_at: newExpiresAt || undefined,
          });
        }
      } else {
        results.push({
          connection_id: connection.id,
          platform: connection.platform,
          success: false,
          error: 'Token refresh failed - platform may not support refresh or credentials missing',
        });
      }
    }

    const successCount = results.filter((r) => r.success).length;
    const failCount = results.filter((r) => !r.success).length;

    console.log(`[rotate-tokens] Completed: ${successCount} success, ${failCount} failed`);

    return new Response(
      JSON.stringify({
        success: true,
        rotated: successCount,
        failed: failCount,
        total: results.length,
        results,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('[rotate-tokens] Error:', error);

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

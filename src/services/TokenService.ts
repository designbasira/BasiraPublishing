/**
 * TokenService - Gestion sécurisée des tokens OAuth
 *
 * Ce service centralise la validation et le refresh des tokens OAuth.
 * Il communique avec les Edge Functions Supabase pour les opérations sécurisées.
 */

import { supabase } from '../lib/supabase';

export interface TokenValidationResult {
  valid: boolean;
  needsRefresh: boolean;
  error?: string;
}

export interface RefreshResult {
  success: boolean;
  refreshed: number;
  total: number;
  results: Array<{
    connectionId: string;
    platform: string;
    username: string;
    success: boolean;
    error?: string;
  }>;
}

/**
 * Vérifie si un token est expiré ou sur le point d'expirer
 * @param expiresAt - Date d'expiration du token
 * @param bufferMinutes - Minutes de marge avant expiration (défaut: 5)
 */
export function isTokenExpired(
  expiresAt: string | Date | null | undefined,
  bufferMinutes: number = 5
): boolean {
  if (!expiresAt) return false; // Pas d'expiration = considéré comme valide

  const expirationTime = new Date(expiresAt).getTime();
  const now = Date.now();
  const bufferMs = bufferMinutes * 60 * 1000;

  return now >= (expirationTime - bufferMs);
}

/**
 * Valide un token pour une connexion spécifique
 */
export async function validateToken(connectionId: string): Promise<TokenValidationResult> {
  try {
    // Utiliser la vue social_connections_decrypted pour déchiffrer automatiquement les tokens
    // Voir: supabase/migrations/001_setup_encryption.sql
    const { data: connection, error } = await supabase
      .from('social_connections_decrypted')
      .select('access_token, expires_at, connected')
      .eq('id', connectionId)
      .single();

    if (error || !connection) {
      return {
        valid: false,
        needsRefresh: false,
        error: 'Connection not found',
      };
    }

    if (!connection.connected) {
      return {
        valid: false,
        needsRefresh: false,
        error: 'Connection is disconnected',
      };
    }

    if (!connection.access_token) {
      return {
        valid: false,
        needsRefresh: false,
        error: 'No access token found',
      };
    }

    const needsRefresh = isTokenExpired(connection.expires_at);

    return {
      valid: !needsRefresh,
      needsRefresh,
    };
  } catch (error) {
    return {
      valid: false,
      needsRefresh: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Valide les tokens pour plusieurs connexions
 */
export async function validateTokens(
  connectionIds: string[]
): Promise<Map<string, TokenValidationResult>> {
  const results = new Map<string, TokenValidationResult>();

  try {
    // Utiliser la vue social_connections_decrypted pour déchiffrer automatiquement les tokens
    const { data: connections, error } = await supabase
      .from('social_connections_decrypted')
      .select('id, access_token, expires_at, connected, platform, username')
      .in('id', connectionIds);

    if (error) {
      connectionIds.forEach((id) => {
        results.set(id, {
          valid: false,
          needsRefresh: false,
          error: error.message,
        });
      });
      return results;
    }

    // Map connections by id for quick lookup
    const connectionMap = new Map(
      (connections || []).map((c) => [c.id, c])
    );

    connectionIds.forEach((id) => {
      const connection = connectionMap.get(id);

      if (!connection) {
        results.set(id, {
          valid: false,
          needsRefresh: false,
          error: 'Connection not found',
        });
        return;
      }

      if (!connection.connected) {
        results.set(id, {
          valid: false,
          needsRefresh: false,
          error: 'Connection is disconnected',
        });
        return;
      }

      if (!connection.access_token) {
        results.set(id, {
          valid: false,
          needsRefresh: false,
          error: 'No access token found',
        });
        return;
      }

      const needsRefresh = isTokenExpired(connection.expires_at);
      results.set(id, {
        valid: !needsRefresh,
        needsRefresh,
      });
    });

    return results;
  } catch (error) {
    connectionIds.forEach((id) => {
      results.set(id, {
        valid: false,
        needsRefresh: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    });
    return results;
  }
}

/**
 * Rafraîchit les tokens pour un utilisateur via l'Edge Function
 * @param userId - ID de l'utilisateur (optionnel, utilise l'utilisateur courant si non fourni)
 * @param connectionId - ID d'une connexion spécifique (optionnel)
 * @param force - Forcer le refresh même si le token n'est pas expiré
 */
export async function refreshTokens(
  userId?: string,
  connectionId?: string,
  force: boolean = false
): Promise<RefreshResult> {
  try {
    // Si pas d'userId fourni, récupérer l'utilisateur courant
    if (!userId) {
      const { data: { user } } = await supabase.auth.getUser();
      userId = user?.id;
    }

    if (!userId) {
      return {
        success: false,
        refreshed: 0,
        total: 0,
        results: [],
      };
    }

    // Vérifier si les Edge Functions sont configurées
    // En mode développement ou si non déployées, on retourne simplement les tokens expirés
    try {
      const { data, error } = await supabase.functions.invoke('refresh-tokens', {
        body: {
          user_id: userId,
          connection_id: connectionId,
          force,
        },
      });

      if (error) {
        // Si l'Edge Function n'existe pas, log une fois et retourne silencieusement
        if (error.message?.includes('Failed to send') || error.message?.includes('FunctionsFetchError')) {
          log.info('Edge Function non déployée - refresh manuel requis');
          return {
            success: false,
            refreshed: 0,
            total: 0,
            results: [],
          };
        }
        log.error('Refresh tokens error:', error);
        return {
          success: false,
          refreshed: 0,
          total: 0,
          results: [],
        };
      }

      return data as RefreshResult;
    } catch (fetchError) {
      // Edge Function non disponible - mode dégradé silencieux
      log.info('Edge Functions non disponibles');
      return {
        success: false,
        refreshed: 0,
        total: 0,
        results: [],
      };
    }
  } catch (error) {
    log.error('Refresh tokens exception:', error);
    return {
      success: false,
      refreshed: 0,
      total: 0,
      results: [],
    };
  }
}

/**
 * Vérifie et rafraîchit un token si nécessaire avant une opération
 * @param connectionId - ID de la connexion
 * @returns true si le token est valide (ou a été rafraîchi avec succès)
 */
export async function ensureValidToken(connectionId: string): Promise<boolean> {
  const validation = await validateToken(connectionId);

  if (validation.valid) {
    return true;
  }

  if (validation.needsRefresh) {
    const result = await refreshTokens(undefined, connectionId, true);
    const connectionResult = result.results.find(
      (r) => r.connectionId === connectionId
    );
    return connectionResult?.success || false;
  }

  return false;
}

/**
 * Vérifie et rafraîchit les tokens pour plusieurs connexions
 * @param connectionIds - IDs des connexions
 * @returns Map des IDs vers leur validité
 */
export async function ensureValidTokens(
  connectionIds: string[]
): Promise<Map<string, boolean>> {
  const results = new Map<string, boolean>();
  const validations = await validateTokens(connectionIds);

  const needsRefresh: string[] = [];

  validations.forEach((validation, id) => {
    if (validation.valid) {
      results.set(id, true);
    } else if (validation.needsRefresh) {
      needsRefresh.push(id);
    } else {
      results.set(id, false);
    }
  });

  // Rafraîchir les tokens qui en ont besoin
  if (needsRefresh.length > 0) {
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      const refreshResult = await refreshTokens(user.id, undefined, true);

      refreshResult.results.forEach((r) => {
        if (needsRefresh.includes(r.connectionId)) {
          results.set(r.connectionId, r.success);
        }
      });
    }
  }

  // Marquer les connexions non traitées comme invalides
  connectionIds.forEach((id) => {
    if (!results.has(id)) {
      results.set(id, false);
    }
  });

  return results;
}

/**
 * Obtient les connexions avec des tokens expirés pour un utilisateur
 */
export async function getExpiredConnections(userId?: string): Promise<Array<{
  id: string;
  platform: string;
  username: string;
  expires_at: string;
}>> {
  try {
    if (!userId) {
      const { data: { user } } = await supabase.auth.getUser();
      userId = user?.id;
    }

    if (!userId) return [];

    const { data: connections, error } = await supabase
      .from('social_connections')
      .select('id, platform, username, expires_at')
      .eq('user_id', userId)
      .eq('connected', true)
      .not('expires_at', 'is', null);

    if (error || !connections) return [];

    return connections.filter((c) => isTokenExpired(c.expires_at));
  } catch {
    return [];
  }
}

/**
 * Hook pour utiliser dans les composants React
 * Retourne une fonction qui garantit des tokens valides avant une opération
 */
export function createTokenGuard() {
  return {
    /**
     * Garantit qu'un token est valide avant d'exécuter une opération
     */
    async guard<T>(
      connectionId: string,
      operation: () => Promise<T>
    ): Promise<T> {
      const isValid = await ensureValidToken(connectionId);

      if (!isValid) {
        throw new Error('Token invalide ou expiré. Veuillez vous reconnecter.');
      }

      return operation();
    },

    /**
     * Garantit que plusieurs tokens sont valides
     */
    async guardMultiple<T>(
      connectionIds: string[],
      operation: () => Promise<T>
    ): Promise<T> {
      const validities = await ensureValidTokens(connectionIds);

      const invalidConnections = connectionIds.filter(
        (id) => !validities.get(id)
      );

      if (invalidConnections.length > 0) {
        throw new Error(
          `${invalidConnections.length} connexion(s) avec des tokens invalides. Veuillez vous reconnecter.`
        );
      }

      return operation();
    },
  };
}

// Export singleton pour usage simple
export const tokenGuard = createTokenGuard();

export default {
  isTokenExpired,
  validateToken,
  validateTokens,
  refreshTokens,
  ensureValidToken,
  ensureValidTokens,
  getExpiredConnections,
  createTokenGuard,
  tokenGuard,
};

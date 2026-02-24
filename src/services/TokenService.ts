/**
 * TokenService - Gestion sécurisée des tokens OAuth
 *
 * Ce service centralise la validation et le refresh des tokens OAuth.
 * Il communique avec les Edge Functions Supabase pour les opérations sécurisées.
 *
 * SÉCURITÉ: Ce service n'accède JAMAIS directement aux tokens décryptés.
 * Toute validation se fait côté serveur via l'Edge Function validate-token.
 * Cela empêche l'exposition des tokens via XSS.
 */

import { supabase } from '../lib/supabase';
import { createModuleLogger } from '../utils/logger';

const log = createModuleLogger('TokenService');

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
 * NOTE: Cette fonction utilise les métadonnées publiques (expires_at)
 * et ne touche jamais aux tokens eux-mêmes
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
 * SÉCURITÉ: Utilise l'Edge Function validate-token, pas d'accès direct aux tokens
 */
export async function validateToken(connectionId: string): Promise<TokenValidationResult> {
  const results = await validateTokens([connectionId]);
  return results.get(connectionId) || {
    valid: false,
    needsRefresh: false,
    error: 'Validation failed',
  };
}

/**
 * Valide les tokens pour plusieurs connexions
 * SÉCURITÉ: Utilise l'Edge Function validate-token côté serveur
 * Le client ne reçoit JAMAIS les tokens, seulement leur statut de validité
 */
export async function validateTokens(
  connectionIds: string[]
): Promise<Map<string, TokenValidationResult>> {
  const results = new Map<string, TokenValidationResult>();

  if (connectionIds.length === 0) {
    return results;
  }

  try {
    log.debug('Validating tokens via Edge Function', { count: connectionIds.length });

    // Appeler l'Edge Function validate-token
    const { data, error } = await supabase.functions.invoke('validate-token', {
      body: {
        connection_ids: connectionIds,
      },
    });

    if (error) {
      // Si l'Edge Function n'est pas disponible, fallback sur les métadonnées publiques
      if (error.message?.includes('Failed to send') || error.message?.includes('FunctionsFetchError')) {
        log.warn('Edge Function non disponible - utilisation du fallback métadonnées');
        return await validateTokensFallback(connectionIds);
      }

      log.error('validate-token error:', error);
      connectionIds.forEach((id) => {
        results.set(id, {
          valid: false,
          needsRefresh: false,
          error: error.message,
        });
      });
      return results;
    }

    // Mapper les résultats de l'Edge Function
    const validations = data?.validations || {};
    connectionIds.forEach((id) => {
      if (validations[id]) {
        results.set(id, validations[id]);
      } else {
        results.set(id, {
          valid: false,
          needsRefresh: false,
          error: 'Validation not returned',
        });
      }
    });

    return results;
  } catch (error) {
    log.error('validateTokens exception:', error);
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
 * Fallback pour la validation quand l'Edge Function n'est pas disponible
 * SÉCURITÉ: Utilise UNIQUEMENT les métadonnées publiques (expires_at, connected)
 * et N'ACCÈDE JAMAIS aux tokens décryptés
 */
async function validateTokensFallback(
  connectionIds: string[]
): Promise<Map<string, TokenValidationResult>> {
  const results = new Map<string, TokenValidationResult>();

  try {
    // SÉCURITÉ: Utiliser la table publique, PAS la vue décryptée
    const { data: connections, error } = await supabase
      .from('social_connections')
      .select('id, expires_at, connected')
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

      // Vérifier l'expiration avec les métadonnées publiques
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
          log.info('Edge Function refresh-tokens non déployée');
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
 * NOTE: Utilise uniquement les métadonnées publiques (expires_at)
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

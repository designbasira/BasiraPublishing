/**
 * API pour gérer les connexions aux réseaux sociaux
 *
 * @description Toutes les opérations CRUD sur la table social_connections
 * @responsibility Séparation de la logique API et UI
 * @security Validation des données + gestion d'erreurs robuste
 */

import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient';
import { SocialAccount, SocialPlatform, OAuthTokens } from '../types/social';
import { createModuleLogger } from '../utils/logger';
import { validatePlatform, validateUsername } from '../validators/inputValidator';

const log = createModuleLogger('SocialConnectionsAPI');

/**
 * Résultat d'une opération API
 */
export interface ApiResult<T> {
  /** Succès de l'opération */
  success: boolean;
  /** Données retournées */
  data?: T;
  /** Message d'erreur si échec */
  error?: string;
}

/**
 * Récupère tous les comptes connectés de l'utilisateur
 *
 * @returns {Promise<ApiResult<SocialAccount[]>>} Liste des comptes ou erreur
 *
 * @example
 * const result = await getAllConnectedAccounts();
 * if (result.success) {
 *   console.log(result.data); // SocialAccount[]
 * }
 */
export async function getAllConnectedAccounts(): Promise<ApiResult<SocialAccount[]>> {
  try {
    log.info('Fetching all connected accounts');

    if (!isSupabaseConfigured()) {
      log.warn('Supabase not configured, returning empty array');
      return {
        success: true,
        data: [],
      };
    }

    const supabase = getSupabaseClient();

    // Utiliser la RPC pour obtenir les tokens déchiffrés automatiquement
    // Les tokens sont chiffrés en base mais déchiffrés par la fonction serveur
    const { data, error } = await supabase
      .rpc('get_social_connections_decrypted', {
        p_connected_only: true
      });

    if (error) {
      log.error('Failed to fetch connected accounts', error);
      return {
        success: false,
        error: 'Impossible de récupérer les comptes connectés',
      };
    }

    log.info('Connected accounts fetched', { count: data?.length || 0 });

    return {
      success: true,
      data: (data as SocialAccount[]) || [],
    };
  } catch (error) {
    log.error('Unexpected error fetching accounts', error as Error);
    return {
      success: false,
      error: 'Une erreur inattendue est survenue',
    };
  }
}

/**
 * Sauvegarde ou met à jour une connexion
 *
 * @param {SocialPlatform} platform - Plateforme sociale
 * @param {string} username - Nom d'utilisateur
 * @param {OAuthTokens} tokens - Tokens OAuth
 * @returns {Promise<ApiResult<SocialAccount>>} Compte sauvegardé ou erreur
 *
 * @security
 * - Valide la plateforme et le username
 * - Les tokens sont stockés (TODO: chiffrement requis)
 * - Logs sécurisés (tokens masqués automatiquement)
 *
 * @example
 * const result = await saveConnection('instagram', 'john_doe', tokens);
 * if (result.success) {
 *   console.log('Account saved:', result.data);
 * }
 */
export async function saveConnection(
  platform: SocialPlatform,
  username: string,
  tokens: OAuthTokens
): Promise<ApiResult<SocialAccount>> {
  try {
    // Validation des entrées
    const platformValidation = validatePlatform(platform);
    if (!platformValidation.isValid) {
      log.warn('Invalid platform', { platform, error: platformValidation.error });
      return {
        success: false,
        error: platformValidation.error,
      };
    }

    const usernameValidation = validateUsername(username);
    if (!usernameValidation.isValid) {
      log.warn('Invalid username', { username, error: usernameValidation.error });
      return {
        success: false,
        error: usernameValidation.error,
      };
    }

    log.info('Saving connection', { platform, username });

    if (!isSupabaseConfigured()) {
      log.warn('Supabase not configured, operation skipped');
      return {
        success: false,
        error: 'Base de données non configurée',
      };
    }

    const supabase = getSupabaseClient();

    // SÉCURITÉ: Les tokens sont automatiquement chiffrés via le trigger auto_encrypt_tokens()
    // Voir: supabase/migrations/012a_enable_token_encryption.sql
    // et docs/SECURITY.md pour plus de détails
    const { data, error } = await supabase
      .from('social_connections')
      .upsert({
        platform: platformValidation.sanitizedValue,
        username: usernameValidation.sanitizedValue,
        access_token: tokens.access_token, // Chiffré automatiquement par trigger
        refresh_token: tokens.refresh_token, // Chiffré automatiquement par trigger
        expires_at: tokens.expires_at
          ? new Date(tokens.expires_at * 1000).toISOString()
          : null,
        connected: true,
        last_sync_at: new Date().toISOString(),
      }, {
        onConflict: 'platform',
      })
      .select()
      .single();

    if (error) {
      log.error('Failed to save connection', error, { platform, username });
      return {
        success: false,
        error: 'Impossible de sauvegarder la connexion',
      };
    }

    log.info('Connection saved successfully', { platform, username });

    return {
      success: true,
      data: data as SocialAccount,
    };
  } catch (error) {
    log.error('Unexpected error saving connection', error as Error, { platform, username });
    return {
      success: false,
      error: 'Une erreur inattendue est survenue',
    };
  }
}

/**
 * Déconnecte un compte social
 *
 * @param {SocialPlatform} platform - Plateforme à déconnecter
 * @returns {Promise<ApiResult<boolean>>} Succès de la déconnexion
 *
 * @example
 * const result = await disconnectAccount('instagram');
 * if (result.success) {
 *   console.log('Account disconnected');
 * }
 */
export async function disconnectAccount(platform: SocialPlatform): Promise<ApiResult<boolean>> {
  try {
    // Validation
    const platformValidation = validatePlatform(platform);
    if (!platformValidation.isValid) {
      log.warn('Invalid platform for disconnect', { platform });
      return {
        success: false,
        error: platformValidation.error,
      };
    }

    log.info('Disconnecting account', { platform });

    if (!isSupabaseConfigured()) {
      log.warn('Supabase not configured, operation skipped');
      return {
        success: false,
        error: 'Base de données non configurée',
      };
    }

    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('social_connections')
      .delete()
      .eq('platform', platformValidation.sanitizedValue);

    if (error) {
      log.error('Failed to disconnect account', error, { platform });
      return {
        success: false,
        error: 'Impossible de déconnecter le compte',
      };
    }

    log.info('Account disconnected successfully', { platform });

    return {
      success: true,
      data: true,
    };
  } catch (error) {
    log.error('Unexpected error disconnecting account', error as Error, { platform });
    return {
      success: false,
      error: 'Une erreur inattendue est survenue',
    };
  }
}

/**
 * Met à jour la date de dernière synchronisation
 *
 * @param {SocialPlatform} platform - Plateforme à rafraîchir
 * @returns {Promise<ApiResult<boolean>>} Succès de la mise à jour
 *
 * @example
 * const result = await refreshAccountSync('instagram');
 */
export async function refreshAccountSync(platform: SocialPlatform): Promise<ApiResult<boolean>> {
  try {
    const platformValidation = validatePlatform(platform);
    if (!platformValidation.isValid) {
      return {
        success: false,
        error: platformValidation.error,
      };
    }

    log.info('Refreshing account sync', { platform });

    if (!isSupabaseConfigured()) {
      return {
        success: false,
        error: 'Base de données non configurée',
      };
    }

    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('social_connections')
      .update({ last_sync_at: new Date().toISOString() })
      .eq('platform', platformValidation.sanitizedValue);

    if (error) {
      log.error('Failed to refresh account sync', error, { platform });
      return {
        success: false,
        error: 'Impossible d\'actualiser le compte',
      };
    }

    log.info('Account sync refreshed', { platform });

    return {
      success: true,
      data: true,
    };
  } catch (error) {
    log.error('Unexpected error refreshing sync', error as Error, { platform });
    return {
      success: false,
      error: 'Une erreur inattendue est survenue',
    };
  }
}

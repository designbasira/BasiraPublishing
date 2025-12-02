/**
 * TokenSecurityService - Gestion avancée de la sécurité des tokens OAuth
 *
 * SEC-003 & SEC-004: Chiffrement et rotation des tokens
 *
 * Ce service gère:
 * - La rotation des tokens (manuelle et automatique)
 * - Les alertes de sécurité
 * - Le dashboard de sécurité
 * - L'historique des tokens
 */

import { supabase } from '../lib/supabase';
import { logger } from '../utils/logger';

// ============================================================================
// Types
// ============================================================================

export interface TokenSecurityStats {
  totalConnections: number;
  encryptedTokens: number;
  unencryptedTokens: number;
  recentlyRotated: number;
  needsRotation: number;
  expiredTokens: number;
  avgRotations: number;
  pendingAlerts: number;
}

export interface TokenRotationResult {
  success: boolean;
  rotated: number;
  failed: number;
  total: number;
  results: Array<{
    connectionId: string;
    platform: string;
    success: boolean;
    newExpiresAt?: string;
    error?: string;
  }>;
}

export interface SecurityAlert {
  id: string;
  connectionId?: string;
  alertType: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description?: string;
  incidentData: Record<string, unknown>;
  acknowledged: boolean;
  acknowledgedAt?: string;
  resolved: boolean;
  resolvedAt?: string;
  resolutionNotes?: string;
  createdAt: string;
}

export interface TokenHistory {
  id: string;
  connectionId: string;
  platform: string;
  rotationReason: string;
  rotatedAt: string;
  expiresAt?: string;
  isValid: boolean;
  invalidatedAt?: string;
}

export interface ConnectionNeedingRotation {
  connectionId: string;
  userId: string;
  platform: string;
  username: string;
  lastRotationAt?: string;
  daysSinceRotation: number;
  rotationCount: number;
}

// ============================================================================
// Service
// ============================================================================

class TokenSecurityServiceClass {
  /**
   * Récupère les statistiques de sécurité pour l'utilisateur courant
   */
  async getSecurityStats(): Promise<TokenSecurityStats | null> {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return null;

      const { data, error } = await supabase
        .from('token_security_dashboard')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) {
        // La vue peut ne pas exister encore
        logger.warn('Security dashboard not available', error);
        return null;
      }

      return {
        totalConnections: data.total_connections || 0,
        encryptedTokens: data.encrypted_tokens || 0,
        unencryptedTokens: data.unencrypted_tokens || 0,
        recentlyRotated: data.recently_rotated || 0,
        needsRotation: data.needs_rotation || 0,
        expiredTokens: data.expired_tokens || 0,
        avgRotations: data.avg_rotations || 0,
        pendingAlerts: data.pending_alerts || 0,
      };
    } catch (error) {
      logger.error('Error fetching security stats', error);
      return null;
    }
  }

  /**
   * Déclenche une rotation manuelle des tokens
   */
  async rotateTokens(options?: {
    connectionId?: string;
    force?: boolean;
    reason?: string;
  }): Promise<TokenRotationResult> {
    try {
      logger.info('Starting token rotation', options);

      const { data, error } = await supabase.functions.invoke('rotate-tokens', {
        body: {
          connection_id: options?.connectionId,
          force: options?.force ?? false,
          reason: options?.reason ?? 'manual',
        },
      });

      if (error) {
        logger.error('Token rotation failed', error);
        return {
          success: false,
          rotated: 0,
          failed: 0,
          total: 0,
          results: [],
        };
      }

      logger.info('Token rotation completed', data);
      return {
        success: data.success,
        rotated: data.rotated || 0,
        failed: data.failed || 0,
        total: data.total || 0,
        results: (data.results || []).map((r: Record<string, unknown>) => ({
          connectionId: r.connection_id as string,
          platform: r.platform as string,
          success: r.success as boolean,
          newExpiresAt: r.new_expires_at as string | undefined,
          error: r.error as string | undefined,
        })),
      };
    } catch (error) {
      logger.error('Token rotation exception', error);
      return {
        success: false,
        rotated: 0,
        failed: 0,
        total: 0,
        results: [],
      };
    }
  }

  /**
   * Récupère les connexions qui ont besoin d'une rotation
   */
  async getConnectionsNeedingRotation(
    maxAgeDays: number = 30
  ): Promise<ConnectionNeedingRotation[]> {
    try {
      const { data, error } = await supabase.rpc('get_tokens_needing_rotation', {
        p_max_age_days: maxAgeDays,
      });

      if (error) {
        logger.warn('get_tokens_needing_rotation not available', error);
        return [];
      }

      return (data || []).map((item: Record<string, unknown>) => ({
        connectionId: item.connection_id as string,
        userId: item.user_id as string,
        platform: item.platform as string,
        username: item.username as string,
        lastRotationAt: item.last_rotation_at as string | undefined,
        daysSinceRotation: item.days_since_rotation as number,
        rotationCount: item.rotation_count as number,
      }));
    } catch (error) {
      logger.error('Error fetching connections needing rotation', error);
      return [];
    }
  }

  /**
   * Récupère les alertes de sécurité non résolues
   */
  async getSecurityAlerts(includeResolved: boolean = false): Promise<SecurityAlert[]> {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return [];

      let query = supabase
        .from('token_security_alerts')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (!includeResolved) {
        query = query.eq('resolved', false);
      }

      const { data, error } = await query;

      if (error) {
        logger.warn('Security alerts table not available', error);
        return [];
      }

      return (data || []).map((alert) => ({
        id: alert.id,
        connectionId: alert.connection_id,
        alertType: alert.alert_type,
        severity: alert.severity,
        description: alert.description,
        incidentData: alert.incident_data || {},
        acknowledged: alert.acknowledged,
        acknowledgedAt: alert.acknowledged_at,
        resolved: alert.resolved,
        resolvedAt: alert.resolved_at,
        resolutionNotes: alert.resolution_notes,
        createdAt: alert.created_at,
      }));
    } catch (error) {
      logger.error('Error fetching security alerts', error);
      return [];
    }
  }

  /**
   * Acquitte une alerte de sécurité
   */
  async acknowledgeAlert(alertId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('token_security_alerts')
        .update({
          acknowledged: true,
          acknowledged_at: new Date().toISOString(),
        })
        .eq('id', alertId);

      if (error) {
        logger.error('Error acknowledging alert', error);
        return false;
      }

      return true;
    } catch (error) {
      logger.error('Error acknowledging alert', error);
      return false;
    }
  }

  /**
   * Résout une alerte de sécurité
   */
  async resolveAlert(alertId: string, resolutionNotes?: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('token_security_alerts')
        .update({
          resolved: true,
          resolved_at: new Date().toISOString(),
          resolution_notes: resolutionNotes,
        })
        .eq('id', alertId);

      if (error) {
        logger.error('Error resolving alert', error);
        return false;
      }

      return true;
    } catch (error) {
      logger.error('Error resolving alert', error);
      return false;
    }
  }

  /**
   * Récupère l'historique des rotations pour une connexion
   */
  async getTokenHistory(connectionId: string): Promise<TokenHistory[]> {
    try {
      const { data, error } = await supabase
        .from('token_rotation_history')
        .select('*')
        .eq('connection_id', connectionId)
        .order('rotated_at', { ascending: false })
        .limit(20);

      if (error) {
        logger.warn('Token history not available', error);
        return [];
      }

      return (data || []).map((item) => ({
        id: item.id,
        connectionId: item.connection_id,
        platform: item.platform,
        rotationReason: item.rotation_reason,
        rotatedAt: item.rotated_at,
        expiresAt: item.expires_at,
        isValid: item.is_valid,
        invalidatedAt: item.invalidated_at,
      }));
    } catch (error) {
      logger.error('Error fetching token history', error);
      return [];
    }
  }

  /**
   * Effectue un rollback vers un token précédent
   */
  async rollbackToken(
    connectionId: string,
    historyId?: string
  ): Promise<{ success: boolean; message?: string; error?: string }> {
    try {
      const { data, error } = await supabase.rpc('rollback_token', {
        p_connection_id: connectionId,
        p_history_id: historyId || null,
      });

      if (error) {
        logger.error('Token rollback failed', error);
        return { success: false, error: error.message };
      }

      return {
        success: data?.success ?? false,
        message: data?.message,
        error: data?.error,
      };
    } catch (error) {
      logger.error('Token rollback exception', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Vérifie le statut de chiffrement des tokens
   */
  async checkEncryptionStatus(): Promise<{
    encrypted: number;
    unencrypted: number;
    total: number;
    allEncrypted: boolean;
  }> {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        return { encrypted: 0, unencrypted: 0, total: 0, allEncrypted: true };
      }

      const { data, error } = await supabase
        .from('social_connections')
        .select('tokens_encrypted')
        .eq('user_id', user.id)
        .eq('connected', true);

      if (error) {
        logger.error('Error checking encryption status', error);
        return { encrypted: 0, unencrypted: 0, total: 0, allEncrypted: true };
      }

      const encrypted = (data || []).filter((c) => c.tokens_encrypted === true).length;
      const unencrypted = (data || []).filter(
        (c) => c.tokens_encrypted === false || c.tokens_encrypted === null
      ).length;
      const total = data?.length || 0;

      return {
        encrypted,
        unencrypted,
        total,
        allEncrypted: unencrypted === 0,
      };
    } catch (error) {
      logger.error('Error checking encryption status', error);
      return { encrypted: 0, unencrypted: 0, total: 0, allEncrypted: true };
    }
  }

  /**
   * Déclenche la migration des tokens vers le format chiffré
   */
  async migrateToEncrypted(): Promise<{
    success: boolean;
    migrated: number;
    skipped: number;
    errors: number;
  }> {
    try {
      const { data, error } = await supabase.rpc('migrate_tokens_to_encrypted');

      if (error) {
        logger.error('Token migration failed', error);
        return { success: false, migrated: 0, skipped: 0, errors: 0 };
      }

      const result = data?.[0] || { migrated_count: 0, skipped_count: 0, error_count: 0 };

      return {
        success: result.error_count === 0,
        migrated: result.migrated_count || 0,
        skipped: result.skipped_count || 0,
        errors: result.error_count || 0,
      };
    } catch (error) {
      logger.error('Token migration exception', error);
      return { success: false, migrated: 0, skipped: 0, errors: 0 };
    }
  }

  /**
   * Enregistre une utilisation de token (pour audit)
   */
  async recordTokenUsage(connectionId: string, action: string = 'api_call'): Promise<void> {
    try {
      await supabase.rpc('record_token_usage', {
        p_connection_id: connectionId,
        p_action: action,
      });
    } catch (error) {
      // Silencieux - ne pas bloquer l'opération principale
      logger.debug('Failed to record token usage', error);
    }
  }
}

// Export singleton
export const TokenSecurityService = new TokenSecurityServiceClass();

export default TokenSecurityService;

/**
 * useTokenRefresh - Hook React pour la gestion automatique des tokens OAuth
 *
 * Ce hook surveille les tokens expirés et les rafraîchit automatiquement.
 * Il fournit également des méthodes pour forcer un refresh manuel.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  refreshTokens,
  getExpiredConnections,
  RefreshResult,
} from '../services/TokenService';
import { supabase } from '../lib/supabase';

import { createModuleLogger } from '../utils/logger';

const log = createModuleLogger('useTokenRefresh');

interface UseTokenRefreshOptions {
  /**
   * Intervalle de vérification en millisecondes (défaut: 5 minutes)
   */
  checkInterval?: number;
  /**
   * Activer le refresh automatique (défaut: true)
   */
  autoRefresh?: boolean;
  /**
   * Callback appelé quand des tokens sont rafraîchis
   */
  onRefresh?: (result: RefreshResult) => void;
  /**
   * Callback appelé en cas d'erreur
   */
  onError?: (error: Error) => void;
}

interface UseTokenRefreshReturn {
  /**
   * Indique si un refresh est en cours
   */
  isRefreshing: boolean;
  /**
   * Dernier résultat de refresh
   */
  lastRefreshResult: RefreshResult | null;
  /**
   * Nombre de tokens expirés détectés
   */
  expiredCount: number;
  /**
   * Liste des connexions avec tokens expirés
   */
  expiredConnections: Array<{
    id: string;
    platform: string;
    username: string;
  }>;
  /**
   * Forcer un refresh manuel de tous les tokens
   */
  refreshAll: () => Promise<RefreshResult>;
  /**
   * Rafraîchir un token spécifique
   */
  refreshOne: (connectionId: string) => Promise<RefreshResult>;
  /**
   * Vérifier les tokens expirés manuellement
   */
  checkExpired: () => Promise<void>;
}

const DEFAULT_CHECK_INTERVAL = 5 * 60 * 1000; // 5 minutes

export function useTokenRefresh(
  options: UseTokenRefreshOptions = {}
): UseTokenRefreshReturn {
  const {
    checkInterval = DEFAULT_CHECK_INTERVAL,
    autoRefresh = true,
    onRefresh,
    onError,
  } = options;

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshResult, setLastRefreshResult] = useState<RefreshResult | null>(null);
  const [expiredConnections, setExpiredConnections] = useState<
    Array<{ id: string; platform: string; username: string }>
  >([]);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const isRefreshingRef = useRef(false);

  /**
   * Vérifie les tokens expirés
   */
  const checkExpired = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const expired = await getExpiredConnections(user.id);
      setExpiredConnections(expired);

      // Si autoRefresh est activé et qu'il y a des tokens expirés, les rafraîchir
      if (autoRefresh && expired.length > 0 && !isRefreshingRef.current) {
        await refreshAllInternal();
      }
    } catch (error) {
      log.error('Check expired error:', error);
      onError?.(error instanceof Error ? error : new Error('Unknown error'));
    }
  }, [autoRefresh, onError]);

  /**
   * Rafraîchit tous les tokens (interne)
   */
  const refreshAllInternal = useCallback(async (): Promise<RefreshResult> => {
    if (isRefreshingRef.current) {
      return lastRefreshResult || {
        success: false,
        refreshed: 0,
        total: 0,
        results: [],
      };
    }

    isRefreshingRef.current = true;
    setIsRefreshing(true);

    try {
      const result = await refreshTokens(undefined, undefined, true);
      setLastRefreshResult(result);
      onRefresh?.(result);

      // Recharger la liste des tokens expirés
      const expired = await getExpiredConnections();
      setExpiredConnections(expired);

      return result;
    } catch (error) {
      log.error('Refresh all error:', error);
      onError?.(error instanceof Error ? error : new Error('Unknown error'));
      return {
        success: false,
        refreshed: 0,
        total: 0,
        results: [],
      };
    } finally {
      isRefreshingRef.current = false;
      setIsRefreshing(false);
    }
  }, [lastRefreshResult, onRefresh, onError]);

  /**
   * Rafraîchit tous les tokens (exposé)
   */
  const refreshAll = useCallback(async (): Promise<RefreshResult> => {
    return refreshAllInternal();
  }, [refreshAllInternal]);

  /**
   * Rafraîchit un token spécifique
   */
  const refreshOne = useCallback(
    async (connectionId: string): Promise<RefreshResult> => {
      setIsRefreshing(true);

      try {
        const result = await refreshTokens(undefined, connectionId, true);
        setLastRefreshResult(result);
        onRefresh?.(result);

        // Mettre à jour la liste des tokens expirés
        const expired = await getExpiredConnections();
        setExpiredConnections(expired);

        return result;
      } catch (error) {
        log.error('Refresh one error:', error);
        onError?.(error instanceof Error ? error : new Error('Unknown error'));
        return {
          success: false,
          refreshed: 0,
          total: 0,
          results: [],
        };
      } finally {
        setIsRefreshing(false);
      }
    },
    [onRefresh, onError]
  );

  // Setup interval pour vérification périodique
  useEffect(() => {
    // Vérification initiale
    checkExpired();

    // Setup intervalle
    if (checkInterval > 0) {
      intervalRef.current = setInterval(checkExpired, checkInterval);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [checkInterval, checkExpired]);

  // Écouter les changements d'authentification
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event) => {
        if (event === 'SIGNED_IN') {
          checkExpired();
        } else if (event === 'SIGNED_OUT') {
          setExpiredConnections([]);
          setLastRefreshResult(null);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [checkExpired]);

  return {
    isRefreshing,
    lastRefreshResult,
    expiredCount: expiredConnections.length,
    expiredConnections,
    refreshAll,
    refreshOne,
    checkExpired,
  };
}

export default useTokenRefresh;

/**
 * TokenStatusAlert - Composant d'alerte pour les tokens expirés
 *
 * Ce composant gère le rafraîchissement AUTOMATIQUE des tokens.
 * L'alerte n'est affichée que si le refresh automatique échoue après plusieurs tentatives.
 * Le client ne devrait JAMAIS voir cette alerte en conditions normales.
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, RefreshCw, X } from 'lucide-react';
import { useTokenRefresh } from '../hooks/useTokenRefresh';
import { cn } from './ui/utils';

interface TokenStatusAlertProps {
  className?: string;
  onDismiss?: () => void;
  showDetails?: boolean;
}

export function TokenStatusAlert({
  className,
  onDismiss,
  showDetails = false,
}: TokenStatusAlertProps) {
  const { t } = useTranslation();
  const [refreshAttempts, setRefreshAttempts] = useState(0);
  const [showAlert, setShowAlert] = useState(false);

  const {
    expiredCount,
    expiredConnections,
    isRefreshing,
    refreshAll,
    lastRefreshResult,
  } = useTokenRefresh({
    autoRefresh: true, // Refresh automatique activé !
    onRefresh: (result) => {
      // Si le refresh a réussi, cacher l'alerte
      if (result.success && result.refreshed > 0) {
        setShowAlert(false);
        setRefreshAttempts(0);
      }
    },
    onError: () => {
      // Incrémenter les tentatives en cas d'erreur
      setRefreshAttempts(prev => prev + 1);
    },
  });

  // N'afficher l'alerte que si :
  // 1. Il y a des tokens expirés ET
  // 2. Le refresh automatique a échoué plusieurs fois (>= 2 tentatives)
  // 3. On n'est pas en train de rafraîchir
  useEffect(() => {
    if (expiredCount > 0 && refreshAttempts >= 2 && !isRefreshing) {
      setShowAlert(true);
    } else if (expiredCount === 0) {
      setShowAlert(false);
    }
  }, [expiredCount, refreshAttempts, isRefreshing]);

  // Ne rien afficher si pas de problème ou si refresh en cours
  if (!showAlert || isRefreshing) {
    return null;
  }

  const handleRefresh = async () => {
    await refreshAll();
  };

  return (
    <div
      className={cn(
        'rounded-lg border border-yellow-500/50 bg-yellow-500/10 p-4',
        className
      )}
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-yellow-500 flex-shrink-0 mt-0.5" />

        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium text-yellow-500">
            {t('tokens.expiredTitle', 'Tokens expirés')}
          </h4>

          <p className="mt-1 text-sm text-muted-foreground">
            {t('tokens.expiredMessage', {
              count: expiredCount,
              defaultValue: `${expiredCount} connexion(s) nécessite(nt) un rafraîchissement de token.`,
            })}
          </p>

          {showDetails && expiredConnections.length > 0 && (
            <ul className="mt-2 space-y-1">
              {expiredConnections.map((conn) => (
                <li
                  key={conn.id}
                  className="text-xs text-muted-foreground flex items-center gap-2"
                >
                  <span className="capitalize">{conn.platform}</span>
                  <span className="text-muted-foreground/60">•</span>
                  <span>{conn.username}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-3 flex items-center gap-2">
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md',
                'bg-yellow-500 text-black hover:bg-yellow-400',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                'transition-colors'
              )}
            >
              <RefreshCw
                className={cn('h-3.5 w-3.5', isRefreshing && 'animate-spin')}
              />
              {isRefreshing
                ? t('tokens.refreshing', 'Rafraîchissement...')
                : t('tokens.refresh', 'Rafraîchir les tokens')}
            </button>
          </div>
        </div>

        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * TokenStatusBadge - Badge compact pour afficher le statut des tokens
 * Note: Ce badge ne s'affiche plus car le refresh est automatique et transparent
 * Gardé pour compatibilité mais toujours caché
 */
export function TokenStatusBadge({ className }: { className?: string }) {
  // Le refresh automatique gère tout - ce badge n'est plus nécessaire
  // On le garde pour ne pas casser l'import mais il ne s'affiche jamais
  const { isRefreshing } = useTokenRefresh({
    autoRefresh: true, // Refresh automatique activé !
  });

  // Toujours cacher - le refresh est automatique et transparent
  return null;
}

export default TokenStatusAlert;

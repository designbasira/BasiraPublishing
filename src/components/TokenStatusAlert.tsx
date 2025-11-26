/**
 * TokenStatusAlert - Composant d'alerte pour les tokens expirés
 *
 * Affiche une alerte quand des tokens OAuth sont expirés ou sur le point d'expirer.
 * Permet de rafraîchir les tokens directement depuis l'alerte.
 */

import React from 'react';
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
  const {
    expiredCount,
    expiredConnections,
    isRefreshing,
    refreshAll,
  } = useTokenRefresh({
    autoRefresh: false, // Don't auto-refresh, let user decide
  });

  // Don't render if no expired tokens
  if (expiredCount === 0) {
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
 */
export function TokenStatusBadge({ className }: { className?: string }) {
  const { expiredCount, isRefreshing, refreshAll } = useTokenRefresh({
    autoRefresh: false,
  });

  if (expiredCount === 0) {
    return null;
  }

  return (
    <button
      onClick={() => refreshAll()}
      disabled={isRefreshing}
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-1 text-xs font-medium rounded-full',
        'bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'transition-colors',
        className
      )}
      title={`${expiredCount} token(s) expiré(s)`}
    >
      <AlertTriangle className="h-3 w-3" />
      <span>{expiredCount}</span>
      {isRefreshing && <RefreshCw className="h-3 w-3 animate-spin" />}
    </button>
  );
}

export default TokenStatusAlert;

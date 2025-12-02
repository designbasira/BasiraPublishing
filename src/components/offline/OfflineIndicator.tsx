/**
 * OfflineIndicator - Indicateur de statut hors-ligne
 *
 * UX-002: Mode hors-ligne avec sync
 *
 * Ce composant affiche:
 * - Statut de connexion (online/offline/slow)
 * - Nombre d'actions en attente
 * - Bouton de synchronisation manuelle
 * - Animations de transition
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Wifi,
  WifiOff,
  Cloud,
  CloudOff,
  RefreshCw,
  Check,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useOffline } from '../../hooks/useOffline';

interface OfflineIndicatorProps {
  className?: string;
  showDetails?: boolean;
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'inline';
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({
  className = '',
  showDetails = true,
  position = 'bottom-right',
}) => {
  const { t } = useTranslation();
  const {
    isOnline,
    connectionStatus,
    syncStatus,
    pendingActionsCount,
    sync,
  } = useOffline();

  const [expanded, setExpanded] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Couleurs par statut
  const statusColors = {
    online: 'bg-green-500',
    offline: 'bg-red-500',
    slow: 'bg-yellow-500',
  };

  const syncStatusColors = {
    idle: 'text-gray-500',
    syncing: 'text-blue-500',
    success: 'text-green-500',
    error: 'text-red-500',
  };

  // Position classes
  const positionClasses = {
    'top-left': 'fixed top-4 left-4',
    'top-right': 'fixed top-4 right-4',
    'bottom-left': 'fixed bottom-4 left-4',
    'bottom-right': 'fixed bottom-4 right-4',
    inline: '',
  };

  // Gérer la synchronisation
  const handleSync = async () => {
    if (syncing || !isOnline) return;

    setSyncing(true);
    try {
      await sync();
    } finally {
      setSyncing(false);
    }
  };

  // Icône de connexion
  const ConnectionIcon = isOnline ? Wifi : WifiOff;
  const SyncIcon = isOnline ? Cloud : CloudOff;

  // Si en ligne et pas d'actions en attente, affichage minimal
  if (isOnline && pendingActionsCount === 0 && !showDetails) {
    return null;
  }

  return (
    <div
      className={`
        ${positionClasses[position]}
        z-50
        ${className}
      `}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`
          bg-white dark:bg-gray-800
          rounded-lg shadow-lg
          border border-gray-200 dark:border-gray-700
          overflow-hidden
        `}
      >
        {/* Barre principale */}
        <div
          className={`
            flex items-center gap-3 px-4 py-3
            ${!isOnline ? 'bg-red-50 dark:bg-red-900/20' : ''}
            cursor-pointer
          `}
          onClick={() => setExpanded(!expanded)}
        >
          {/* Indicateur de connexion */}
          <div className="relative">
            <ConnectionIcon
              className={`w-5 h-5 ${isOnline ? 'text-green-500' : 'text-red-500'}`}
            />
            <span
              className={`
                absolute -top-0.5 -right-0.5 w-2.5 h-2.5
                rounded-full border-2 border-white dark:border-gray-800
                ${statusColors[connectionStatus]}
              `}
            />
          </div>

          {/* Texte de statut */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              {connectionStatus === 'online' && 'En ligne'}
              {connectionStatus === 'offline' && 'Hors ligne'}
              {connectionStatus === 'slow' && 'Connexion lente'}
            </p>
            {pendingActionsCount > 0 && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {pendingActionsCount} action{pendingActionsCount > 1 ? 's' : ''} en attente
              </p>
            )}
          </div>

          {/* Bouton de sync (si actions en attente) */}
          {pendingActionsCount > 0 && isOnline && (
            <motion.button
              onClick={(e) => {
                e.stopPropagation();
                handleSync();
              }}
              disabled={syncing}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`
                p-2 rounded-full
                ${syncing ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-gray-100 dark:bg-gray-700'}
                hover:bg-blue-100 dark:hover:bg-blue-900/30
                transition-colors
              `}
            >
              <RefreshCw
                className={`w-4 h-4 ${syncing ? 'animate-spin text-blue-500' : 'text-gray-600 dark:text-gray-400'}`}
              />
            </motion.button>
          )}

          {/* Bouton d'expansion */}
          {showDetails && (
            <button className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          )}
        </div>

        {/* Détails (expandable) */}
        <AnimatePresence>
          {expanded && showDetails && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden border-t dark:border-gray-700"
            >
              <div className="p-4 space-y-3">
                {/* Statut de sync */}
                <div className="flex items-center gap-2">
                  <SyncIcon className={`w-4 h-4 ${syncStatusColors[syncStatus]}`} />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {syncStatus === 'idle' && 'Prêt à synchroniser'}
                    {syncStatus === 'syncing' && 'Synchronisation en cours...'}
                    {syncStatus === 'success' && 'Synchronisation réussie'}
                    {syncStatus === 'error' && 'Erreur de synchronisation'}
                  </span>
                </div>

                {/* Message hors-ligne */}
                {!isOnline && (
                  <div className="flex items-start gap-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                        Mode hors-ligne actif
                      </p>
                      <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">
                        Vos modifications seront synchronisées dès que la connexion sera rétablie.
                      </p>
                    </div>
                  </div>
                )}

                {/* Actions en attente */}
                {pendingActionsCount > 0 && (
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    <strong>{pendingActionsCount}</strong> modification{pendingActionsCount > 1 ? 's' : ''}{' '}
                    en attente de synchronisation
                  </div>
                )}

                {/* Bouton de sync manuel */}
                {isOnline && pendingActionsCount > 0 && (
                  <button
                    onClick={handleSync}
                    disabled={syncing}
                    className={`
                      w-full flex items-center justify-center gap-2
                      px-4 py-2 rounded-lg
                      ${syncing
                        ? 'bg-gray-100 dark:bg-gray-700 text-gray-400'
                        : 'bg-blue-500 hover:bg-blue-600 text-white'
                      }
                      transition-colors
                    `}
                  >
                    <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                    {syncing ? 'Synchronisation...' : 'Synchroniser maintenant'}
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

/**
 * OfflineBanner - Bannière de notification hors-ligne
 */
interface OfflineBannerProps {
  className?: string;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({ className = '' }) => {
  const { isOnline, pendingActionsCount, sync } = useOffline();
  const [syncing, setSyncing] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  // Ne pas afficher si en ligne et pas d'actions en attente, ou si dismissed
  if ((isOnline && pendingActionsCount === 0) || dismissed) {
    return null;
  }

  const handleSync = async () => {
    setSyncing(true);
    try {
      await sync();
    } finally {
      setSyncing(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: 'auto', opacity: 1 }}
        exit={{ height: 0, opacity: 0 }}
        className={`
          ${isOnline ? 'bg-yellow-500' : 'bg-red-500'}
          text-white
          ${className}
        `}
      >
        <div className="container mx-auto px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {isOnline ? (
              <Cloud className="w-5 h-5" />
            ) : (
              <WifiOff className="w-5 h-5" />
            )}
            <span className="text-sm font-medium">
              {isOnline
                ? `${pendingActionsCount} modification${pendingActionsCount > 1 ? 's' : ''} en attente de synchronisation`
                : 'Vous êtes hors ligne. Vos modifications seront synchronisées automatiquement.'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isOnline && pendingActionsCount > 0 && (
              <button
                onClick={handleSync}
                disabled={syncing}
                className="flex items-center gap-1 px-3 py-1 bg-white/20 hover:bg-white/30 rounded text-sm transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                Sync
              </button>
            )}
            <button
              onClick={() => setDismissed(true)}
              className="p-1 hover:bg-white/20 rounded transition-colors"
            >
              <Check className="w-4 h-4" />
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default OfflineIndicator;

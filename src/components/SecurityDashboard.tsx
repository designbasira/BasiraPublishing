/**
 * SecurityDashboard - Tableau de bord de sécurité des tokens
 *
 * Affiche les statistiques de sécurité et permet la gestion des tokens.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Shield,
  Lock,
  Unlock,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Clock,
  History,
  XCircle,
  Info,
} from 'lucide-react';
import {

import { createModuleLogger } from '../utils/logger';

const log = createModuleLogger('SecurityDashboard');
  TokenSecurityService,
  TokenSecurityStats,
  SecurityAlert,
  ConnectionNeedingRotation,
} from '../services/TokenSecurityService';

interface SecurityDashboardProps {
  onClose?: () => void;
}

export const SecurityDashboard: React.FC<SecurityDashboardProps> = ({ onClose }) => {
  const { t } = useTranslation();

  // États
  const [stats, setStats] = useState<TokenSecurityStats | null>(null);
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const [needsRotation, setNeedsRotation] = useState<ConnectionNeedingRotation[]>([]);
  const [loading, setLoading] = useState(true);
  const [rotating, setRotating] = useState(false);
  const [rotationResult, setRotationResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  // Charger les données
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsData, alertsData, rotationData] = await Promise.all([
        TokenSecurityService.getSecurityStats(),
        TokenSecurityService.getSecurityAlerts(),
        TokenSecurityService.getConnectionsNeedingRotation(),
      ]);

      setStats(statsData);
      setAlerts(alertsData);
      setNeedsRotation(rotationData);
    } catch (error) {
      log.error('Error loading security data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Rotation des tokens
  const handleRotateAll = async () => {
    setRotating(true);
    setRotationResult(null);

    try {
      const result = await TokenSecurityService.rotateTokens({ force: true });

      setRotationResult({
        success: result.success && result.failed === 0,
        message:
          result.rotated > 0
            ? `${result.rotated} token(s) renouvelé(s) avec succès${result.failed > 0 ? `, ${result.failed} échec(s)` : ''}`
            : 'Aucun token à renouveler',
      });

      // Recharger les données
      await loadData();
    } catch (error) {
      setRotationResult({
        success: false,
        message: 'Erreur lors de la rotation des tokens',
      });
    } finally {
      setRotating(false);
    }
  };

  // Rotation d'un token spécifique
  const handleRotateOne = async (connectionId: string) => {
    setRotating(true);

    try {
      const result = await TokenSecurityService.rotateTokens({
        connectionId,
        force: true,
        reason: 'manual',
      });

      setRotationResult({
        success: result.success && result.rotated > 0,
        message: result.rotated > 0 ? 'Token renouvelé avec succès' : 'Échec du renouvellement',
      });

      await loadData();
    } catch {
      setRotationResult({
        success: false,
        message: 'Erreur lors du renouvellement',
      });
    } finally {
      setRotating(false);
    }
  };

  // Acquitter une alerte
  const handleAcknowledgeAlert = async (alertId: string) => {
    const success = await TokenSecurityService.acknowledgeAlert(alertId);
    if (success) {
      setAlerts((prev) =>
        prev.map((a) => (a.id === alertId ? { ...a, acknowledged: true } : a))
      );
    }
  };

  // Résoudre une alerte
  const handleResolveAlert = async (alertId: string) => {
    const success = await TokenSecurityService.resolveAlert(alertId);
    if (success) {
      setAlerts((prev) => prev.filter((a) => a.id !== alertId));
    }
  };

  // Rendu de la sévérité
  const renderSeverity = (severity: string) => {
    const colors: Record<string, string> = {
      critical: 'bg-red-500 text-white',
      high: 'bg-orange-500 text-white',
      medium: 'bg-yellow-500 text-black',
      low: 'bg-blue-500 text-white',
    };

    return (
      <span className={`px-2 py-1 rounded text-xs font-medium ${colors[severity] || 'bg-gray-500'}`}>
        {severity.toUpperCase()}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <RefreshCw className="w-6 h-6 animate-spin text-gray-400" />
        <span className="ml-2 text-gray-500">Chargement...</span>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg max-w-4xl w-full max-h-[80vh] overflow-y-auto">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-blue-500" />
          <h2 className="text-lg font-semibold">Sécurité des Tokens</h2>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
          >
            <XCircle className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Stats */}
      {stats && (
        <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-4 border-b border-gray-200 dark:border-gray-700">
          <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <Lock className="w-4 h-4" />
              Chiffrés
            </div>
            <div className="text-2xl font-bold text-green-500">{stats.encryptedTokens}</div>
          </div>

          <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <Unlock className="w-4 h-4" />
              Non chiffrés
            </div>
            <div className="text-2xl font-bold text-orange-500">{stats.unencryptedTokens}</div>
          </div>

          <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <Clock className="w-4 h-4" />
              À renouveler
            </div>
            <div className="text-2xl font-bold text-yellow-500">{stats.needsRotation}</div>
          </div>

          <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <AlertTriangle className="w-4 h-4" />
              Alertes
            </div>
            <div className="text-2xl font-bold text-red-500">{stats.pendingAlerts}</div>
          </div>
        </div>
      )}

      {/* Message de résultat */}
      {rotationResult && (
        <div
          className={`p-3 mx-4 mt-4 rounded-lg flex items-center gap-2 ${
            rotationResult.success
              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
              : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
          }`}
        >
          {rotationResult.success ? (
            <CheckCircle className="w-5 h-5" />
          ) : (
            <XCircle className="w-5 h-5" />
          )}
          {rotationResult.message}
        </div>
      )}

      {/* Actions */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={handleRotateAll}
          disabled={rotating}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${rotating ? 'animate-spin' : ''}`} />
          {rotating ? 'Rotation en cours...' : 'Renouveler tous les tokens'}
        </button>
      </div>

      {/* Alertes de sécurité */}
      {alerts.length > 0 && (
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            Alertes de sécurité ({alerts.length})
          </h3>
          <div className="space-y-2">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      {renderSeverity(alert.severity)}
                      <span className="font-medium">{alert.alertType.replace(/_/g, ' ')}</span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {alert.description || 'Activité suspecte détectée'}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(alert.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {!alert.acknowledged && (
                      <button
                        onClick={() => handleAcknowledgeAlert(alert.id)}
                        className="text-xs bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded hover:bg-gray-300"
                      >
                        Acquitter
                      </button>
                    )}
                    <button
                      onClick={() => handleResolveAlert(alert.id)}
                      className="text-xs bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600"
                    >
                      Résoudre
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tokens à renouveler */}
      {needsRotation.length > 0 && (
        <div className="p-4">
          <h3 className="font-semibold mb-3 flex items-center gap-2">
            <History className="w-5 h-5 text-yellow-500" />
            Tokens à renouveler ({needsRotation.length})
          </h3>
          <div className="space-y-2">
            {needsRotation.map((conn) => (
              <div
                key={conn.connectionId}
                className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3 flex items-center justify-between"
              >
                <div>
                  <div className="font-medium capitalize">{conn.platform}</div>
                  <div className="text-sm text-gray-500">@{conn.username}</div>
                  <div className="text-xs text-gray-400">
                    {conn.daysSinceRotation} jours depuis la dernière rotation
                  </div>
                </div>
                <button
                  onClick={() => handleRotateOne(conn.connectionId)}
                  disabled={rotating}
                  className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded text-sm flex items-center gap-1 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3 h-3 ${rotating ? 'animate-spin' : ''}`} />
                  Renouveler
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Message si tout est ok */}
      {alerts.length === 0 && needsRotation.length === 0 && stats?.unencryptedTokens === 0 && (
        <div className="p-8 text-center">
          <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
          <p className="text-lg font-medium text-green-600">Tout est sécurisé !</p>
          <p className="text-sm text-gray-500 mt-1">
            Tous vos tokens sont chiffrés et à jour.
          </p>
        </div>
      )}

      {/* Info */}
      <div className="p-4 bg-gray-50 dark:bg-gray-700 border-t border-gray-200 dark:border-gray-600">
        <div className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
          <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-medium mb-1">À propos de la sécurité des tokens</p>
            <ul className="list-disc list-inside space-y-1 text-xs">
              <li>Les tokens sont chiffrés avec AES-256 avant stockage</li>
              <li>Nous recommandons une rotation tous les 30 jours</li>
              <li>Les alertes indiquent des activités potentiellement suspectes</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityDashboard;

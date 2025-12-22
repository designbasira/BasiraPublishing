/**
 * useOffline - Hook pour la gestion du mode hors-ligne
 *
 * UX-002: Mode hors-ligne avec sync
 *
 * Ce hook fournit:
 * - État de connexion en temps réel
 * - Fonctions de cache et synchronisation
 * - Gestion des brouillons hors-ligne
 */

import { useState, useEffect, useCallback } from 'react';
import { syncService, ConnectionStatus, SyncStatus, SyncResult, SyncEvent } from '../services/offline/SyncService';
import { offlineStorage } from '../services/offline/OfflineStorageService';

import { createModuleLogger } from '../utils/logger';

const log = createModuleLogger('useOffline');

interface UseOfflineReturn {
  // État
  isOnline: boolean;
  connectionStatus: ConnectionStatus;
  syncStatus: SyncStatus;
  pendingActionsCount: number;

  // Actions
  sync: () => Promise<SyncResult>;
  queueAction: (
    type: 'create' | 'update' | 'delete',
    entity: 'post' | 'draft' | 'account' | 'media',
    data: any
  ) => Promise<void>;

  // Cache
  cacheData: (store: 'posts' | 'accounts', id: string, data: any) => Promise<void>;
  getCachedData: (store: 'posts' | 'accounts', id: string) => Promise<any | null>;

  // Brouillons
  saveDraft: (id: string, data: any, autoSaved?: boolean) => Promise<void>;
  getDraft: (id: string) => Promise<any | null>;
  getAllDrafts: () => Promise<Array<{ id: string; data: any; savedAt: number; autoSaved: boolean }>>;
  deleteDraft: (id: string) => Promise<void>;
}

export const useOffline = (): UseOfflineReturn => {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>(
    syncService.getConnectionStatus()
  );
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(syncService.getSyncStatus());
  const [pendingActionsCount, setPendingActionsCount] = useState(0);

  // S'abonner aux événements de sync
  useEffect(() => {
    const handleSyncEvent = (event: SyncEvent) => {
      switch (event.type) {
        case 'start':
          setSyncStatus('syncing');
          break;
        case 'complete':
          setSyncStatus(event.data?.failed > 0 ? 'error' : 'success');
          updatePendingCount();
          break;
        case 'error':
          setSyncStatus('error');
          break;
      }
    };

    const unsubscribe = syncService.subscribe(handleSyncEvent);

    return () => {
      unsubscribe();
    };
  }, []);

  // Écouter les changements de connexion
  useEffect(() => {
    const handleOnline = () => {
      setConnectionStatus(syncService.getConnectionStatus());
    };

    const handleOffline = () => {
      setConnectionStatus('offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Vérification périodique
    const interval = setInterval(() => {
      setConnectionStatus(syncService.getConnectionStatus());
    }, 5000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, []);

  // Mettre à jour le compteur d'actions en attente
  const updatePendingCount = useCallback(async () => {
    const count = await syncService.getPendingCount();
    setPendingActionsCount(count);
  }, []);

  // Mettre à jour le compteur au montage et périodiquement
  useEffect(() => {
    updatePendingCount();
    const interval = setInterval(updatePendingCount, 10000);
    return () => clearInterval(interval);
  }, [updatePendingCount]);

  // Synchroniser
  const sync = useCallback(async (): Promise<SyncResult> => {
    return syncService.sync();
  }, []);

  // Ajouter une action à la file d'attente
  const queueAction = useCallback(
    async (
      type: 'create' | 'update' | 'delete',
      entity: 'post' | 'draft' | 'account' | 'media',
      data: any
    ): Promise<void> => {
      await syncService.queueAndSync(type, entity, data);
      await updatePendingCount();
    },
    [updatePendingCount]
  );

  // Mettre en cache des données
  const cacheData = useCallback(
    async (store: 'posts' | 'accounts', id: string, data: any): Promise<void> => {
      if (store === 'posts') {
        await offlineStorage.cachePost(id, data);
      } else if (store === 'accounts') {
        await offlineStorage.cacheAccount(id, data);
      }
    },
    []
  );

  // Récupérer des données du cache
  const getCachedData = useCallback(
    async (store: 'posts' | 'accounts', id: string): Promise<any | null> => {
      if (store === 'posts') {
        return offlineStorage.getCachedPost(id);
      } else if (store === 'accounts') {
        return offlineStorage.getCachedAccount(id);
      }
      return null;
    },
    []
  );

  // Sauvegarder un brouillon
  const saveDraft = useCallback(
    async (id: string, data: any, autoSaved = false): Promise<void> => {
      await offlineStorage.saveDraft(id, data, autoSaved);
    },
    []
  );

  // Récupérer un brouillon
  const getDraft = useCallback(async (id: string): Promise<any | null> => {
    return offlineStorage.getDraft(id);
  }, []);

  // Récupérer tous les brouillons
  const getAllDrafts = useCallback(async () => {
    return offlineStorage.getAllDrafts();
  }, []);

  // Supprimer un brouillon
  const deleteDraft = useCallback(async (id: string): Promise<void> => {
    await offlineStorage.deleteDraft(id);
  }, []);

  return {
    isOnline: syncService.isOnline(),
    connectionStatus,
    syncStatus,
    pendingActionsCount,
    sync,
    queueAction,
    cacheData,
    getCachedData,
    saveDraft,
    getDraft,
    getAllDrafts,
    deleteDraft,
  };
};

/**
 * useAutoSave - Hook pour l'auto-save des brouillons
 */
interface UseAutoSaveOptions {
  id: string;
  data: any;
  delay?: number;
  enabled?: boolean;
}

export const useAutoSave = ({
  id,
  data,
  delay = 3000,
  enabled = true,
}: UseAutoSaveOptions): { saving: boolean; lastSaved: Date | null } => {
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  useEffect(() => {
    if (!enabled || !data) return;

    const timeoutId = setTimeout(async () => {
      setSaving(true);
      try {
        await offlineStorage.saveDraft(id, data, true);
        setLastSaved(new Date());
      } catch (error) {
        log.error('Error:', error);
      } finally {
        setSaving(false);
      }
    }, delay);

    return () => clearTimeout(timeoutId);
  }, [id, data, delay, enabled]);

  return { saving, lastSaved };
};

export default useOffline;

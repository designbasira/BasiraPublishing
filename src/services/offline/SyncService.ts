/**
 * SyncService - Service de synchronisation hors-ligne
 *
 * UX-002: Mode hors-ligne avec sync
 *
 * Ce service gère:
 * - Détection de l'état de connexion
 * - Synchronisation des actions en attente
 * - Stratégies de résolution de conflits
 * - Notifications de sync
 */

import { offlineStorage } from './OfflineStorageService';
import { createModuleLogger } from '../../utils/logger';

const log = createModuleLogger('SyncService');

// Types
export type ConnectionStatus = 'online' | 'offline' | 'slow';

export type SyncStatus = 'idle' | 'syncing' | 'error' | 'success';

export interface SyncResult {
  success: boolean;
  synced: number;
  failed: number;
  errors: Array<{ actionId: string; error: string }>;
}

export interface SyncEvent {
  type: 'start' | 'progress' | 'complete' | 'error' | 'conflict';
  data?: any;
}

type SyncEventListener = (event: SyncEvent) => void;

/**
 * Service de synchronisation
 */
class SyncService {
  private connectionStatus: ConnectionStatus = 'online';
  private syncStatus: SyncStatus = 'idle';
  private listeners: Set<SyncEventListener> = new Set();
  private syncInProgress = false;
  private retryTimeout: NodeJS.Timeout | null = null;

  // Configuration
  private readonly MAX_RETRIES = 3;
  private readonly RETRY_DELAY = 5000; // 5 secondes
  private readonly SYNC_INTERVAL = 30000; // 30 secondes
  private readonly CONNECTION_CHECK_INTERVAL = 10000; // 10 secondes

  constructor() {
    this.init();
  }

  /**
   * Initialiser le service
   */
  private init(): void {
    // Écouter les changements de connexion
    window.addEventListener('online', () => this.handleOnline());
    window.addEventListener('offline', () => this.handleOffline());

    // Vérifier l'état initial
    this.checkConnection();

    // Vérification périodique de la connexion
    setInterval(() => this.checkConnection(), this.CONNECTION_CHECK_INTERVAL);

    // Initialiser le stockage
    offlineStorage.init().catch((err) => log.error('Offline storage init error', err));
  }

  /**
   * Vérifier l'état de la connexion
   */
  private async checkConnection(): Promise<void> {
    if (!navigator.onLine) {
      this.setConnectionStatus('offline');
      return;
    }

    try {
      const start = Date.now();
      const response = await fetch('/api/health', {
        method: 'HEAD',
        cache: 'no-cache',
      });
      const latency = Date.now() - start;

      if (response.ok) {
        // Connexion lente si > 2s
        this.setConnectionStatus(latency > 2000 ? 'slow' : 'online');
      } else {
        this.setConnectionStatus('offline');
      }
    } catch {
      // Si l'endpoint n'existe pas, utiliser navigator.onLine
      this.setConnectionStatus(navigator.onLine ? 'online' : 'offline');
    }
  }

  /**
   * Définir le statut de connexion
   */
  private setConnectionStatus(status: ConnectionStatus): void {
    if (this.connectionStatus !== status) {
      const previousStatus = this.connectionStatus;
      this.connectionStatus = status;

      log.debug('Connection status changed: ${previousStatus} -> ${status}');

      // Si on passe en ligne, synchroniser
      if (status === 'online' && previousStatus === 'offline') {
        this.sync();
      }
    }
  }

  /**
   * Gérer le passage en ligne
   */
  private handleOnline(): void {
    log.debug('Browser reports online');
    this.checkConnection();
  }

  /**
   * Gérer le passage hors-ligne
   */
  private handleOffline(): void {
    log.debug('Browser reports offline');
    this.setConnectionStatus('offline');
  }

  /**
   * Obtenir le statut de connexion
   */
  getConnectionStatus(): ConnectionStatus {
    return this.connectionStatus;
  }

  /**
   * Obtenir le statut de synchronisation
   */
  getSyncStatus(): SyncStatus {
    return this.syncStatus;
  }

  /**
   * Vérifier si en ligne
   */
  isOnline(): boolean {
    return this.connectionStatus === 'online' || this.connectionStatus === 'slow';
  }

  /**
   * S'abonner aux événements de sync
   */
  subscribe(listener: SyncEventListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /**
   * Émettre un événement
   */
  private emit(event: SyncEvent): void {
    this.listeners.forEach((listener) => {
      try {
        listener(event);
      } catch (error) {
        log.error('Listener error:', error);
      }
    });
  }

  /**
   * Synchroniser les actions en attente
   */
  async sync(): Promise<SyncResult> {
    if (this.syncInProgress) {
      log.debug('Sync already in progress');
      return { success: true, synced: 0, failed: 0, errors: [] };
    }

    if (!this.isOnline()) {
      log.debug('Cannot sync while offline');
      return { success: false, synced: 0, failed: 0, errors: [] };
    }

    this.syncInProgress = true;
    this.syncStatus = 'syncing';
    this.emit({ type: 'start' });

    const result: SyncResult = {
      success: true,
      synced: 0,
      failed: 0,
      errors: [],
    };

    try {
      const pendingActions = await offlineStorage.getPendingActions();
      const total = pendingActions.length;

      log.debug('Starting sync of ${total} pending actions');

      for (let i = 0; i < pendingActions.length; i++) {
        const action = pendingActions[i];

        // Ne pas réessayer trop de fois
        if (action.retryCount >= this.MAX_RETRIES) {
          log.debug('Skipping action ${action.id}: max retries exceeded');
          result.failed++;
          result.errors.push({
            actionId: action.id,
            error: 'Max retries exceeded',
          });
          continue;
        }

        try {
          await this.processAction(action);
          await offlineStorage.removeAction(action.id);
          result.synced++;

          this.emit({
            type: 'progress',
            data: { current: i + 1, total, action },
          });
        } catch (error: any) {
          log.error(`Failed to process action ${action.id}`, error);
          await offlineStorage.markActionFailed(action.id, error.message);
          result.failed++;
          result.errors.push({
            actionId: action.id,
            error: error.message,
          });
        }
      }

      // Mettre à jour le statut
      if (result.failed === 0) {
        this.syncStatus = 'success';
        log.debug('Sync completed: ${result.synced} actions synced');
      } else {
        this.syncStatus = 'error';
        result.success = false;
        log.debug('Sync completed with errors: ${result.synced} synced, ${result.failed} failed');

        // Planifier une nouvelle tentative
        this.scheduleRetry();
      }

      this.emit({ type: 'complete', data: result });
    } catch (error: any) {
      log.error('Sync error:', error);
      this.syncStatus = 'error';
      result.success = false;
      result.errors.push({ actionId: 'sync', error: error.message });

      this.emit({ type: 'error', data: error });
      this.scheduleRetry();
    } finally {
      this.syncInProgress = false;
    }

    return result;
  }

  /**
   * Traiter une action en attente
   */
  private async processAction(action: {
    id: string;
    type: 'create' | 'update' | 'delete';
    entity: 'post' | 'draft' | 'account' | 'media';
    data: any;
  }): Promise<void> {
    const { type, entity, data } = action;

    // Import dynamique du service approprié
    switch (entity) {
      case 'post':
        await this.processPostAction(type, data);
        break;
      case 'draft':
        await this.processDraftAction(type, data);
        break;
      case 'account':
        await this.processAccountAction(type, data);
        break;
      case 'media':
        await this.processMediaAction(type, data);
        break;
      default:
        throw new Error(`Unknown entity type: ${entity}`);
    }
  }

  /**
   * Traiter une action sur un post
   */
  private async processPostAction(
    type: 'create' | 'update' | 'delete',
    data: any
  ): Promise<void> {
    // Importer dynamiquement pour éviter les dépendances circulaires
    const { getSupabaseClient } = await import('../../api/supabaseClient');
    const supabase = getSupabaseClient();

    switch (type) {
      case 'create':
        const { error: createError } = await supabase.from('posts').insert(data);
        if (createError) throw createError;
        break;

      case 'update':
        const { id: updateId, ...updateData } = data;
        const { error: updateError } = await supabase
          .from('posts')
          .update(updateData)
          .eq('id', updateId);
        if (updateError) throw updateError;
        break;

      case 'delete':
        const { error: deleteError } = await supabase
          .from('posts')
          .delete()
          .eq('id', data.id);
        if (deleteError) throw deleteError;
        break;
    }
  }

  /**
   * Traiter une action sur un brouillon
   */
  private async processDraftAction(
    type: 'create' | 'update' | 'delete',
    data: any
  ): Promise<void> {
    const { getSupabaseClient } = await import('../../api/supabaseClient');
    const supabase = getSupabaseClient();

    switch (type) {
      case 'create':
      case 'update':
        const { error } = await supabase.from('drafts').upsert(data);
        if (error) throw error;
        break;

      case 'delete':
        const { error: deleteError } = await supabase
          .from('drafts')
          .delete()
          .eq('id', data.id);
        if (deleteError) throw deleteError;
        break;
    }
  }

  /**
   * Traiter une action sur un compte
   */
  private async processAccountAction(
    type: 'create' | 'update' | 'delete',
    data: any
  ): Promise<void> {
    const { getSupabaseClient } = await import('../../api/supabaseClient');
    const supabase = getSupabaseClient();

    switch (type) {
      case 'update':
        const { id, ...updateData } = data;
        const { error } = await supabase
          .from('social_accounts')
          .update(updateData)
          .eq('id', id);
        if (error) throw error;
        break;

      case 'delete':
        const { error: deleteError } = await supabase
          .from('social_accounts')
          .delete()
          .eq('id', data.id);
        if (deleteError) throw deleteError;
        break;
    }
  }

  /**
   * Traiter une action sur un média
   */
  private async processMediaAction(
    type: 'create' | 'update' | 'delete',
    data: any
  ): Promise<void> {
    const { getSupabaseClient } = await import('../../api/supabaseClient');
    const supabase = getSupabaseClient();

    switch (type) {
      case 'delete':
        // Supprimer du storage
        if (data.path) {
          const { error: storageError } = await supabase.storage
            .from('media')
            .remove([data.path]);
          if (storageError) log.warn('Storage delete error:', storageError);
        }

        // Supprimer de la base
        if (data.id) {
          const { error } = await supabase
            .from('media_files')
            .delete()
            .eq('id', data.id);
          if (error) throw error;
        }
        break;
    }
  }

  /**
   * Planifier une nouvelle tentative de sync
   */
  private scheduleRetry(): void {
    if (this.retryTimeout) {
      clearTimeout(this.retryTimeout);
    }

    this.retryTimeout = setTimeout(() => {
      if (this.isOnline()) {
        this.sync();
      }
    }, this.RETRY_DELAY);
  }

  /**
   * Forcer une synchronisation
   */
  forceSync(): Promise<SyncResult> {
    return this.sync();
  }

  /**
   * Ajouter une action à la file d'attente et synchroniser si en ligne
   */
  async queueAndSync(
    type: 'create' | 'update' | 'delete',
    entity: 'post' | 'draft' | 'account' | 'media',
    data: any
  ): Promise<{ queued: boolean; synced: boolean }> {
    const actionId = await offlineStorage.queueAction(type, entity, data);

    if (this.isOnline()) {
      const result = await this.sync();
      return {
        queued: true,
        synced: result.success && result.synced > 0,
      };
    }

    return { queued: true, synced: false };
  }

  /**
   * Obtenir le nombre d'actions en attente
   */
  async getPendingCount(): Promise<number> {
    return offlineStorage.getPendingActionsCount();
  }

  /**
   * Nettoyer les actions échouées après trop de tentatives
   */
  async cleanupFailedActions(): Promise<number> {
    const actions = await offlineStorage.getPendingActions();
    let cleaned = 0;

    for (const action of actions) {
      if (action.retryCount >= this.MAX_RETRIES) {
        await offlineStorage.removeAction(action.id);
        cleaned++;
      }
    }

    return cleaned;
  }
}

export const syncService = new SyncService();
export default syncService;

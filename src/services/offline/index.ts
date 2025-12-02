/**
 * Offline Services - Index
 *
 * UX-002: Mode hors-ligne avec sync
 *
 * Export centralisé des services hors-ligne
 */

export { offlineStorage } from './OfflineStorageService';
export { syncService } from './SyncService';

export type {
  ConnectionStatus,
  SyncStatus,
  SyncResult,
  SyncEvent,
} from './SyncService';

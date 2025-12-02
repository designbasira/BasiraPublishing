/**
 * Tests pour useOffline hook
 *
 * TEST-004: Tests pour les hooks personnalisés
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';

// Mock des services offline
vi.mock('../../services/offline/SyncService', () => ({
  syncService: {
    getConnectionStatus: vi.fn().mockReturnValue('online'),
    getSyncStatus: vi.fn().mockReturnValue('idle'),
    isOnline: vi.fn().mockReturnValue(true),
    subscribe: vi.fn().mockReturnValue(() => {}),
    sync: vi.fn().mockResolvedValue({ success: true, synced: 0, failed: 0, errors: [] }),
    queueAndSync: vi.fn().mockResolvedValue({ queued: true, synced: true }),
    getPendingCount: vi.fn().mockResolvedValue(0),
  },
}));

vi.mock('../../services/offline/OfflineStorageService', () => ({
  offlineStorage: {
    init: vi.fn().mockResolvedValue(undefined),
    cachePost: vi.fn().mockResolvedValue(undefined),
    getCachedPost: vi.fn().mockResolvedValue(null),
    cacheAccount: vi.fn().mockResolvedValue(undefined),
    getCachedAccount: vi.fn().mockResolvedValue(null),
    saveDraft: vi.fn().mockResolvedValue(undefined),
    getDraft: vi.fn().mockResolvedValue(null),
    getAllDrafts: vi.fn().mockResolvedValue([]),
    deleteDraft: vi.fn().mockResolvedValue(undefined),
    queueAction: vi.fn().mockResolvedValue('action-id'),
    getPendingActionsCount: vi.fn().mockResolvedValue(0),
  },
}));

import { useOffline, useAutoSave } from '../../hooks/useOffline';
import { syncService } from '../../services/offline/SyncService';
import { offlineStorage } from '../../services/offline/OfflineStorageService';

describe('useOffline', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('devrait retourner l\'état initial', () => {
    const { result } = renderHook(() => useOffline());

    expect(result.current.isOnline).toBe(true);
    expect(result.current.connectionStatus).toBe('online');
    expect(result.current.syncStatus).toBe('idle');
    expect(result.current.pendingActionsCount).toBe(0);
  });

  it('devrait avoir des fonctions de sync', () => {
    const { result } = renderHook(() => useOffline());

    expect(typeof result.current.sync).toBe('function');
    expect(typeof result.current.queueAction).toBe('function');
  });

  it('devrait avoir des fonctions de cache', () => {
    const { result } = renderHook(() => useOffline());

    expect(typeof result.current.cacheData).toBe('function');
    expect(typeof result.current.getCachedData).toBe('function');
  });

  it('devrait avoir des fonctions de brouillon', () => {
    const { result } = renderHook(() => useOffline());

    expect(typeof result.current.saveDraft).toBe('function');
    expect(typeof result.current.getDraft).toBe('function');
    expect(typeof result.current.getAllDrafts).toBe('function');
    expect(typeof result.current.deleteDraft).toBe('function');
  });

  describe('cacheData', () => {
    it('devrait appeler cachePost pour les posts', async () => {
      const { result } = renderHook(() => useOffline());

      await act(async () => {
        await result.current.cacheData('posts', 'post-1', { content: 'test' });
      });

      expect(offlineStorage.cachePost).toHaveBeenCalledWith('post-1', { content: 'test' });
    });

    it('devrait appeler cacheAccount pour les comptes', async () => {
      const { result } = renderHook(() => useOffline());

      await act(async () => {
        await result.current.cacheData('accounts', 'account-1', { platform: 'instagram' });
      });

      expect(offlineStorage.cacheAccount).toHaveBeenCalledWith('account-1', { platform: 'instagram' });
    });
  });

  describe('saveDraft', () => {
    it('devrait sauvegarder un brouillon', async () => {
      const { result } = renderHook(() => useOffline());

      await act(async () => {
        await result.current.saveDraft('draft-1', { content: 'draft content' }, false);
      });

      expect(offlineStorage.saveDraft).toHaveBeenCalledWith('draft-1', { content: 'draft content' }, false);
    });
  });

  describe('sync', () => {
    it('devrait appeler la synchronisation', async () => {
      const { result } = renderHook(() => useOffline());

      await act(async () => {
        const syncResult = await result.current.sync();
        expect(syncResult.success).toBe(true);
      });

      expect(syncService.sync).toHaveBeenCalled();
    });
  });

  describe('queueAction', () => {
    it('devrait ajouter une action à la file d\'attente', async () => {
      const { result } = renderHook(() => useOffline());

      await act(async () => {
        await result.current.queueAction('create', 'post', { content: 'new post' });
      });

      expect(syncService.queueAndSync).toHaveBeenCalledWith('create', 'post', { content: 'new post' });
    });
  });
});

describe('useAutoSave', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('devrait retourner l\'état initial', () => {
    const { result } = renderHook(() =>
      useAutoSave({
        id: 'test-id',
        data: { content: 'test' },
      })
    );

    expect(result.current.saving).toBe(false);
    expect(result.current.lastSaved).toBeNull();
  });

  it('devrait sauvegarder après le délai', async () => {
    const { result } = renderHook(() =>
      useAutoSave({
        id: 'test-id',
        data: { content: 'test' },
        delay: 1000,
        enabled: true,
      })
    );

    // Avancer le temps
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });

    // Attendre que la sauvegarde soit terminée
    await waitFor(() => {
      expect(offlineStorage.saveDraft).toHaveBeenCalled();
    });
  });

  it('ne devrait pas sauvegarder si disabled', async () => {
    renderHook(() =>
      useAutoSave({
        id: 'test-id',
        data: { content: 'test' },
        delay: 1000,
        enabled: false,
      })
    );

    await act(async () => {
      vi.advanceTimersByTime(2000);
    });

    expect(offlineStorage.saveDraft).not.toHaveBeenCalled();
  });
});

/**
 * OfflineStorageService - Stockage local pour le mode hors-ligne
 *
 * UX-002: Mode hors-ligne avec sync
 *
 * Ce service fournit:
 * - Stockage IndexedDB pour les données hors-ligne
 * - Cache des requêtes API
 * - File d'attente des actions hors-ligne
 * - Gestion de la synchronisation
 */

import { openDB, DBSchema, IDBPDatabase } from 'idb';

// Schéma de la base de données IndexedDB
interface OfflineDBSchema extends DBSchema {
  // Cache des posts
  posts: {
    key: string;
    value: {
      id: string;
      data: any;
      cachedAt: number;
      expiresAt: number;
    };
    indexes: {
      'by-cached-at': number;
      'by-expires-at': number;
    };
  };

  // Cache des comptes
  accounts: {
    key: string;
    value: {
      id: string;
      data: any;
      cachedAt: number;
      expiresAt: number;
    };
    indexes: {
      'by-cached-at': number;
    };
  };

  // Cache des médias (métadonnées)
  media: {
    key: string;
    value: {
      id: string;
      data: any;
      cachedAt: number;
      expiresAt: number;
    };
    indexes: {
      'by-cached-at': number;
    };
  };

  // File d'attente des actions hors-ligne
  pendingActions: {
    key: string;
    value: {
      id: string;
      type: 'create' | 'update' | 'delete';
      entity: 'post' | 'draft' | 'account' | 'media';
      data: any;
      createdAt: number;
      retryCount: number;
      lastError?: string;
    };
    indexes: {
      'by-created-at': number;
      'by-entity': string;
    };
  };

  // Cache des drafts (brouillons)
  drafts: {
    key: string;
    value: {
      id: string;
      data: any;
      savedAt: number;
      autoSaved: boolean;
    };
    indexes: {
      'by-saved-at': number;
    };
  };

  // Métadonnées de synchronisation
  syncMeta: {
    key: string;
    value: {
      entity: string;
      lastSyncAt: number;
      syncCursor?: string;
    };
  };
}

const DB_NAME = 'basira-offline-db';
const DB_VERSION = 1;

// Durées de cache par défaut (en millisecondes)
const CACHE_DURATIONS = {
  posts: 5 * 60 * 1000, // 5 minutes
  accounts: 30 * 60 * 1000, // 30 minutes
  media: 60 * 60 * 1000, // 1 heure
  drafts: 7 * 24 * 60 * 60 * 1000, // 7 jours
};

/**
 * Service de stockage hors-ligne
 */
class OfflineStorageService {
  private db: IDBPDatabase<OfflineDBSchema> | null = null;
  private dbPromise: Promise<IDBPDatabase<OfflineDBSchema>> | null = null;

  /**
   * Initialiser la base de données
   */
  async init(): Promise<void> {
    if (this.dbPromise) {
      await this.dbPromise;
      return;
    }

    this.dbPromise = openDB<OfflineDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Store des posts
        if (!db.objectStoreNames.contains('posts')) {
          const postsStore = db.createObjectStore('posts', { keyPath: 'id' });
          postsStore.createIndex('by-cached-at', 'cachedAt');
          postsStore.createIndex('by-expires-at', 'expiresAt');
        }

        // Store des comptes
        if (!db.objectStoreNames.contains('accounts')) {
          const accountsStore = db.createObjectStore('accounts', { keyPath: 'id' });
          accountsStore.createIndex('by-cached-at', 'cachedAt');
        }

        // Store des médias
        if (!db.objectStoreNames.contains('media')) {
          const mediaStore = db.createObjectStore('media', { keyPath: 'id' });
          mediaStore.createIndex('by-cached-at', 'cachedAt');
        }

        // Store des actions en attente
        if (!db.objectStoreNames.contains('pendingActions')) {
          const actionsStore = db.createObjectStore('pendingActions', { keyPath: 'id' });
          actionsStore.createIndex('by-created-at', 'createdAt');
          actionsStore.createIndex('by-entity', 'entity');
        }

        // Store des brouillons
        if (!db.objectStoreNames.contains('drafts')) {
          const draftsStore = db.createObjectStore('drafts', { keyPath: 'id' });
          draftsStore.createIndex('by-saved-at', 'savedAt');
        }

        // Store des métadonnées de sync
        if (!db.objectStoreNames.contains('syncMeta')) {
          db.createObjectStore('syncMeta', { keyPath: 'entity' });
        }
      },
    });

    this.db = await this.dbPromise;
  }

  /**
   * Obtenir la base de données
   */
  private async getDB(): Promise<IDBPDatabase<OfflineDBSchema>> {
    if (!this.db) {
      await this.init();
    }
    return this.db!;
  }

  // ========================================
  // Posts
  // ========================================

  /**
   * Mettre en cache un post
   */
  async cachePost(id: string, data: any): Promise<void> {
    const db = await this.getDB();
    const now = Date.now();
    await db.put('posts', {
      id,
      data,
      cachedAt: now,
      expiresAt: now + CACHE_DURATIONS.posts,
    });
  }

  /**
   * Mettre en cache plusieurs posts
   */
  async cachePosts(posts: Array<{ id: string; data: any }>): Promise<void> {
    const db = await this.getDB();
    const tx = db.transaction('posts', 'readwrite');
    const now = Date.now();

    await Promise.all([
      ...posts.map((post) =>
        tx.store.put({
          id: post.id,
          data: post.data,
          cachedAt: now,
          expiresAt: now + CACHE_DURATIONS.posts,
        })
      ),
      tx.done,
    ]);
  }

  /**
   * Récupérer un post du cache
   */
  async getCachedPost(id: string): Promise<any | null> {
    const db = await this.getDB();
    const cached = await db.get('posts', id);

    if (!cached) return null;

    // Vérifier si expiré
    if (cached.expiresAt < Date.now()) {
      await db.delete('posts', id);
      return null;
    }

    return cached.data;
  }

  /**
   * Récupérer tous les posts du cache
   */
  async getAllCachedPosts(): Promise<any[]> {
    const db = await this.getDB();
    const all = await db.getAll('posts');
    const now = Date.now();

    // Filtrer les expirés
    const valid = all.filter((item) => item.expiresAt > now);
    return valid.map((item) => item.data);
  }

  // ========================================
  // Comptes
  // ========================================

  /**
   * Mettre en cache un compte
   */
  async cacheAccount(id: string, data: any): Promise<void> {
    const db = await this.getDB();
    const now = Date.now();
    await db.put('accounts', {
      id,
      data,
      cachedAt: now,
      expiresAt: now + CACHE_DURATIONS.accounts,
    });
  }

  /**
   * Récupérer un compte du cache
   */
  async getCachedAccount(id: string): Promise<any | null> {
    const db = await this.getDB();
    const cached = await db.get('accounts', id);

    if (!cached || cached.expiresAt < Date.now()) {
      if (cached) await db.delete('accounts', id);
      return null;
    }

    return cached.data;
  }

  /**
   * Récupérer tous les comptes du cache
   */
  async getAllCachedAccounts(): Promise<any[]> {
    const db = await this.getDB();
    const all = await db.getAll('accounts');
    const now = Date.now();
    return all.filter((item) => item.expiresAt > now).map((item) => item.data);
  }

  // ========================================
  // Brouillons
  // ========================================

  /**
   * Sauvegarder un brouillon
   */
  async saveDraft(id: string, data: any, autoSaved = false): Promise<void> {
    const db = await this.getDB();
    await db.put('drafts', {
      id,
      data,
      savedAt: Date.now(),
      autoSaved,
    });
  }

  /**
   * Récupérer un brouillon
   */
  async getDraft(id: string): Promise<any | null> {
    const db = await this.getDB();
    const draft = await db.get('drafts', id);
    return draft?.data || null;
  }

  /**
   * Récupérer tous les brouillons
   */
  async getAllDrafts(): Promise<Array<{ id: string; data: any; savedAt: number; autoSaved: boolean }>> {
    const db = await this.getDB();
    const all = await db.getAll('drafts');
    return all.map(({ id, data, savedAt, autoSaved }) => ({ id, data, savedAt, autoSaved }));
  }

  /**
   * Supprimer un brouillon
   */
  async deleteDraft(id: string): Promise<void> {
    const db = await this.getDB();
    await db.delete('drafts', id);
  }

  // ========================================
  // Actions en attente (file d'attente de sync)
  // ========================================

  /**
   * Ajouter une action à la file d'attente
   */
  async queueAction(
    type: 'create' | 'update' | 'delete',
    entity: 'post' | 'draft' | 'account' | 'media',
    data: any
  ): Promise<string> {
    const db = await this.getDB();
    const id = `${entity}-${type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    await db.put('pendingActions', {
      id,
      type,
      entity,
      data,
      createdAt: Date.now(),
      retryCount: 0,
    });

    return id;
  }

  /**
   * Récupérer toutes les actions en attente
   */
  async getPendingActions(): Promise<
    Array<{
      id: string;
      type: 'create' | 'update' | 'delete';
      entity: 'post' | 'draft' | 'account' | 'media';
      data: any;
      createdAt: number;
      retryCount: number;
      lastError?: string;
    }>
  > {
    const db = await this.getDB();
    return db.getAllFromIndex('pendingActions', 'by-created-at');
  }

  /**
   * Récupérer les actions en attente par entité
   */
  async getPendingActionsByEntity(
    entity: 'post' | 'draft' | 'account' | 'media'
  ): Promise<
    Array<{
      id: string;
      type: 'create' | 'update' | 'delete';
      entity: string;
      data: any;
      createdAt: number;
      retryCount: number;
      lastError?: string;
    }>
  > {
    const db = await this.getDB();
    return db.getAllFromIndex('pendingActions', 'by-entity', entity);
  }

  /**
   * Marquer une action comme échouée
   */
  async markActionFailed(id: string, error: string): Promise<void> {
    const db = await this.getDB();
    const action = await db.get('pendingActions', id);

    if (action) {
      action.retryCount++;
      action.lastError = error;
      await db.put('pendingActions', action);
    }
  }

  /**
   * Supprimer une action de la file d'attente
   */
  async removeAction(id: string): Promise<void> {
    const db = await this.getDB();
    await db.delete('pendingActions', id);
  }

  /**
   * Nombre d'actions en attente
   */
  async getPendingActionsCount(): Promise<number> {
    const db = await this.getDB();
    return db.count('pendingActions');
  }

  // ========================================
  // Métadonnées de synchronisation
  // ========================================

  /**
   * Enregistrer la dernière synchronisation
   */
  async setSyncMeta(entity: string, cursor?: string): Promise<void> {
    const db = await this.getDB();
    await db.put('syncMeta', {
      entity,
      lastSyncAt: Date.now(),
      syncCursor: cursor,
    });
  }

  /**
   * Récupérer les métadonnées de synchronisation
   */
  async getSyncMeta(entity: string): Promise<{ lastSyncAt: number; syncCursor?: string } | null> {
    const db = await this.getDB();
    const meta = await db.get('syncMeta', entity);
    if (!meta) return null;
    return {
      lastSyncAt: meta.lastSyncAt,
      syncCursor: meta.syncCursor,
    };
  }

  // ========================================
  // Nettoyage
  // ========================================

  /**
   * Nettoyer les entrées expirées
   */
  async cleanExpired(): Promise<void> {
    const db = await this.getDB();
    const now = Date.now();

    // Nettoyer les posts expirés
    const postsTx = db.transaction('posts', 'readwrite');
    const postsIndex = postsTx.store.index('by-expires-at');
    let postsCursor = await postsIndex.openCursor(IDBKeyRange.upperBound(now));

    while (postsCursor) {
      await postsCursor.delete();
      postsCursor = await postsCursor.continue();
    }
    await postsTx.done;

    // Nettoyer les brouillons anciens (plus de 7 jours)
    const draftsTx = db.transaction('drafts', 'readwrite');
    const draftsIndex = draftsTx.store.index('by-saved-at');
    const draftExpiry = now - CACHE_DURATIONS.drafts;
    let draftsCursor = await draftsIndex.openCursor(IDBKeyRange.upperBound(draftExpiry));

    while (draftsCursor) {
      // Ne supprimer que les auto-saves, pas les brouillons manuels
      if (draftsCursor.value.autoSaved) {
        await draftsCursor.delete();
      }
      draftsCursor = await draftsCursor.continue();
    }
    await draftsTx.done;
  }

  /**
   * Vider tout le cache
   */
  async clearAll(): Promise<void> {
    const db = await this.getDB();
    await Promise.all([
      db.clear('posts'),
      db.clear('accounts'),
      db.clear('media'),
      db.clear('pendingActions'),
      db.clear('drafts'),
      db.clear('syncMeta'),
    ]);
  }

  /**
   * Obtenir la taille du stockage utilisé (approximative)
   */
  async getStorageUsage(): Promise<{ used: number; available: number }> {
    if (navigator.storage && navigator.storage.estimate) {
      const estimate = await navigator.storage.estimate();
      return {
        used: estimate.usage || 0,
        available: estimate.quota || 0,
      };
    }

    // Fallback: estimation basée sur le nombre d'entrées
    const db = await this.getDB();
    const counts = await Promise.all([
      db.count('posts'),
      db.count('accounts'),
      db.count('media'),
      db.count('pendingActions'),
      db.count('drafts'),
    ]);

    const totalEntries = counts.reduce((a, b) => a + b, 0);
    // Estimation grossière: ~2KB par entrée en moyenne
    return {
      used: totalEntries * 2048,
      available: 50 * 1024 * 1024, // 50 MB estimation
    };
  }
}

export const offlineStorage = new OfflineStorageService();
export default offlineStorage;

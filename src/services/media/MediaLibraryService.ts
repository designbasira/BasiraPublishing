/**
 * MediaLibraryService - Service complet de gestion de bibliothèque médias
 *
 * MEDIA-003: Bibliothèque médias avec stockage Supabase
 *
 * Ce service gère:
 * - Upload et stockage des fichiers sur Supabase Storage
 * - Organisation en dossiers
 * - Génération automatique de miniatures
 * - Recherche et filtrage
 * - Gestion des favoris et tags
 */

import { supabase } from '../../lib/supabase';
import { createModuleLogger } from '../../utils/logger';
import { ImageResizeService } from './ImageResizeService';
import { VideoConversionService } from './VideoConversionService';

const log = createModuleLogger('MediaLibraryService');

// ============================================================================
// Types
// ============================================================================

export interface MediaFile {
  id: string;
  userId: string;
  projectId?: string | null;
  name: string;
  originalName: string;
  type: 'image' | 'video' | 'audio' | 'document';
  mimeType: string;
  size: number;
  storagePath: string;
  storageBucket: string;
  url: string;
  thumbnailUrl?: string;
  width?: number;
  height?: number;
  duration?: number;
  aspectRatio?: string;
  folderId?: string | null;
  tags: string[];
  description?: string;
  altText?: string;
  status: 'uploading' | 'processing' | 'active' | 'archived' | 'deleted';
  isFavorite: boolean;
  optimizedVersions: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export interface MediaFolder {
  id: string;
  userId: string;
  projectId?: string | null;
  parentId?: string | null;
  name: string;
  slug: string;
  color?: string;
  icon?: string;
  filesCount: number;
  subfoldersCount: number;
  totalSize: number;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface MediaStats {
  totalFiles: number;
  totalImages: number;
  totalVideos: number;
  totalSize: number;
  totalFolders: number;
  favoritesCount: number;
}

export interface UploadOptions {
  projectId?: string;
  folderId?: string;
  tags?: string[];
  description?: string;
  altText?: string;
  generateThumbnail?: boolean;
  optimizeForPlatform?: string;
  onProgress?: (progress: number) => void;
}

export interface SearchOptions {
  query?: string;
  type?: 'image' | 'video' | 'audio' | 'document';
  projectId?: string;
  folderId?: string;
  tags?: string[];
  isFavorite?: boolean;
  sortBy?: 'created_at' | 'name' | 'size';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

// ============================================================================
// Service
// ============================================================================

class MediaLibraryServiceClass {
  private readonly bucketName = 'media-files';

  /**
   * Upload un fichier vers la bibliothèque
   */
  async uploadFile(file: File, options: UploadOptions = {}): Promise<MediaFile | null> {
    try {
      const {
        projectId,
        folderId,
        tags = [],
        description,
        altText,
        generateThumbnail = true,
        onProgress,
      } = options;

      // Obtenir l'utilisateur actuel
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        log.error('User not authenticated');
        return null;
      }

      // Déterminer le type de fichier
      const fileType = this.getFileType(file.type);
      if (!fileType) {
        log.error('Unsupported file type', { mimeType: file.type });
        return null;
      }

      // Générer un nom de fichier unique
      const fileExt = file.name.split('.').pop() || '';
      const uniqueName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
      const storagePath = `${user.id}/${fileType}s/${uniqueName}`;

      log.info('Uploading file', { name: file.name, type: fileType, size: file.size });

      if (onProgress) onProgress(0);

      // Upload vers Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(this.bucketName)
        .upload(storagePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) {
        log.error('Upload failed', uploadError);
        return null;
      }

      if (onProgress) onProgress(50);

      // Obtenir l'URL publique
      const { data: urlData } = supabase.storage
        .from(this.bucketName)
        .getPublicUrl(storagePath);

      // Extraire les métadonnées
      let width: number | undefined;
      let height: number | undefined;
      let duration: number | undefined;
      let aspectRatio: string | undefined;
      let thumbnailUrl: string | undefined;

      if (fileType === 'image') {
        // Obtenir les dimensions de l'image
        const dimensions = await this.getImageDimensions(file);
        width = dimensions.width;
        height = dimensions.height;
        aspectRatio = this.calculateAspectRatio(width, height);

        // Générer une miniature
        if (generateThumbnail) {
          const thumbnail = await ImageResizeService.generateThumbnail(file, 300);
          thumbnailUrl = await this.uploadThumbnail(user.id, uniqueName, thumbnail.blob);
        }
      } else if (fileType === 'video') {
        // Obtenir les métadonnées vidéo
        const metadata = await VideoConversionService.getVideoMetadata(file);
        width = metadata.width;
        height = metadata.height;
        duration = metadata.duration;
        aspectRatio = metadata.aspectRatio;

        // Générer une miniature vidéo
        if (generateThumbnail) {
          try {
            const thumbnailBlob = await VideoConversionService.generateThumbnail(file, 0, 300);
            thumbnailUrl = await this.uploadThumbnail(user.id, uniqueName, thumbnailBlob);
          } catch (err) {
            log.warn('Failed to generate video thumbnail', err);
          }
        }
      }

      if (onProgress) onProgress(80);

      // Enregistrer dans la base de données
      const { data: dbData, error: dbError } = await supabase
        .from('media_files')
        .insert({
          user_id: user.id,
          project_id: projectId || null,
          name: file.name.replace(`.${fileExt}`, ''),
          original_name: file.name,
          type: fileType,
          mime_type: file.type,
          size: file.size,
          storage_path: storagePath,
          storage_bucket: this.bucketName,
          url: urlData.publicUrl,
          thumbnail_url: thumbnailUrl,
          width,
          height,
          duration,
          aspect_ratio: aspectRatio,
          folder_id: folderId || null,
          tags,
          description,
          alt_text: altText,
          status: 'active',
        })
        .select()
        .single();

      if (dbError) {
        log.error('Database insert failed', dbError);
        // Nettoyer le fichier uploadé
        await supabase.storage.from(this.bucketName).remove([storagePath]);
        return null;
      }

      if (onProgress) onProgress(100);

      log.info('File uploaded successfully', { id: dbData.id });

      return this.mapDbToMediaFile(dbData);
    } catch (error) {
      log.error('Upload error', error);
      return null;
    }
  }

  /**
   * Upload multiple fichiers
   */
  async uploadFiles(
    files: File[],
    options: UploadOptions = {},
    onFileProgress?: (index: number, progress: number) => void
  ): Promise<MediaFile[]> {
    const results: MediaFile[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const result = await this.uploadFile(file, {
        ...options,
        onProgress: (progress) => {
          if (onFileProgress) {
            onFileProgress(i, progress);
          }
        },
      });

      if (result) {
        results.push(result);
      }
    }

    return results;
  }

  /**
   * Récupère un fichier par ID
   */
  async getFile(id: string): Promise<MediaFile | null> {
    try {
      const { data, error } = await supabase
        .from('media_files')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        log.error('Get file failed', error);
        return null;
      }

      return this.mapDbToMediaFile(data);
    } catch (error) {
      log.error('Get file error', error);
      return null;
    }
  }

  /**
   * Recherche des fichiers
   */
  async searchFiles(options: SearchOptions = {}): Promise<MediaFile[]> {
    try {
      const {
        query,
        type,
        projectId,
        folderId,
        tags,
        isFavorite,
        sortBy = 'created_at',
        sortOrder = 'desc',
        limit = 50,
        offset = 0,
      } = options;

      let queryBuilder = supabase
        .from('media_files')
        .select('*')
        .eq('status', 'active');

      if (query) {
        queryBuilder = queryBuilder.ilike('name', `%${query}%`);
      }

      if (type) {
        queryBuilder = queryBuilder.eq('type', type);
      }

      if (projectId) {
        queryBuilder = queryBuilder.eq('project_id', projectId);
      }

      if (folderId !== undefined) {
        if (folderId === null) {
          queryBuilder = queryBuilder.is('folder_id', null);
        } else {
          queryBuilder = queryBuilder.eq('folder_id', folderId);
        }
      }

      if (tags && tags.length > 0) {
        queryBuilder = queryBuilder.overlaps('tags', tags);
      }

      if (isFavorite !== undefined) {
        queryBuilder = queryBuilder.eq('is_favorite', isFavorite);
      }

      queryBuilder = queryBuilder
        .order(sortBy, { ascending: sortOrder === 'asc' })
        .range(offset, offset + limit - 1);

      const { data, error } = await queryBuilder;

      if (error) {
        log.error('Search failed', error);
        return [];
      }

      return data.map(this.mapDbToMediaFile);
    } catch (error) {
      log.error('Search error', error);
      return [];
    }
  }

  /**
   * Met à jour un fichier
   */
  async updateFile(
    id: string,
    updates: Partial<Pick<MediaFile, 'name' | 'description' | 'altText' | 'tags' | 'folderId' | 'isFavorite'>>
  ): Promise<boolean> {
    try {
      const dbUpdates: Record<string, unknown> = {};

      if (updates.name !== undefined) dbUpdates.name = updates.name;
      if (updates.description !== undefined) dbUpdates.description = updates.description;
      if (updates.altText !== undefined) dbUpdates.alt_text = updates.altText;
      if (updates.tags !== undefined) dbUpdates.tags = updates.tags;
      if (updates.folderId !== undefined) dbUpdates.folder_id = updates.folderId;
      if (updates.isFavorite !== undefined) dbUpdates.is_favorite = updates.isFavorite;

      const { error } = await supabase
        .from('media_files')
        .update(dbUpdates)
        .eq('id', id);

      if (error) {
        log.error('Update failed', error);
        return false;
      }

      return true;
    } catch (error) {
      log.error('Update error', error);
      return false;
    }
  }

  /**
   * Supprime un fichier (soft delete)
   */
  async deleteFile(id: string, permanent: boolean = false): Promise<boolean> {
    try {
      if (permanent) {
        // Récupérer les infos pour nettoyer le storage
        const { data: file } = await supabase
          .from('media_files')
          .select('storage_path, storage_bucket, thumbnail_url')
          .eq('id', id)
          .single();

        if (file) {
          // Supprimer du storage
          await supabase.storage
            .from(file.storage_bucket)
            .remove([file.storage_path]);

          // Supprimer la miniature si elle existe
          if (file.thumbnail_url) {
            const thumbPath = this.extractPathFromUrl(file.thumbnail_url);
            if (thumbPath) {
              await supabase.storage.from(this.bucketName).remove([thumbPath]);
            }
          }
        }

        // Supprimer de la base de données
        const { error } = await supabase
          .from('media_files')
          .delete()
          .eq('id', id);

        if (error) {
          log.error('Permanent delete failed', error);
          return false;
        }
      } else {
        // Soft delete
        const { error } = await supabase
          .from('media_files')
          .update({
            status: 'deleted',
            deleted_at: new Date().toISOString(),
          })
          .eq('id', id);

        if (error) {
          log.error('Soft delete failed', error);
          return false;
        }
      }

      return true;
    } catch (error) {
      log.error('Delete error', error);
      return false;
    }
  }

  /**
   * Bascule le statut favori
   */
  async toggleFavorite(id: string): Promise<boolean> {
    try {
      const file = await this.getFile(id);
      if (!file) return false;

      return this.updateFile(id, { isFavorite: !file.isFavorite });
    } catch (error) {
      log.error('Toggle favorite error', error);
      return false;
    }
  }

  /**
   * Ajoute des tags à un fichier
   */
  async addTags(id: string, newTags: string[]): Promise<boolean> {
    try {
      const file = await this.getFile(id);
      if (!file) return false;

      const tags = [...new Set([...file.tags, ...newTags])];
      return this.updateFile(id, { tags });
    } catch (error) {
      log.error('Add tags error', error);
      return false;
    }
  }

  /**
   * Retire un tag d'un fichier
   */
  async removeTag(id: string, tag: string): Promise<boolean> {
    try {
      const file = await this.getFile(id);
      if (!file) return false;

      const tags = file.tags.filter((t) => t !== tag);
      return this.updateFile(id, { tags });
    } catch (error) {
      log.error('Remove tag error', error);
      return false;
    }
  }

  // ============================================================================
  // Gestion des dossiers
  // ============================================================================

  /**
   * Crée un dossier
   */
  async createFolder(
    name: string,
    options: { projectId?: string; parentId?: string; color?: string; icon?: string } = {}
  ): Promise<MediaFolder | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const slug = this.slugify(name);

      const { data, error } = await supabase
        .from('media_folders')
        .insert({
          user_id: user.id,
          project_id: options.projectId || null,
          parent_id: options.parentId || null,
          name,
          slug,
          color: options.color,
          icon: options.icon,
        })
        .select()
        .single();

      if (error) {
        log.error('Create folder failed', error);
        return null;
      }

      return this.mapDbToFolder(data);
    } catch (error) {
      log.error('Create folder error', error);
      return null;
    }
  }

  /**
   * Récupère tous les dossiers
   */
  async getFolders(projectId?: string): Promise<MediaFolder[]> {
    try {
      let query = supabase
        .from('media_folders')
        .select('*')
        .order('name');

      if (projectId) {
        query = query.eq('project_id', projectId);
      }

      const { data, error } = await query;

      if (error) {
        log.error('Get folders failed', error);
        return [];
      }

      return data.map(this.mapDbToFolder);
    } catch (error) {
      log.error('Get folders error', error);
      return [];
    }
  }

  /**
   * Supprime un dossier
   */
  async deleteFolder(id: string, moveFilesToParent: boolean = true): Promise<boolean> {
    try {
      if (moveFilesToParent) {
        // Récupérer le dossier pour obtenir le parent
        const { data: folder } = await supabase
          .from('media_folders')
          .select('parent_id')
          .eq('id', id)
          .single();

        // Déplacer les fichiers vers le parent
        await supabase
          .from('media_files')
          .update({ folder_id: folder?.parent_id || null })
          .eq('folder_id', id);

        // Déplacer les sous-dossiers vers le parent
        await supabase
          .from('media_folders')
          .update({ parent_id: folder?.parent_id || null })
          .eq('parent_id', id);
      }

      const { error } = await supabase
        .from('media_folders')
        .delete()
        .eq('id', id);

      if (error) {
        log.error('Delete folder failed', error);
        return false;
      }

      return true;
    } catch (error) {
      log.error('Delete folder error', error);
      return false;
    }
  }

  // ============================================================================
  // Statistiques
  // ============================================================================

  /**
   * Récupère les statistiques médias
   */
  async getStats(projectId?: string): Promise<MediaStats | null> {
    try {
      const { data, error } = await supabase.rpc('get_media_stats', {
        p_user_id: (await supabase.auth.getUser()).data.user?.id,
        p_project_id: projectId || null,
      });

      if (error) {
        log.error('Get stats failed', error);
        return null;
      }

      const stats = data[0];
      return {
        totalFiles: stats.total_files || 0,
        totalImages: stats.total_images || 0,
        totalVideos: stats.total_videos || 0,
        totalSize: stats.total_size || 0,
        totalFolders: stats.total_folders || 0,
        favoritesCount: stats.favorites_count || 0,
      };
    } catch (error) {
      log.error('Get stats error', error);
      return null;
    }
  }

  // ============================================================================
  // Helpers privés
  // ============================================================================

  private getFileType(mimeType: string): 'image' | 'video' | 'audio' | 'document' | null {
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';
    if (
      mimeType.includes('pdf') ||
      mimeType.includes('document') ||
      mimeType.includes('text/')
    ) {
      return 'document';
    }
    return null;
  }

  private async getImageDimensions(file: File): Promise<{ width: number; height: number }> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        resolve({ width: img.naturalWidth, height: img.naturalHeight });
        URL.revokeObjectURL(img.src);
      };
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  private calculateAspectRatio(width: number, height: number): string {
    const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
    const divisor = gcd(width, height);
    return `${width / divisor}:${height / divisor}`;
  }

  private async uploadThumbnail(userId: string, originalName: string, blob: Blob): Promise<string> {
    const thumbPath = `${userId}/thumbnails/${originalName}`;

    await supabase.storage.from(this.bucketName).upload(thumbPath, blob, {
      cacheControl: '3600',
      upsert: true,
    });

    const { data } = supabase.storage.from(this.bucketName).getPublicUrl(thumbPath);
    return data.publicUrl;
  }

  private extractPathFromUrl(url: string): string | null {
    try {
      const urlObj = new URL(url);
      const pathParts = urlObj.pathname.split('/storage/v1/object/public/');
      return pathParts[1] || null;
    } catch {
      return null;
    }
  }

  private slugify(text: string): string {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  private mapDbToMediaFile(data: Record<string, unknown>): MediaFile {
    return {
      id: data.id as string,
      userId: data.user_id as string,
      projectId: data.project_id as string | null,
      name: data.name as string,
      originalName: data.original_name as string,
      type: data.type as MediaFile['type'],
      mimeType: data.mime_type as string,
      size: data.size as number,
      storagePath: data.storage_path as string,
      storageBucket: data.storage_bucket as string,
      url: data.url as string,
      thumbnailUrl: data.thumbnail_url as string | undefined,
      width: data.width as number | undefined,
      height: data.height as number | undefined,
      duration: data.duration as number | undefined,
      aspectRatio: data.aspect_ratio as string | undefined,
      folderId: data.folder_id as string | null,
      tags: (data.tags as string[]) || [],
      description: data.description as string | undefined,
      altText: data.alt_text as string | undefined,
      status: data.status as MediaFile['status'],
      isFavorite: data.is_favorite as boolean,
      optimizedVersions: (data.optimized_versions as Record<string, string>) || {},
      createdAt: data.created_at as string,
      updatedAt: data.updated_at as string,
    };
  }

  private mapDbToFolder(data: Record<string, unknown>): MediaFolder {
    return {
      id: data.id as string,
      userId: data.user_id as string,
      projectId: data.project_id as string | null,
      parentId: data.parent_id as string | null,
      name: data.name as string,
      slug: data.slug as string,
      color: data.color as string | undefined,
      icon: data.icon as string | undefined,
      filesCount: data.files_count as number,
      subfoldersCount: data.subfolders_count as number,
      totalSize: data.total_size as number,
      position: data.position as number,
      createdAt: data.created_at as string,
      updatedAt: data.updated_at as string,
    };
  }

  /**
   * Formate une taille en bytes lisible
   */
  formatSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  }
}

export const MediaLibraryService = new MediaLibraryServiceClass();
export default MediaLibraryService;

/**
 * Media Service
 * Gère les uploads, stockage et récupération des médias (images/vidéos)
 *
 * @description Service pour gérer les médias avec support optionnel de project_id
 * @responsibility Upload, stockage, récupération et gestion des fichiers médias
 */

import { supabase } from '../lib/supabase';
import { createModuleLogger } from '../utils/logger';

const log = createModuleLogger('MediaService');

export interface MediaFile {
  id: string;
  name: string;
  type: 'image' | 'video';
  url: string;
  size: number;
  created_at: string;
  updated_at: string;
  thumbnail_url?: string;
  width?: number;
  height?: number;
  duration?: number; // For videos
  project_id?: string | null; // ID du projet associé (optionnel)
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export class MediaService {
  private bucketName = 'media-files';

  /**
   * Upload un fichier média (image ou vidéo)
   *
   * @param file - Fichier à uploader
   * @param onProgress - Callback de progression optionnel
   * @param projectId - ID du projet associé (optionnel)
   */
  async uploadFile(
    file: File,
    onProgress?: (progress: UploadProgress) => void,
    projectId?: string | null
  ): Promise<MediaFile | null> {
    try {
      log.info('Uploading file', { fileName: file.name, fileSize: file.size, projectId });

      // Vérifier le type de fichier
      const fileType = file.type.startsWith('image/') ? 'image' :
                       file.type.startsWith('video/') ? 'video' : null;

      if (!fileType) {
        throw new Error('Type de fichier non supporté. Seules les images et vidéos sont acceptées.');
      }

      // Générer un nom de fichier unique
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `${fileType}s/${fileName}`;

      // Simuler la progression si le callback est fourni
      if (onProgress) {
        onProgress({ loaded: 0, total: file.size, percentage: 0 });
      }

      log.info('Starting Supabase Storage upload', { filePath, bucket: this.bucketName });

      // Get the Supabase URL and session for direct upload with progress
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData?.session?.access_token;

      if (!accessToken) {
        throw new Error('Utilisateur non authentifié');
      }

      // Upload with XMLHttpRequest for real progress tracking
      const uploadUrl = `${supabaseUrl}/storage/v1/object/${this.bucketName}/${filePath}`;

      const uploadResult = await new Promise<{ success: boolean; error?: string }>((resolve) => {
        const xhr = new XMLHttpRequest();

        // Track when upload starts
        xhr.upload.onloadstart = () => {
          log.info('XHR upload started');
          if (onProgress) {
            onProgress({ loaded: 0, total: file.size, percentage: 0 });
          }
        };

        // Track upload progress
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const percentage = Math.round((event.loaded / event.total) * 100);
            log.info('Upload progress', { loaded: event.loaded, total: event.total, percentage });
            if (onProgress) {
              onProgress({ loaded: event.loaded, total: event.total, percentage });
            }
          }
        };

        // Track when upload completes (before server response)
        xhr.upload.onload = () => {
          log.info('XHR upload data sent, waiting for server response...');
          if (onProgress) {
            onProgress({ loaded: file.size, total: file.size, percentage: 100 });
          }
        };

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve({ success: true });
          } else {
            const errorMsg = xhr.responseText || `HTTP ${xhr.status}`;
            log.error('Upload failed', { status: xhr.status, response: errorMsg });
            resolve({ success: false, error: errorMsg });
          }
        };

        xhr.onerror = () => {
          log.error('Upload network error');
          resolve({ success: false, error: 'Erreur réseau lors de l\'upload' });
        };

        xhr.ontimeout = () => {
          log.error('Upload timeout');
          resolve({ success: false, error: 'Upload timeout après 5 minutes' });
        };

        // 5 minutes timeout for large video files
        xhr.timeout = 300000;

        xhr.open('POST', uploadUrl, true);
        xhr.setRequestHeader('Authorization', `Bearer ${accessToken}`);
        xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
        xhr.setRequestHeader('x-upsert', 'true');

        log.info('Starting XHR upload', {
          url: uploadUrl,
          fileType: file.type,
          fileSize: file.size
        });

        xhr.send(file);
      });

      if (!uploadResult.success) {
        if (uploadResult.error?.includes('not found') || uploadResult.error?.includes('Bucket')) {
          log.warn('Bucket not found or error, using local storage fallback', { error: uploadResult.error });
          return this.saveToLocalStorage(file, fileType, projectId);
        }
        throw new Error(uploadResult.error || 'Upload failed');
      }

      log.info('Supabase Storage upload completed successfully');

      if (onProgress) {
        onProgress({ loaded: file.size, total: file.size, percentage: 100 });
      }

      // Récupérer l'URL publique
      const { data: urlData } = supabase.storage
        .from(this.bucketName)
        .getPublicUrl(filePath);

      // Créer l'entrée dans la base de données
      const mediaRecord: Record<string, unknown> = {
        name: file.name,
        original_name: file.name,
        type: fileType,
        mime_type: file.type,
        url: urlData.publicUrl,
        size: file.size,
        storage_path: filePath,
        storage_bucket: this.bucketName,
        status: 'active',
      };

      // Ajouter project_id si fourni
      if (projectId) {
        mediaRecord.project_id = projectId;
      }

      // Try to save to database, but don't fail if it doesn't work
      // The important thing is we have the public URL for publishing
      let dbId = `storage_${Date.now()}_${Math.random().toString(36).substring(7)}`;

      try {
        const { data: dbData, error: dbError } = await supabase
          .from('media_files')
          .insert(mediaRecord)
          .select()
          .single();

        if (!dbError && dbData) {
          dbId = dbData.id;
          log.info('File uploaded and saved to database', { fileId: dbId });
        } else {
          log.warn('Could not save to database, but file is uploaded to storage', { error: dbError?.message });
        }
      } catch (dbErr) {
        log.warn('Database insert failed, but file is uploaded to storage', { error: dbErr });
      }

      // Return the media file with the public URL - this is what matters for publishing
      return {
        id: dbId,
        name: file.name,
        type: fileType,
        url: urlData.publicUrl,
        size: file.size,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        project_id: projectId || null,
      };
    } catch (err) {
      log.error('Error uploading file', err);
      // Throw the error instead of falling back to base64 (which doesn't work for publishing)
      throw new Error(`Upload failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  }

  /**
   * Sauvegarde dans localStorage (fallback)
   *
   * @param file - Fichier à sauvegarder
   * @param fileType - Type de fichier (image ou video)
   * @param projectId - ID du projet associé (optionnel)
   */
  private async saveToLocalStorage(
    file: File,
    fileType: 'image' | 'video',
    projectId?: string | null
  ): Promise<MediaFile> {
    const reader = new FileReader();

    return new Promise((resolve) => {
      reader.onloadend = () => {
        const mediaFile: MediaFile = {
          id: `local_${Date.now()}_${Math.random().toString(36).substring(7)}`,
          name: file.name,
          type: fileType,
          url: reader.result as string,
          size: file.size,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          project_id: projectId || null,
        };

        // Sauvegarder dans localStorage
        const existing = JSON.parse(localStorage.getItem('media_files') || '[]');
        existing.push(mediaFile);
        localStorage.setItem('media_files', JSON.stringify(existing));

        log.info('Saved to localStorage', { fileId: mediaFile.id, projectId });
        resolve(mediaFile);
      };

      reader.readAsDataURL(file);
    });
  }

  /**
   * Récupère tous les fichiers médias
   *
   * @param projectId - Filtrer par projet (optionnel). Si null, retourne tous les médias.
   *                    Si 'global', retourne uniquement les médias sans projet.
   */
  async getAllMedia(projectId?: string | null): Promise<MediaFile[]> {
    try {
      log.info('Fetching media files', { projectId });

      let query = supabase
        .from('media_files')
        .select('*')
        .order('created_at', { ascending: false });

      // Filtrer par projet si spécifié
      if (projectId === 'global') {
        query = query.is('project_id', null);
      } else if (projectId) {
        query = query.eq('project_id', projectId);
      }

      const { data, error } = await query;

      if (error) {
        // Table non créée ou erreur de connexion - utiliser le fallback silencieusement
        if (error.message?.includes('schema cache') || error.message?.includes('does not exist')) {
          log.info('Using localStorage for media (table not created yet)');
        } else {
          log.warn('Could not fetch from database, using localStorage', { error: error.message });
        }
        return this.getFromLocalStorage(projectId);
      }

      return data.map(item => ({
        id: item.id,
        name: item.name,
        type: item.type,
        url: item.url,
        size: item.size,
        created_at: item.created_at,
        updated_at: item.updated_at,
        thumbnail_url: item.thumbnail_url,
        width: item.width,
        height: item.height,
        duration: item.duration,
        project_id: item.project_id,
      }));
    } catch (err) {
      log.error('Error fetching media', err);
      return this.getFromLocalStorage(projectId);
    }
  }

  /**
   * Récupère depuis localStorage
   *
   * @param projectId - Filtrer par projet (optionnel)
   */
  private getFromLocalStorage(projectId?: string | null): MediaFile[] {
    const stored = localStorage.getItem('media_files');
    const files: MediaFile[] = stored ? JSON.parse(stored) : [];

    // Filtrer par projet si spécifié
    if (projectId === 'global') {
      return files.filter(f => !f.project_id);
    } else if (projectId) {
      return files.filter(f => f.project_id === projectId);
    }

    return files;
  }

  /**
   * Supprime un fichier média
   */
  async deleteFile(id: string): Promise<boolean> {
    try {
      log.info('Deleting file', { fileId: id });

      // Si c'est un fichier local
      if (id.startsWith('local_')) {
        const existing = this.getFromLocalStorage();
        const filtered = existing.filter(f => f.id !== id);
        localStorage.setItem('media_files', JSON.stringify(filtered));
        return true;
      }

      // Récupérer le fichier pour obtenir le storage_path
      const { data: fileData, error: fetchError } = await supabase
        .from('media_files')
        .select('storage_path')
        .eq('id', id)
        .single();

      if (fetchError) {
        log.error('Error fetching file for deletion', fetchError);
        return false;
      }

      // Supprimer du storage
      if (fileData.storage_path) {
        const { error: storageError } = await supabase.storage
          .from(this.bucketName)
          .remove([fileData.storage_path]);

        if (storageError) {
          log.warn('Could not delete from storage', { error: storageError.message });
        }
      }

      // Supprimer de la base de données
      const { error: dbError } = await supabase
        .from('media_files')
        .delete()
        .eq('id', id);

      if (dbError) {
        log.error('Error deleting from database', dbError);
        return false;
      }

      log.info('File deleted successfully', { fileId: id });
      return true;
    } catch (err) {
      log.error('Error deleting file', err);
      return false;
    }
  }

  /**
   * Renomme un fichier
   */
  async renameFile(id: string, newName: string): Promise<boolean> {
    try {
      log.info('Renaming file', { fileId: id, newName });

      // Si c'est un fichier local
      if (id.startsWith('local_')) {
        const existing = this.getFromLocalStorage();
        const updated = existing.map(f =>
          f.id === id ? { ...f, name: newName, updated_at: new Date().toISOString() } : f
        );
        localStorage.setItem('media_files', JSON.stringify(updated));
        return true;
      }

      const { error } = await supabase
        .from('media_files')
        .update({
          name: newName,
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) {
        log.error('Error renaming file', error);
        return false;
      }

      log.info('File renamed successfully', { fileId: id });
      return true;
    } catch (err) {
      log.error('Error renaming file', err);
      return false;
    }
  }

  /**
   * Recherche des fichiers
   *
   * @param query - Terme de recherche
   * @param projectId - Filtrer par projet (optionnel)
   */
  async searchMedia(query: string, projectId?: string | null): Promise<MediaFile[]> {
    const allMedia = await this.getAllMedia(projectId);

    if (!query.trim()) {
      return allMedia;
    }

    const lowerQuery = query.toLowerCase();
    return allMedia.filter(media =>
      media.name.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * Filtre par type
   *
   * @param type - Type de média (all, image, video)
   * @param projectId - Filtrer par projet (optionnel)
   */
  async filterByType(type: 'all' | 'image' | 'video', projectId?: string | null): Promise<MediaFile[]> {
    const allMedia = await this.getAllMedia(projectId);

    if (type === 'all') {
      return allMedia;
    }

    return allMedia.filter(media => media.type === type);
  }

  /**
   * Calcule la taille totale utilisée
   *
   * @param projectId - Filtrer par projet (optionnel)
   */
  async getTotalSize(projectId?: string | null): Promise<number> {
    const allMedia = await this.getAllMedia(projectId);
    return allMedia.reduce((total, media) => total + media.size, 0);
  }

  /**
   * Formate la taille en string lisible
   */
  formatSize(bytes: number): string {
    if (bytes === 0) return '0 B';

    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  }
}

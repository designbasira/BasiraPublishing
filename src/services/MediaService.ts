/**
 * Media Service
 * Gère les uploads, stockage et récupération des médias (images/vidéos)
 */

import { supabase } from '../lib/supabase';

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
   */
  async uploadFile(
    file: File,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<MediaFile | null> {
    try {
      console.log('[MediaService] Uploading file:', file.name);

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

      // Upload vers Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(this.bucketName)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) {
        // Si le bucket n'existe pas, on le crée
        if (uploadError.message.includes('not found')) {
          console.log('[MediaService] Bucket not found, using local storage fallback');
          return this.saveToLocalStorage(file, fileType);
        }
        throw uploadError;
      }

      if (onProgress) {
        onProgress({ loaded: file.size, total: file.size, percentage: 100 });
      }

      // Récupérer l'URL publique
      const { data: urlData } = supabase.storage
        .from(this.bucketName)
        .getPublicUrl(filePath);

      // Créer l'entrée dans la base de données
      const mediaRecord = {
        name: file.name,
        type: fileType,
        url: urlData.publicUrl,
        size: file.size,
        storage_path: filePath,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { data: dbData, error: dbError } = await supabase
        .from('media_files')
        .insert(mediaRecord)
        .select()
        .single();

      if (dbError) {
        console.warn('[MediaService] Could not save to database, using local storage:', dbError);
        return this.saveToLocalStorage(file, fileType);
      }

      console.log('[MediaService] File uploaded successfully:', dbData);

      return {
        id: dbData.id,
        name: dbData.name,
        type: dbData.type,
        url: dbData.url,
        size: dbData.size,
        created_at: dbData.created_at,
        updated_at: dbData.updated_at,
      };
    } catch (err) {
      console.error('[MediaService] Error uploading file:', err);
      // Fallback vers le stockage local
      return this.saveToLocalStorage(file, file.type.startsWith('image/') ? 'image' : 'video');
    }
  }

  /**
   * Sauvegarde dans localStorage (fallback)
   */
  private async saveToLocalStorage(file: File, fileType: 'image' | 'video'): Promise<MediaFile> {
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
        };

        // Sauvegarder dans localStorage
        const existing = JSON.parse(localStorage.getItem('media_files') || '[]');
        existing.push(mediaFile);
        localStorage.setItem('media_files', JSON.stringify(existing));

        console.log('[MediaService] Saved to localStorage:', mediaFile.id);
        resolve(mediaFile);
      };

      reader.readAsDataURL(file);
    });
  }

  /**
   * Récupère tous les fichiers médias
   */
  async getAllMedia(): Promise<MediaFile[]> {
    try {
      console.log('[MediaService] Fetching all media files');

      const { data, error } = await supabase
        .from('media_files')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('[MediaService] Could not fetch from database, using localStorage:', error);
        return this.getFromLocalStorage();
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
      }));
    } catch (err) {
      console.error('[MediaService] Error fetching media:', err);
      return this.getFromLocalStorage();
    }
  }

  /**
   * Récupère depuis localStorage
   */
  private getFromLocalStorage(): MediaFile[] {
    const stored = localStorage.getItem('media_files');
    return stored ? JSON.parse(stored) : [];
  }

  /**
   * Supprime un fichier média
   */
  async deleteFile(id: string): Promise<boolean> {
    try {
      console.log('[MediaService] Deleting file:', id);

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
        console.error('[MediaService] Error fetching file:', fetchError);
        return false;
      }

      // Supprimer du storage
      if (fileData.storage_path) {
        const { error: storageError } = await supabase.storage
          .from(this.bucketName)
          .remove([fileData.storage_path]);

        if (storageError) {
          console.warn('[MediaService] Could not delete from storage:', storageError);
        }
      }

      // Supprimer de la base de données
      const { error: dbError } = await supabase
        .from('media_files')
        .delete()
        .eq('id', id);

      if (dbError) {
        console.error('[MediaService] Error deleting from database:', dbError);
        return false;
      }

      console.log('[MediaService] File deleted successfully');
      return true;
    } catch (err) {
      console.error('[MediaService] Error deleting file:', err);
      return false;
    }
  }

  /**
   * Renomme un fichier
   */
  async renameFile(id: string, newName: string): Promise<boolean> {
    try {
      console.log('[MediaService] Renaming file:', id, 'to', newName);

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
        console.error('[MediaService] Error renaming file:', error);
        return false;
      }

      console.log('[MediaService] File renamed successfully');
      return true;
    } catch (err) {
      console.error('[MediaService] Error renaming file:', err);
      return false;
    }
  }

  /**
   * Recherche des fichiers
   */
  async searchMedia(query: string): Promise<MediaFile[]> {
    const allMedia = await this.getAllMedia();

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
   */
  async filterByType(type: 'all' | 'image' | 'video'): Promise<MediaFile[]> {
    const allMedia = await this.getAllMedia();

    if (type === 'all') {
      return allMedia;
    }

    return allMedia.filter(media => media.type === type);
  }

  /**
   * Calcule la taille totale utilisée
   */
  async getTotalSize(): Promise<number> {
    const allMedia = await this.getAllMedia();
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

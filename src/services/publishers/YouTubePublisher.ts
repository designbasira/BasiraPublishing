/**
 * Service de publication YouTube
 * Permet d'uploader des vidéos sur YouTube via YouTube Data API v3
 */

import { logger } from '../../utils/logger';

export interface YouTubeVideoContent {
  title: string;
  description: string;
  tags?: string[];
  categoryId?: string; // ID de catégorie YouTube (ex: "22" pour People & Blogs)
  privacyStatus?: 'public' | 'private' | 'unlisted';
  madeForKids?: boolean;
  selfDeclaredMadeForKids?: boolean;
  defaultLanguage?: string;
  defaultAudioLanguage?: string;
  publishAt?: Date; // Pour la programmation
  thumbnail?: string; // URL de la miniature personnalisée
  playlistId?: string; // Ajouter à une playlist après upload
}

export interface PublishResult {
  success: boolean;
  videoId?: string;
  videoUrl?: string;
  error?: string;
  uploadProgress?: number;
}

export interface YouTubeChannel {
  id: string;
  title: string;
  description?: string;
  customUrl?: string;
  thumbnailUrl?: string;
  subscriberCount?: number;
  videoCount?: number;
  viewCount?: number;
}

export interface YouTubePlaylist {
  id: string;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  itemCount: number;
  privacyStatus: string;
}

// Catégories YouTube courantes
export const YOUTUBE_CATEGORIES = {
  FILM_ANIMATION: '1',
  AUTOS_VEHICLES: '2',
  MUSIC: '10',
  PETS_ANIMALS: '15',
  SPORTS: '17',
  SHORT_MOVIES: '18',
  TRAVEL_EVENTS: '19',
  GAMING: '20',
  VIDEOBLOGGING: '21',
  PEOPLE_BLOGS: '22',
  COMEDY: '23',
  ENTERTAINMENT: '24',
  NEWS_POLITICS: '25',
  HOWTO_STYLE: '26',
  EDUCATION: '27',
  SCIENCE_TECHNOLOGY: '28',
  NONPROFITS_ACTIVISM: '29',
  MOVIES: '30',
  ANIME_ANIMATION: '31',
  ACTION_ADVENTURE: '32',
  CLASSICS: '33',
  DOCUMENTARY: '35',
  DRAMA: '36',
  FAMILY: '37',
  FOREIGN: '38',
  HORROR: '39',
  SCIFI_FANTASY: '40',
  THRILLER: '41',
  SHORTS: '42',
  SHOWS: '43',
  TRAILERS: '44',
};

/**
 * Service de publication YouTube
 */
export class YouTubePublisher {
  private readonly baseUrl = 'https://www.googleapis.com/youtube/v3';
  private readonly uploadUrl = 'https://www.googleapis.com/upload/youtube/v3/videos';

  /**
   * Récupère les informations de la chaîne YouTube de l'utilisateur
   */
  async getChannelInfo(accessToken: string): Promise<YouTubeChannel> {
    try {
      logger.info('Fetching YouTube channel info');

      const response = await fetch(
        `${this.baseUrl}/channels?part=snippet,statistics,brandingSettings&mine=true`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de récupérer la chaîne');
      }

      const data = await response.json();
      const channel = data.items?.[0];

      if (!channel) {
        throw new Error('Aucune chaîne YouTube trouvée');
      }

      return {
        id: channel.id,
        title: channel.snippet?.title,
        description: channel.snippet?.description,
        customUrl: channel.snippet?.customUrl,
        thumbnailUrl: channel.snippet?.thumbnails?.default?.url,
        subscriberCount: parseInt(channel.statistics?.subscriberCount || '0'),
        videoCount: parseInt(channel.statistics?.videoCount || '0'),
        viewCount: parseInt(channel.statistics?.viewCount || '0'),
      };
    } catch (error) {
      logger.error('Error fetching YouTube channel info', error);
      throw error;
    }
  }

  /**
   * Upload une vidéo sur YouTube via URL
   * Note: YouTube ne supporte pas directement l'upload via URL,
   * il faut d'abord télécharger la vidéo puis l'uploader
   */
  async uploadVideoFromUrl(
    accessToken: string,
    videoUrl: string,
    content: YouTubeVideoContent,
    onProgress?: (progress: number) => void
  ): Promise<PublishResult> {
    try {
      logger.info('Uploading video to YouTube from URL', { title: content.title });

      // Télécharger la vidéo depuis l'URL
      const videoResponse = await fetch(videoUrl);
      if (!videoResponse.ok) {
        throw new Error('Impossible de télécharger la vidéo depuis l\'URL');
      }

      const videoBlob = await videoResponse.blob();

      // Uploader la vidéo
      return await this.uploadVideo(accessToken, videoBlob, content, onProgress);
    } catch (error) {
      logger.error('Error uploading video from URL to YouTube', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue',
      };
    }
  }

  /**
   * Upload une vidéo sur YouTube (resumable upload)
   */
  async uploadVideo(
    accessToken: string,
    videoFile: Blob,
    content: YouTubeVideoContent,
    onProgress?: (progress: number) => void
  ): Promise<PublishResult> {
    try {
      logger.info('Uploading video to YouTube', {
        title: content.title,
        fileSize: videoFile.size,
      });

      // Validation
      if (!content.title) {
        return { success: false, error: 'Le titre est requis' };
      }

      if (content.title.length > 100) {
        return { success: false, error: 'Le titre ne peut pas dépasser 100 caractères' };
      }

      if (content.description && content.description.length > 5000) {
        return { success: false, error: 'La description ne peut pas dépasser 5000 caractères' };
      }

      // Métadonnées de la vidéo
      const metadata = {
        snippet: {
          title: content.title,
          description: content.description || '',
          tags: content.tags || [],
          categoryId: content.categoryId || YOUTUBE_CATEGORIES.PEOPLE_BLOGS,
          defaultLanguage: content.defaultLanguage,
          defaultAudioLanguage: content.defaultAudioLanguage,
        },
        status: {
          privacyStatus: content.privacyStatus || 'private',
          selfDeclaredMadeForKids: content.selfDeclaredMadeForKids || false,
          publishAt: content.publishAt?.toISOString(),
        },
      };

      // Étape 1: Initier l'upload resumable
      const initResponse = await fetch(
        `${this.uploadUrl}?uploadType=resumable&part=snippet,status`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'X-Upload-Content-Length': videoFile.size.toString(),
            'X-Upload-Content-Type': 'video/*',
          },
          body: JSON.stringify(metadata),
        }
      );

      if (!initResponse.ok) {
        const error = await initResponse.json();
        throw new Error(error.error?.message || 'Échec de l\'initialisation de l\'upload');
      }

      const uploadUri = initResponse.headers.get('Location');
      if (!uploadUri) {
        throw new Error('URL d\'upload non reçue');
      }

      // Étape 2: Upload du fichier (en chunks pour les gros fichiers)
      const chunkSize = 10 * 1024 * 1024; // 10MB
      let uploadedBytes = 0;

      while (uploadedBytes < videoFile.size) {
        const end = Math.min(uploadedBytes + chunkSize, videoFile.size);
        const chunk = videoFile.slice(uploadedBytes, end);

        const uploadResponse = await fetch(uploadUri, {
          method: 'PUT',
          headers: {
            'Content-Length': chunk.size.toString(),
            'Content-Range': `bytes ${uploadedBytes}-${end - 1}/${videoFile.size}`,
          },
          body: chunk,
        });

        if (uploadResponse.status === 200 || uploadResponse.status === 201) {
          // Upload terminé
          const videoData = await uploadResponse.json();

          logger.info('Video uploaded to YouTube successfully', {
            videoId: videoData.id,
          });

          // Ajouter la miniature personnalisée si fournie
          if (content.thumbnail) {
            await this.setThumbnail(accessToken, videoData.id, content.thumbnail);
          }

          // Ajouter à la playlist si spécifiée
          if (content.playlistId) {
            await this.addToPlaylist(accessToken, content.playlistId, videoData.id);
          }

          return {
            success: true,
            videoId: videoData.id,
            videoUrl: `https://www.youtube.com/watch?v=${videoData.id}`,
            uploadProgress: 100,
          };
        } else if (uploadResponse.status === 308) {
          // Upload en cours, continuer
          const range = uploadResponse.headers.get('Range');
          if (range) {
            uploadedBytes = parseInt(range.split('-')[1]) + 1;
          } else {
            uploadedBytes = end;
          }

          const progress = Math.round((uploadedBytes / videoFile.size) * 100);
          onProgress?.(progress);

          logger.info('Upload progress', { progress, uploadedBytes, totalSize: videoFile.size });
        } else {
          const error = await uploadResponse.json();
          throw new Error(error.error?.message || `Erreur d'upload: ${uploadResponse.status}`);
        }
      }

      throw new Error('Upload incomplet');
    } catch (error) {
      logger.error('Error uploading video to YouTube', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue',
      };
    }
  }

  /**
   * Définit une miniature personnalisée pour une vidéo
   */
  async setThumbnail(
    accessToken: string,
    videoId: string,
    thumbnailUrl: string
  ): Promise<boolean> {
    try {
      logger.info('Setting video thumbnail', { videoId });

      // Télécharger l'image de miniature
      const imageResponse = await fetch(thumbnailUrl);
      if (!imageResponse.ok) {
        throw new Error('Impossible de télécharger la miniature');
      }

      const imageBlob = await imageResponse.blob();

      // Upload de la miniature
      const response = await fetch(
        `${this.baseUrl}/thumbnails/set?videoId=${videoId}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': imageBlob.type,
          },
          body: imageBlob,
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Échec de l\'upload de la miniature');
      }

      logger.info('Thumbnail set successfully', { videoId });
      return true;
    } catch (error) {
      logger.error('Error setting thumbnail', error);
      return false;
    }
  }

  /**
   * Ajoute une vidéo à une playlist
   */
  async addToPlaylist(
    accessToken: string,
    playlistId: string,
    videoId: string
  ): Promise<boolean> {
    try {
      logger.info('Adding video to playlist', { videoId, playlistId });

      const response = await fetch(`${this.baseUrl}/playlistItems?part=snippet`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          snippet: {
            playlistId,
            resourceId: {
              kind: 'youtube#video',
              videoId,
            },
          },
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Échec de l\'ajout à la playlist');
      }

      logger.info('Video added to playlist successfully', { videoId, playlistId });
      return true;
    } catch (error) {
      logger.error('Error adding video to playlist', error);
      return false;
    }
  }

  /**
   * Récupère les playlists de l'utilisateur
   */
  async getPlaylists(accessToken: string): Promise<YouTubePlaylist[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/playlists?part=snippet,contentDetails,status&mine=true&maxResults=50`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de récupérer les playlists');
      }

      const data = await response.json();

      return (data.items || []).map((item: any) => ({
        id: item.id,
        title: item.snippet?.title,
        description: item.snippet?.description,
        thumbnailUrl: item.snippet?.thumbnails?.default?.url,
        itemCount: item.contentDetails?.itemCount || 0,
        privacyStatus: item.status?.privacyStatus,
      }));
    } catch (error) {
      logger.error('Error fetching YouTube playlists', error);
      throw error;
    }
  }

  /**
   * Crée une nouvelle playlist
   */
  async createPlaylist(
    accessToken: string,
    title: string,
    description?: string,
    privacyStatus: 'public' | 'private' | 'unlisted' = 'private'
  ): Promise<YouTubePlaylist> {
    try {
      logger.info('Creating YouTube playlist', { title });

      const response = await fetch(`${this.baseUrl}/playlists?part=snippet,status`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          snippet: {
            title,
            description: description || '',
          },
          status: {
            privacyStatus,
          },
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Échec de la création de la playlist');
      }

      const data = await response.json();

      return {
        id: data.id,
        title: data.snippet?.title,
        description: data.snippet?.description,
        thumbnailUrl: data.snippet?.thumbnails?.default?.url,
        itemCount: 0,
        privacyStatus: data.status?.privacyStatus,
      };
    } catch (error) {
      logger.error('Error creating YouTube playlist', error);
      throw error;
    }
  }

  /**
   * Met à jour les métadonnées d'une vidéo
   */
  async updateVideo(
    accessToken: string,
    videoId: string,
    updates: Partial<YouTubeVideoContent>
  ): Promise<boolean> {
    try {
      logger.info('Updating YouTube video', { videoId });

      const updateData: any = { id: videoId };

      if (updates.title || updates.description || updates.tags || updates.categoryId) {
        updateData.snippet = {
          title: updates.title,
          description: updates.description,
          tags: updates.tags,
          categoryId: updates.categoryId,
        };
      }

      if (updates.privacyStatus || updates.publishAt) {
        updateData.status = {
          privacyStatus: updates.privacyStatus,
          publishAt: updates.publishAt?.toISOString(),
        };
      }

      const parts = [];
      if (updateData.snippet) parts.push('snippet');
      if (updateData.status) parts.push('status');

      const response = await fetch(`${this.baseUrl}/videos?part=${parts.join(',')}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Échec de la mise à jour');
      }

      logger.info('Video updated successfully', { videoId });
      return true;
    } catch (error) {
      logger.error('Error updating YouTube video', error);
      return false;
    }
  }

  /**
   * Supprime une vidéo
   */
  async deleteVideo(accessToken: string, videoId: string): Promise<boolean> {
    try {
      logger.info('Deleting YouTube video', { videoId });

      const response = await fetch(`${this.baseUrl}/videos?id=${videoId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok && response.status !== 204) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Échec de la suppression');
      }

      logger.info('Video deleted successfully', { videoId });
      return true;
    } catch (error) {
      logger.error('Error deleting YouTube video', error);
      return false;
    }
  }

  /**
   * Récupère les statistiques d'une vidéo
   */
  async getVideoStats(
    accessToken: string,
    videoId: string
  ): Promise<{
    viewCount: number;
    likeCount: number;
    commentCount: number;
    favoriteCount: number;
  }> {
    try {
      const response = await fetch(
        `${this.baseUrl}/videos?part=statistics&id=${videoId}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de récupérer les stats');
      }

      const data = await response.json();
      const stats = data.items?.[0]?.statistics;

      return {
        viewCount: parseInt(stats?.viewCount || '0'),
        likeCount: parseInt(stats?.likeCount || '0'),
        commentCount: parseInt(stats?.commentCount || '0'),
        favoriteCount: parseInt(stats?.favoriteCount || '0'),
      };
    } catch (error) {
      logger.error('Error fetching YouTube video stats', error);
      throw error;
    }
  }
}

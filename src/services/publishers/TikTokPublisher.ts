/**
 * Service de publication TikTok
 * Permet d'uploader des vidéos sur TikTok via Content Posting API
 */

import { logger } from '../../utils/logger';

export interface TikTokPostContent {
  title: string;
  videoUrl: string;
  privacyLevel?: 'PUBLIC_TO_EVERYONE' | 'MUTUAL_FOLLOW_FRIENDS' | 'FOLLOWER_OF_CREATOR' | 'SELF_ONLY';
  disableDuet?: boolean;
  disableStitch?: boolean;
  disableComment?: boolean;
  videoCoverTimestamp?: number; // en millisecondes
  brandContentToggle?: boolean;
  brandOrganicToggle?: boolean;
}

export interface PublishResult {
  success: boolean;
  publishId?: string;
  postUrl?: string;
  error?: string;
  status?: 'PROCESSING' | 'PUBLISHED' | 'FAILED';
}

export interface TikTokUser {
  openId: string;
  unionId?: string;
  displayName: string;
  avatarUrl: string;
  avatarUrlLarge?: string;
  followerCount?: number;
  followingCount?: number;
  likesCount?: number;
  videoCount?: number;
  isVerified?: boolean;
}

/**
 * Service de publication TikTok
 */
export class TikTokPublisher {
  private readonly baseUrl = 'https://open.tiktokapis.com/v2';

  /**
   * Récupère les informations de l'utilisateur TikTok
   */
  async getUserInfo(accessToken: string): Promise<TikTokUser> {
    try {
      logger.info('Fetching TikTok user info');

      const response = await fetch(`${this.baseUrl}/user/info/`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de récupérer les infos utilisateur');
      }

      const data = await response.json();

      if (data.error?.code !== 'ok') {
        throw new Error(data.error?.message || 'Erreur TikTok API');
      }

      const user = data.data?.user;
      return {
        openId: user.open_id,
        unionId: user.union_id,
        displayName: user.display_name,
        avatarUrl: user.avatar_url,
        avatarUrlLarge: user.avatar_url_100,
        followerCount: user.follower_count,
        followingCount: user.following_count,
        likesCount: user.likes_count,
        videoCount: user.video_count,
        isVerified: user.is_verified,
      };
    } catch (error) {
      logger.error('Error fetching TikTok user info', error);
      throw error;
    }
  }

  /**
   * Initie l'upload d'une vidéo sur TikTok
   * @param accessToken Token d'accès TikTok
   * @param content Contenu de la vidéo
   * @returns Résultat avec publish_id pour suivre le statut
   */
  async publishVideo(
    accessToken: string,
    content: TikTokPostContent
  ): Promise<PublishResult> {
    try {
      logger.info('Publishing video to TikTok', { title: content.title });

      // Validation
      if (!content.videoUrl) {
        return {
          success: false,
          error: 'URL de la vidéo requise',
        };
      }

      if (content.title.length > 150) {
        return {
          success: false,
          error: 'Le titre ne peut pas dépasser 150 caractères',
        };
      }

      // Étape 1: Initialiser l'upload via PULL_FROM_URL
      const initResponse = await fetch(`${this.baseUrl}/post/publish/video/init/`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          post_info: {
            title: content.title,
            privacy_level: content.privacyLevel || 'PUBLIC_TO_EVERYONE',
            disable_duet: content.disableDuet || false,
            disable_stitch: content.disableStitch || false,
            disable_comment: content.disableComment || false,
            video_cover_timestamp_ms: content.videoCoverTimestamp || 0,
            brand_content_toggle: content.brandContentToggle || false,
            brand_organic_toggle: content.brandOrganicToggle || false,
          },
          source_info: {
            source: 'PULL_FROM_URL',
            video_url: content.videoUrl,
          },
        }),
      });

      if (!initResponse.ok) {
        const error = await initResponse.json();
        logger.error('TikTok init upload failed', error);
        throw new Error(error.error?.message || 'Échec de l\'initialisation de l\'upload');
      }

      const initData = await initResponse.json();

      if (initData.error?.code !== 'ok') {
        throw new Error(initData.error?.message || 'Erreur lors de l\'initialisation');
      }

      const publishId = initData.data?.publish_id;

      logger.info('TikTok video upload initiated', { publishId });

      return {
        success: true,
        publishId,
        status: 'PROCESSING',
      };
    } catch (error) {
      logger.error('Error publishing to TikTok', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue',
      };
    }
  }

  /**
   * Upload direct d'une vidéo (pour les fichiers locaux)
   * Utilise le mode FILE_UPLOAD avec chunked upload
   */
  async uploadVideoFile(
    accessToken: string,
    content: TikTokPostContent,
    videoFile: Blob,
    chunkSize: number = 10 * 1024 * 1024 // 10MB par défaut
  ): Promise<PublishResult> {
    try {
      logger.info('Uploading video file to TikTok', {
        title: content.title,
        fileSize: videoFile.size,
      });

      // Étape 1: Initialiser l'upload
      const initResponse = await fetch(`${this.baseUrl}/post/publish/video/init/`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          post_info: {
            title: content.title,
            privacy_level: content.privacyLevel || 'PUBLIC_TO_EVERYONE',
            disable_duet: content.disableDuet || false,
            disable_stitch: content.disableStitch || false,
            disable_comment: content.disableComment || false,
          },
          source_info: {
            source: 'FILE_UPLOAD',
            video_size: videoFile.size,
            chunk_size: chunkSize,
            total_chunk_count: Math.ceil(videoFile.size / chunkSize),
          },
        }),
      });

      if (!initResponse.ok) {
        const error = await initResponse.json();
        throw new Error(error.error?.message || 'Échec de l\'initialisation');
      }

      const initData = await initResponse.json();
      const uploadUrl = initData.data?.upload_url;
      const publishId = initData.data?.publish_id;

      // Étape 2: Upload des chunks
      const totalChunks = Math.ceil(videoFile.size / chunkSize);

      for (let i = 0; i < totalChunks; i++) {
        const start = i * chunkSize;
        const end = Math.min(start + chunkSize, videoFile.size);
        const chunk = videoFile.slice(start, end);

        const chunkResponse = await fetch(uploadUrl, {
          method: 'PUT',
          headers: {
            'Content-Type': 'video/mp4',
            'Content-Range': `bytes ${start}-${end - 1}/${videoFile.size}`,
          },
          body: chunk,
        });

        if (!chunkResponse.ok) {
          throw new Error(`Échec de l'upload du chunk ${i + 1}/${totalChunks}`);
        }

        logger.info('Chunk uploaded', { chunk: i + 1, total: totalChunks });
      }

      logger.info('Video file upload completed', { publishId });

      return {
        success: true,
        publishId,
        status: 'PROCESSING',
      };
    } catch (error) {
      logger.error('Error uploading video file to TikTok', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue',
      };
    }
  }

  /**
   * Vérifie le statut d'une publication
   */
  async checkPublishStatus(
    accessToken: string,
    publishId: string
  ): Promise<{
    status: 'PROCESSING_UPLOAD' | 'PROCESSING_DOWNLOAD' | 'SEND_TO_USER_INBOX' | 'PUBLISH_COMPLETE' | 'FAILED';
    failReason?: string;
    publiclyAvailablePostId?: string[];
    uploadedBytes?: number;
  }> {
    try {
      const response = await fetch(`${this.baseUrl}/post/publish/status/fetch/`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          publish_id: publishId,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de vérifier le statut');
      }

      const data = await response.json();
      const status = data.data;

      return {
        status: status.status,
        failReason: status.fail_reason,
        publiclyAvailablePostId: status.publicly_available_post_id,
        uploadedBytes: status.uploaded_bytes,
      };
    } catch (error) {
      logger.error('Error checking TikTok publish status', error);
      throw error;
    }
  }

  /**
   * Attend que la vidéo soit publiée
   */
  async waitForPublish(
    accessToken: string,
    publishId: string,
    maxAttempts: number = 60,
    delayMs: number = 5000
  ): Promise<PublishResult> {
    for (let i = 0; i < maxAttempts; i++) {
      const status = await this.checkPublishStatus(accessToken, publishId);

      if (status.status === 'PUBLISH_COMPLETE') {
        const postId = status.publiclyAvailablePostId?.[0];
        return {
          success: true,
          publishId,
          postUrl: postId ? `https://www.tiktok.com/@/video/${postId}` : undefined,
          status: 'PUBLISHED',
        };
      }

      if (status.status === 'FAILED') {
        return {
          success: false,
          publishId,
          error: status.failReason || 'Publication échouée',
          status: 'FAILED',
        };
      }

      logger.info('TikTok publish in progress', {
        publishId,
        status: status.status,
        attempt: i + 1,
      });

      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }

    return {
      success: false,
      publishId,
      error: 'Timeout: la vidéo n\'a pas été publiée à temps',
      status: 'PROCESSING',
    };
  }

  /**
   * Récupère les statistiques d'une vidéo
   */
  async getVideoStats(
    accessToken: string,
    videoIds: string[]
  ): Promise<
    Array<{
      id: string;
      title: string;
      createTime: number;
      coverImageUrl: string;
      shareUrl: string;
      viewCount: number;
      likeCount: number;
      commentCount: number;
      shareCount: number;
      duration: number;
    }>
  > {
    try {
      const response = await fetch(`${this.baseUrl}/video/query/`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filters: {
            video_ids: videoIds,
          },
          fields: [
            'id',
            'title',
            'create_time',
            'cover_image_url',
            'share_url',
            'view_count',
            'like_count',
            'comment_count',
            'share_count',
            'duration',
          ],
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de récupérer les stats');
      }

      const data = await response.json();
      const videos = data.data?.videos || [];

      return videos.map((video: any) => ({
        id: video.id,
        title: video.title,
        createTime: video.create_time,
        coverImageUrl: video.cover_image_url,
        shareUrl: video.share_url,
        viewCount: video.view_count || 0,
        likeCount: video.like_count || 0,
        commentCount: video.comment_count || 0,
        shareCount: video.share_count || 0,
        duration: video.duration || 0,
      }));
    } catch (error) {
      logger.error('Error fetching TikTok video stats', error);
      throw error;
    }
  }

  /**
   * Liste les vidéos de l'utilisateur
   */
  async listUserVideos(
    accessToken: string,
    maxCount: number = 20,
    cursor?: string
  ): Promise<{
    videos: Array<{
      id: string;
      title: string;
      createTime: number;
      coverImageUrl: string;
      shareUrl: string;
    }>;
    cursor?: string;
    hasMore: boolean;
  }> {
    try {
      const response = await fetch(`${this.baseUrl}/video/list/`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          max_count: maxCount,
          cursor: cursor,
          fields: ['id', 'title', 'create_time', 'cover_image_url', 'share_url'],
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de lister les vidéos');
      }

      const data = await response.json();

      return {
        videos:
          data.data?.videos?.map((video: any) => ({
            id: video.id,
            title: video.title,
            createTime: video.create_time,
            coverImageUrl: video.cover_image_url,
            shareUrl: video.share_url,
          })) || [],
        cursor: data.data?.cursor,
        hasMore: data.data?.has_more || false,
      };
    } catch (error) {
      logger.error('Error listing TikTok videos', error);
      throw error;
    }
  }
}

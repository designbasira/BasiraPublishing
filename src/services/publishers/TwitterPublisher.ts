/**
 * Service de publication Twitter/X
 * Permet de publier des tweets via Twitter API v2
 * NOTE: Nécessite un plan Basic ($100/mois) ou Pro ($5000/mois) pour l'écriture
 */

import { logger } from '../../utils/logger';

export interface TweetContent {
  text: string;
  mediaIds?: string[]; // IDs des médias uploadés
  replyToTweetId?: string; // Pour répondre à un tweet
  quoteTweetId?: string; // Pour citer un tweet
  pollOptions?: string[]; // Options de sondage (2-4 options)
  pollDurationMinutes?: number; // Durée du sondage (5 min à 7 jours)
  forSuperFollowersOnly?: boolean;
  geo?: {
    placeId: string;
  };
}

export interface PublishResult {
  success: boolean;
  tweetId?: string;
  tweetUrl?: string;
  error?: string;
}

export interface TwitterUser {
  id: string;
  username: string;
  name: string;
  description?: string;
  profileImageUrl?: string;
  followersCount?: number;
  followingCount?: number;
  tweetCount?: number;
  verified?: boolean;
  verifiedType?: string;
}

export interface MediaUploadResult {
  mediaId: string;
  mediaKey?: string;
  expiresAfterSecs?: number;
}

/**
 * Service de publication Twitter/X
 * NOTE: Le plan Free ne permet que la lecture. L'écriture nécessite Basic ou Pro.
 */
export class TwitterPublisher {
  private readonly baseUrl = 'https://api.twitter.com/2';
  private readonly uploadUrl = 'https://upload.twitter.com/1.1';

  /**
   * Récupère les informations de l'utilisateur connecté
   */
  async getMe(accessToken: string): Promise<TwitterUser> {
    try {
      logger.info('Fetching Twitter user info');

      const response = await fetch(
        `${this.baseUrl}/users/me?user.fields=description,profile_image_url,public_metrics,verified,verified_type`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || error.title || 'Impossible de récupérer les infos');
      }

      const data = await response.json();
      const user = data.data;

      return {
        id: user.id,
        username: user.username,
        name: user.name,
        description: user.description,
        profileImageUrl: user.profile_image_url,
        followersCount: user.public_metrics?.followers_count,
        followingCount: user.public_metrics?.following_count,
        tweetCount: user.public_metrics?.tweet_count,
        verified: user.verified,
        verifiedType: user.verified_type,
      };
    } catch (error) {
      logger.error('Error fetching Twitter user info', error);
      throw error;
    }
  }

  /**
   * Publie un tweet
   * NOTE: Nécessite le plan Basic ($100/mois) ou Pro
   */
  async postTweet(accessToken: string, content: TweetContent): Promise<PublishResult> {
    try {
      logger.info('Posting tweet', { textLength: content.text.length });

      // Validation
      if (!content.text && !content.mediaIds?.length) {
        return {
          success: false,
          error: 'Le tweet doit contenir du texte ou des médias',
        };
      }

      if (content.text.length > 280) {
        return {
          success: false,
          error: 'Le tweet ne peut pas dépasser 280 caractères',
        };
      }

      // Construire le corps de la requête
      const body: Record<string, any> = {
        text: content.text,
      };

      // Médias
      if (content.mediaIds && content.mediaIds.length > 0) {
        body.media = {
          media_ids: content.mediaIds,
        };
      }

      // Réponse à un tweet
      if (content.replyToTweetId) {
        body.reply = {
          in_reply_to_tweet_id: content.replyToTweetId,
        };
      }

      // Citation d'un tweet
      if (content.quoteTweetId) {
        body.quote_tweet_id = content.quoteTweetId;
      }

      // Sondage
      if (content.pollOptions && content.pollOptions.length >= 2) {
        if (content.pollOptions.length > 4) {
          return {
            success: false,
            error: 'Un sondage ne peut avoir que 2 à 4 options',
          };
        }

        body.poll = {
          options: content.pollOptions,
          duration_minutes: content.pollDurationMinutes || 1440, // 24h par défaut
        };
      }

      // Super Followers
      if (content.forSuperFollowersOnly) {
        body.for_super_followers_only = true;
      }

      // Géolocalisation
      if (content.geo) {
        body.geo = content.geo;
      }

      const response = await fetch(`${this.baseUrl}/tweets`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const error = await response.json();

        // Vérifier si c'est une erreur de plan
        if (response.status === 403) {
          return {
            success: false,
            error: 'Publication impossible: nécessite un plan Twitter Basic ou Pro ($100+/mois)',
          };
        }

        throw new Error(error.detail || error.title || 'Échec de la publication');
      }

      const data = await response.json();
      const tweetId = data.data?.id;

      logger.info('Tweet posted successfully', { tweetId });

      return {
        success: true,
        tweetId,
        tweetUrl: `https://twitter.com/i/web/status/${tweetId}`,
      };
    } catch (error) {
      logger.error('Error posting tweet', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue',
      };
    }
  }

  /**
   * Upload un média pour l'attacher à un tweet
   * NOTE: Utilise l'API v1.1 pour l'upload de médias
   */
  async uploadMedia(
    accessToken: string,
    mediaData: Blob,
    mediaType: 'image' | 'video' | 'gif',
    additionalOwners?: string[]
  ): Promise<MediaUploadResult> {
    try {
      logger.info('Uploading media to Twitter', {
        type: mediaType,
        size: mediaData.size,
      });

      // Pour les images < 5MB, utiliser l'upload simple
      if (mediaType === 'image' && mediaData.size < 5 * 1024 * 1024) {
        return await this.simpleMediaUpload(accessToken, mediaData, additionalOwners);
      }

      // Pour les vidéos et gros fichiers, utiliser l'upload chunked
      return await this.chunkedMediaUpload(accessToken, mediaData, mediaType, additionalOwners);
    } catch (error) {
      logger.error('Error uploading media to Twitter', error);
      throw error;
    }
  }

  /**
   * Upload simple pour les petites images
   */
  private async simpleMediaUpload(
    accessToken: string,
    mediaData: Blob,
    additionalOwners?: string[]
  ): Promise<MediaUploadResult> {
    const formData = new FormData();
    formData.append('media', mediaData);

    if (additionalOwners) {
      formData.append('additional_owners', additionalOwners.join(','));
    }

    const response = await fetch(`${this.uploadUrl}/media/upload.json`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.errors?.[0]?.message || 'Échec de l\'upload');
    }

    const data = await response.json();

    return {
      mediaId: data.media_id_string,
      expiresAfterSecs: data.expires_after_secs,
    };
  }

  /**
   * Upload chunked pour les vidéos et gros fichiers
   */
  private async chunkedMediaUpload(
    accessToken: string,
    mediaData: Blob,
    mediaType: 'image' | 'video' | 'gif',
    additionalOwners?: string[]
  ): Promise<MediaUploadResult> {
    const mediaCategory =
      mediaType === 'video' ? 'tweet_video' : mediaType === 'gif' ? 'tweet_gif' : 'tweet_image';

    // Étape 1: INIT
    const initParams = new URLSearchParams({
      command: 'INIT',
      total_bytes: mediaData.size.toString(),
      media_type: mediaData.type,
      media_category: mediaCategory,
    });

    if (additionalOwners) {
      initParams.append('additional_owners', additionalOwners.join(','));
    }

    const initResponse = await fetch(`${this.uploadUrl}/media/upload.json?${initParams}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!initResponse.ok) {
      const error = await initResponse.json();
      throw new Error(error.errors?.[0]?.message || 'Échec de l\'initialisation');
    }

    const initData = await initResponse.json();
    const mediaId = initData.media_id_string;

    // Étape 2: APPEND (chunks de 5MB)
    const chunkSize = 5 * 1024 * 1024;
    let segmentIndex = 0;

    for (let offset = 0; offset < mediaData.size; offset += chunkSize) {
      const chunk = mediaData.slice(offset, Math.min(offset + chunkSize, mediaData.size));

      const formData = new FormData();
      formData.append('command', 'APPEND');
      formData.append('media_id', mediaId);
      formData.append('segment_index', segmentIndex.toString());
      formData.append('media', chunk);

      const appendResponse = await fetch(`${this.uploadUrl}/media/upload.json`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        body: formData,
      });

      if (!appendResponse.ok) {
        const error = await appendResponse.json();
        throw new Error(error.errors?.[0]?.message || `Échec de l'upload du chunk ${segmentIndex}`);
      }

      segmentIndex++;
      logger.info('Chunk uploaded', { segment: segmentIndex, total: Math.ceil(mediaData.size / chunkSize) });
    }

    // Étape 3: FINALIZE
    const finalizeParams = new URLSearchParams({
      command: 'FINALIZE',
      media_id: mediaId,
    });

    const finalizeResponse = await fetch(`${this.uploadUrl}/media/upload.json?${finalizeParams}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!finalizeResponse.ok) {
      const error = await finalizeResponse.json();
      throw new Error(error.errors?.[0]?.message || 'Échec de la finalisation');
    }

    const finalizeData = await finalizeResponse.json();

    // Étape 4: STATUS (pour les vidéos - attendre le traitement)
    if (mediaType === 'video' && finalizeData.processing_info) {
      await this.waitForMediaProcessing(accessToken, mediaId);
    }

    logger.info('Media uploaded successfully', { mediaId });

    return {
      mediaId: finalizeData.media_id_string,
      mediaKey: finalizeData.media_key,
      expiresAfterSecs: finalizeData.expires_after_secs,
    };
  }

  /**
   * Attend que le média soit traité
   */
  private async waitForMediaProcessing(
    accessToken: string,
    mediaId: string,
    maxAttempts: number = 60
  ): Promise<void> {
    for (let i = 0; i < maxAttempts; i++) {
      const statusParams = new URLSearchParams({
        command: 'STATUS',
        media_id: mediaId,
      });

      const response = await fetch(`${this.uploadUrl}/media/upload.json?${statusParams}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error('Impossible de vérifier le statut du média');
      }

      const data = await response.json();
      const processingInfo = data.processing_info;

      if (!processingInfo) {
        return; // Traitement terminé
      }

      if (processingInfo.state === 'succeeded') {
        return;
      }

      if (processingInfo.state === 'failed') {
        throw new Error(processingInfo.error?.message || 'Échec du traitement du média');
      }

      const checkAfterSecs = processingInfo.check_after_secs || 5;
      await new Promise((resolve) => setTimeout(resolve, checkAfterSecs * 1000));

      logger.info('Media processing', {
        state: processingInfo.state,
        progress: processingInfo.progress_percent,
      });
    }

    throw new Error('Timeout: traitement du média trop long');
  }

  /**
   * Supprime un tweet
   */
  async deleteTweet(accessToken: string, tweetId: string): Promise<boolean> {
    try {
      logger.info('Deleting tweet', { tweetId });

      const response = await fetch(`${this.baseUrl}/tweets/${tweetId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || error.title || 'Échec de la suppression');
      }

      logger.info('Tweet deleted successfully', { tweetId });
      return true;
    } catch (error) {
      logger.error('Error deleting tweet', error);
      return false;
    }
  }

  /**
   * Récupère les tweets de l'utilisateur
   */
  async getUserTweets(
    accessToken: string,
    userId: string,
    maxResults: number = 10,
    paginationToken?: string
  ): Promise<{
    tweets: Array<{
      id: string;
      text: string;
      createdAt: string;
      publicMetrics?: {
        retweetCount: number;
        replyCount: number;
        likeCount: number;
        quoteCount: number;
        impressionCount?: number;
      };
    }>;
    nextToken?: string;
  }> {
    try {
      const params = new URLSearchParams({
        max_results: maxResults.toString(),
        'tweet.fields': 'created_at,public_metrics',
      });

      if (paginationToken) {
        params.append('pagination_token', paginationToken);
      }

      const response = await fetch(
        `${this.baseUrl}/users/${userId}/tweets?${params}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || error.title || 'Impossible de récupérer les tweets');
      }

      const data = await response.json();

      return {
        tweets: (data.data || []).map((tweet: any) => ({
          id: tweet.id,
          text: tweet.text,
          createdAt: tweet.created_at,
          publicMetrics: tweet.public_metrics
            ? {
                retweetCount: tweet.public_metrics.retweet_count,
                replyCount: tweet.public_metrics.reply_count,
                likeCount: tweet.public_metrics.like_count,
                quoteCount: tweet.public_metrics.quote_count,
                impressionCount: tweet.public_metrics.impression_count,
              }
            : undefined,
        })),
        nextToken: data.meta?.next_token,
      };
    } catch (error) {
      logger.error('Error fetching user tweets', error);
      throw error;
    }
  }

  /**
   * Récupère les métriques d'un tweet (nécessite plan Basic ou Pro)
   */
  async getTweetMetrics(
    accessToken: string,
    tweetId: string
  ): Promise<{
    retweetCount: number;
    replyCount: number;
    likeCount: number;
    quoteCount: number;
    impressionCount?: number;
    urlLinkClicks?: number;
    userProfileClicks?: number;
  }> {
    try {
      const response = await fetch(
        `${this.baseUrl}/tweets/${tweetId}?tweet.fields=public_metrics,non_public_metrics,organic_metrics`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || error.title || 'Impossible de récupérer les métriques');
      }

      const data = await response.json();
      const metrics = data.data?.public_metrics || {};
      const nonPublicMetrics = data.data?.non_public_metrics || {};

      return {
        retweetCount: metrics.retweet_count || 0,
        replyCount: metrics.reply_count || 0,
        likeCount: metrics.like_count || 0,
        quoteCount: metrics.quote_count || 0,
        impressionCount: nonPublicMetrics.impression_count,
        urlLinkClicks: nonPublicMetrics.url_link_clicks,
        userProfileClicks: nonPublicMetrics.user_profile_clicks,
      };
    } catch (error) {
      logger.error('Error fetching tweet metrics', error);
      throw error;
    }
  }
}

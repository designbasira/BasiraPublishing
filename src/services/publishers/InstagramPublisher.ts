/**
 * Service de publication Instagram
 * Permet de publier du contenu (images, vidéos, carousels, reels, stories) sur Instagram
 * Utilise l'Instagram Graph API via Facebook
 */

import { logger } from '../../utils/logger';

export interface InstagramPostContent {
  caption: string;
  imageUrl?: string;
  videoUrl?: string;
  mediaUrls?: string[]; // Pour les carousels
  mediaType: 'IMAGE' | 'VIDEO' | 'CAROUSEL' | 'REELS' | 'STORIES';
  coverUrl?: string; // Pour les vidéos/reels
  shareToFeed?: boolean; // Pour les reels
  locationId?: string;
  userTags?: Array<{ username: string; x: number; y: number }>;
}

export interface PublishResult {
  success: boolean;
  postId?: string;
  postUrl?: string;
  error?: string;
}

export interface InstagramAccount {
  id: string;
  username: string;
  name?: string;
  profile_picture_url?: string;
  followers_count?: number;
  media_count?: number;
}

/**
 * Service de publication Instagram
 */
export class InstagramPublisher {
  private readonly apiVersion = 'v18.0';
  private readonly baseUrl = `https://graph.facebook.com/${this.apiVersion}`;

  /**
   * Récupère les comptes Instagram Business connectés à une Page Facebook
   * @param userAccessToken Token d'accès utilisateur Facebook
   * @returns Liste des comptes Instagram Business
   */
  async getInstagramAccounts(userAccessToken: string): Promise<InstagramAccount[]> {
    try {
      logger.info('Fetching Instagram accounts', { apiVersion: this.apiVersion });

      // D'abord récupérer les Pages Facebook
      const pagesResponse = await fetch(
        `${this.baseUrl}/me/accounts?fields=id,name,instagram_business_account&access_token=${userAccessToken}`
      );

      if (!pagesResponse.ok) {
        const error = await pagesResponse.json();
        logger.error('Failed to fetch Facebook Pages', error);
        throw new Error(error.error?.message || 'Impossible de récupérer les Pages');
      }

      const pagesData = await pagesResponse.json();
      const accounts: InstagramAccount[] = [];

      // Pour chaque Page, récupérer le compte Instagram Business lié
      for (const page of pagesData.data || []) {
        if (page.instagram_business_account) {
          const igAccountId = page.instagram_business_account.id;

          // Récupérer les détails du compte Instagram
          const igResponse = await fetch(
            `${this.baseUrl}/${igAccountId}?fields=id,username,name,profile_picture_url,followers_count,media_count&access_token=${userAccessToken}`
          );

          if (igResponse.ok) {
            const igData = await igResponse.json();
            accounts.push({
              id: igData.id,
              username: igData.username,
              name: igData.name,
              profile_picture_url: igData.profile_picture_url,
              followers_count: igData.followers_count,
              media_count: igData.media_count,
            });
          }
        }
      }

      logger.info('Instagram accounts fetched successfully', { count: accounts.length });
      return accounts;
    } catch (error) {
      logger.error('Error fetching Instagram accounts', error);
      throw error;
    }
  }

  /**
   * Publie du contenu sur Instagram
   * @param accessToken Token d'accès
   * @param instagramAccountId ID du compte Instagram Business
   * @param content Contenu à publier
   * @returns Résultat de la publication
   */
  async publishPost(
    accessToken: string,
    instagramAccountId: string,
    content: InstagramPostContent
  ): Promise<PublishResult> {
    try {
      logger.info('Publishing to Instagram', {
        accountId: instagramAccountId,
        mediaType: content.mediaType,
      });

      // Validation du contenu
      if (!content.imageUrl && !content.videoUrl && !content.mediaUrls?.length) {
        return {
          success: false,
          error: 'Instagram nécessite au moins une image ou vidéo',
        };
      }

      switch (content.mediaType) {
        case 'IMAGE':
          return await this.publishImage(accessToken, instagramAccountId, content);
        case 'VIDEO':
          return await this.publishVideo(accessToken, instagramAccountId, content);
        case 'CAROUSEL':
          return await this.publishCarousel(accessToken, instagramAccountId, content);
        case 'REELS':
          return await this.publishReels(accessToken, instagramAccountId, content);
        case 'STORIES':
          return await this.publishStory(accessToken, instagramAccountId, content);
        default:
          return {
            success: false,
            error: `Type de média non supporté: ${content.mediaType}`,
          };
      }
    } catch (error) {
      logger.error('Error publishing to Instagram', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue',
      };
    }
  }

  /**
   * Publie une image sur Instagram
   */
  private async publishImage(
    accessToken: string,
    instagramAccountId: string,
    content: InstagramPostContent
  ): Promise<PublishResult> {
    // Étape 1: Créer le conteneur média
    const containerUrl = `${this.baseUrl}/${instagramAccountId}/media`;
    const containerBody: Record<string, string> = {
      image_url: content.imageUrl!,
      caption: content.caption || '',
      access_token: accessToken,
    };

    if (content.locationId) {
      containerBody.location_id = content.locationId;
    }

    const containerResponse = await fetch(containerUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(containerBody),
    });

    if (!containerResponse.ok) {
      const error = await containerResponse.json();
      throw new Error(error.error?.message || 'Échec de la création du conteneur');
    }

    const containerData = await containerResponse.json();
    const containerId = containerData.id;

    // Étape 2: Publier le conteneur
    return await this.publishContainer(accessToken, instagramAccountId, containerId);
  }

  /**
   * Publie une vidéo sur Instagram
   */
  private async publishVideo(
    accessToken: string,
    instagramAccountId: string,
    content: InstagramPostContent
  ): Promise<PublishResult> {
    // Étape 1: Créer le conteneur média vidéo
    const containerUrl = `${this.baseUrl}/${instagramAccountId}/media`;
    const containerBody: Record<string, string> = {
      video_url: content.videoUrl!,
      caption: content.caption || '',
      media_type: 'VIDEO',
      access_token: accessToken,
    };

    if (content.coverUrl) {
      containerBody.thumb_offset = '0'; // Utiliser la première frame comme couverture
    }

    if (content.locationId) {
      containerBody.location_id = content.locationId;
    }

    const containerResponse = await fetch(containerUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(containerBody),
    });

    if (!containerResponse.ok) {
      const error = await containerResponse.json();
      throw new Error(error.error?.message || 'Échec de la création du conteneur vidéo');
    }

    const containerData = await containerResponse.json();
    const containerId = containerData.id;

    // Attendre que la vidéo soit traitée
    await this.waitForMediaProcessing(accessToken, containerId);

    // Étape 2: Publier le conteneur
    return await this.publishContainer(accessToken, instagramAccountId, containerId);
  }

  /**
   * Publie un carousel sur Instagram
   */
  private async publishCarousel(
    accessToken: string,
    instagramAccountId: string,
    content: InstagramPostContent
  ): Promise<PublishResult> {
    if (!content.mediaUrls || content.mediaUrls.length < 2) {
      throw new Error('Un carousel nécessite au moins 2 médias');
    }

    if (content.mediaUrls.length > 10) {
      throw new Error('Un carousel peut contenir maximum 10 médias');
    }

    // Étape 1: Créer les conteneurs pour chaque média
    const childrenIds: string[] = [];

    for (const mediaUrl of content.mediaUrls) {
      const isVideo = this.isVideoUrl(mediaUrl);
      const containerUrl = `${this.baseUrl}/${instagramAccountId}/media`;

      const containerBody: Record<string, string> = {
        is_carousel_item: 'true',
        access_token: accessToken,
      };

      if (isVideo) {
        containerBody.video_url = mediaUrl;
        containerBody.media_type = 'VIDEO';
      } else {
        containerBody.image_url = mediaUrl;
      }

      const response = await fetch(containerUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(containerBody),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Échec de la création du conteneur carousel');
      }

      const data = await response.json();
      childrenIds.push(data.id);

      // Si c'est une vidéo, attendre le traitement
      if (isVideo) {
        await this.waitForMediaProcessing(accessToken, data.id);
      }
    }

    // Étape 2: Créer le conteneur carousel parent
    const carouselUrl = `${this.baseUrl}/${instagramAccountId}/media`;
    const carouselBody = {
      media_type: 'CAROUSEL',
      caption: content.caption || '',
      children: childrenIds.join(','),
      access_token: accessToken,
    };

    const carouselResponse = await fetch(carouselUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(carouselBody),
    });

    if (!carouselResponse.ok) {
      const error = await carouselResponse.json();
      throw new Error(error.error?.message || 'Échec de la création du carousel');
    }

    const carouselData = await carouselResponse.json();

    // Étape 3: Publier le carousel
    return await this.publishContainer(accessToken, instagramAccountId, carouselData.id);
  }

  /**
   * Publie un Reel sur Instagram
   */
  private async publishReels(
    accessToken: string,
    instagramAccountId: string,
    content: InstagramPostContent
  ): Promise<PublishResult> {
    if (!content.videoUrl) {
      throw new Error('Un Reel nécessite une vidéo');
    }

    // Créer le conteneur Reels
    const containerUrl = `${this.baseUrl}/${instagramAccountId}/media`;
    const containerBody: Record<string, string> = {
      video_url: content.videoUrl,
      caption: content.caption || '',
      media_type: 'REELS',
      share_to_feed: content.shareToFeed !== false ? 'true' : 'false',
      access_token: accessToken,
    };

    if (content.coverUrl) {
      containerBody.cover_url = content.coverUrl;
    }

    const containerResponse = await fetch(containerUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(containerBody),
    });

    if (!containerResponse.ok) {
      const error = await containerResponse.json();
      throw new Error(error.error?.message || 'Échec de la création du Reel');
    }

    const containerData = await containerResponse.json();
    const containerId = containerData.id;

    // Attendre le traitement de la vidéo
    await this.waitForMediaProcessing(accessToken, containerId);

    // Publier le Reel
    return await this.publishContainer(accessToken, instagramAccountId, containerId);
  }

  /**
   * Publie une Story sur Instagram
   */
  private async publishStory(
    accessToken: string,
    instagramAccountId: string,
    content: InstagramPostContent
  ): Promise<PublishResult> {
    const containerUrl = `${this.baseUrl}/${instagramAccountId}/media`;
    const containerBody: Record<string, string> = {
      access_token: accessToken,
    };

    if (content.videoUrl) {
      containerBody.video_url = content.videoUrl;
      containerBody.media_type = 'STORIES';
    } else if (content.imageUrl) {
      containerBody.image_url = content.imageUrl;
      containerBody.media_type = 'STORIES';
    } else {
      throw new Error('Une Story nécessite une image ou vidéo');
    }

    const containerResponse = await fetch(containerUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(containerBody),
    });

    if (!containerResponse.ok) {
      const error = await containerResponse.json();
      throw new Error(error.error?.message || 'Échec de la création de la Story');
    }

    const containerData = await containerResponse.json();
    const containerId = containerData.id;

    // Si vidéo, attendre le traitement
    if (content.videoUrl) {
      await this.waitForMediaProcessing(accessToken, containerId);
    }

    // Publier la Story
    return await this.publishContainer(accessToken, instagramAccountId, containerId);
  }

  /**
   * Publie un conteneur média
   */
  private async publishContainer(
    accessToken: string,
    instagramAccountId: string,
    containerId: string
  ): Promise<PublishResult> {
    const publishUrl = `${this.baseUrl}/${instagramAccountId}/media_publish`;

    const response = await fetch(publishUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        creation_id: containerId,
        access_token: accessToken,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Échec de la publication');
    }

    const data = await response.json();

    logger.info('Published to Instagram successfully', { postId: data.id });

    return {
      success: true,
      postId: data.id,
      postUrl: `https://instagram.com/p/${data.id}`,
    };
  }

  /**
   * Attend que le média soit traité par Instagram
   */
  private async waitForMediaProcessing(
    accessToken: string,
    containerId: string,
    maxAttempts: number = 30,
    delayMs: number = 2000
  ): Promise<void> {
    for (let i = 0; i < maxAttempts; i++) {
      const statusUrl = `${this.baseUrl}/${containerId}?fields=status_code,status&access_token=${accessToken}`;

      const response = await fetch(statusUrl);
      if (response.ok) {
        const data = await response.json();

        if (data.status_code === 'FINISHED') {
          logger.info('Media processing completed', { containerId });
          return;
        }

        if (data.status_code === 'ERROR') {
          throw new Error(`Erreur de traitement média: ${data.status}`);
        }

        logger.info('Media processing in progress', {
          containerId,
          status: data.status_code,
          attempt: i + 1,
        });
      }

      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }

    throw new Error('Timeout: le média n\'a pas été traité à temps');
  }

  /**
   * Récupère les insights d'un post Instagram
   */
  async getPostInsights(
    postId: string,
    accessToken: string
  ): Promise<{
    impressions: number;
    reach: number;
    engagement: number;
    likes: number;
    comments: number;
    saved: number;
    shares: number;
  }> {
    try {
      const response = await fetch(
        `${this.baseUrl}/${postId}/insights?metric=impressions,reach,engagement,saved,shares&access_token=${accessToken}`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de récupérer les insights');
      }

      const data = await response.json();
      const insights: Record<string, number> = {};

      for (const item of data.data || []) {
        insights[item.name] = item.values?.[0]?.value || 0;
      }

      // Récupérer likes et comments séparément
      const mediaResponse = await fetch(
        `${this.baseUrl}/${postId}?fields=like_count,comments_count&access_token=${accessToken}`
      );

      if (mediaResponse.ok) {
        const mediaData = await mediaResponse.json();
        insights.likes = mediaData.like_count || 0;
        insights.comments = mediaData.comments_count || 0;
      }

      return {
        impressions: insights.impressions || 0,
        reach: insights.reach || 0,
        engagement: insights.engagement || 0,
        likes: insights.likes || 0,
        comments: insights.comments || 0,
        saved: insights.saved || 0,
        shares: insights.shares || 0,
      };
    } catch (error) {
      logger.error('Error fetching Instagram insights', error);
      throw error;
    }
  }

  /**
   * Supprime un post Instagram
   */
  async deletePost(postId: string, accessToken: string): Promise<boolean> {
    try {
      logger.info('Deleting Instagram post', { postId });

      // Note: L'API Instagram Graph ne permet pas la suppression directe
      // Il faut passer par l'API Facebook pour les posts liés
      throw new Error('La suppression via API n\'est pas supportée par Instagram Graph API');
    } catch (error) {
      logger.error('Error deleting Instagram post', error);
      throw error;
    }
  }

  /**
   * Vérifie si une URL pointe vers une vidéo
   */
  private isVideoUrl(url: string): boolean {
    const videoExtensions = ['.mp4', '.mov', '.avi', '.wmv', '.webm'];
    const lowercaseUrl = url.toLowerCase();
    return videoExtensions.some((ext) => lowercaseUrl.includes(ext));
  }
}

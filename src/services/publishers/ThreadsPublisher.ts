/**
 * Service de publication Threads
 * Permet de publier du contenu sur Threads (Meta) via Threads API
 */

import { logger } from '../../utils/logger';

export interface ThreadsPostContent {
  text: string;
  imageUrl?: string;
  videoUrl?: string;
  replyToId?: string; // Pour répondre à un thread
  quotedPostId?: string; // Pour citer un post
  linkAttachment?: string; // URL à attacher
}

export interface PublishResult {
  success: boolean;
  postId?: string;
  postUrl?: string;
  error?: string;
}

export interface ThreadsUser {
  id: string;
  username: string;
  name?: string;
  profilePictureUrl?: string;
  biography?: string;
  threadsProfileUrl?: string;
  followerCount?: number;
}

/**
 * Service de publication Threads
 */
export class ThreadsPublisher {
  private readonly baseUrl = 'https://graph.threads.net/v1.0';

  /**
   * Récupère les informations du profil Threads
   */
  async getProfile(accessToken: string): Promise<ThreadsUser> {
    try {
      logger.info('Fetching Threads profile');

      const response = await fetch(
        `${this.baseUrl}/me?fields=id,username,name,threads_profile_picture_url,threads_biography&access_token=${accessToken}`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de récupérer le profil');
      }

      const data = await response.json();

      return {
        id: data.id,
        username: data.username,
        name: data.name,
        profilePictureUrl: data.threads_profile_picture_url,
        biography: data.threads_biography,
        threadsProfileUrl: `https://threads.net/@${data.username}`,
      };
    } catch (error) {
      logger.error('Error fetching Threads profile', error);
      throw error;
    }
  }

  /**
   * Publie un post sur Threads
   */
  async publishPost(
    accessToken: string,
    userId: string,
    content: ThreadsPostContent
  ): Promise<PublishResult> {
    try {
      logger.info('Publishing to Threads', { userId });

      // Validation
      if (!content.text && !content.imageUrl && !content.videoUrl) {
        return {
          success: false,
          error: 'Le post doit contenir du texte ou un média',
        };
      }

      if (content.text && content.text.length > 500) {
        return {
          success: false,
          error: 'Le texte ne peut pas dépasser 500 caractères',
        };
      }

      // Déterminer le type de média
      let mediaType = 'TEXT';
      if (content.imageUrl) {
        mediaType = 'IMAGE';
      } else if (content.videoUrl) {
        mediaType = 'VIDEO';
      }

      // Étape 1: Créer le conteneur
      const containerParams: Record<string, string> = {
        media_type: mediaType,
        text: content.text || '',
        access_token: accessToken,
      };

      if (content.imageUrl) {
        containerParams.image_url = content.imageUrl;
      }

      if (content.videoUrl) {
        containerParams.video_url = content.videoUrl;
      }

      if (content.replyToId) {
        containerParams.reply_to_id = content.replyToId;
      }

      if (content.quotedPostId) {
        containerParams.quote_post_id = content.quotedPostId;
      }

      if (content.linkAttachment) {
        containerParams.link_attachment = content.linkAttachment;
      }

      const containerResponse = await fetch(`${this.baseUrl}/${userId}/threads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(containerParams),
      });

      if (!containerResponse.ok) {
        const error = await containerResponse.json();
        throw new Error(error.error?.message || 'Échec de la création du conteneur');
      }

      const containerData = await containerResponse.json();
      const containerId = containerData.id;

      // Pour les vidéos, attendre le traitement
      if (content.videoUrl) {
        await this.waitForMediaProcessing(accessToken, containerId);
      }

      // Étape 2: Publier le conteneur
      const publishResponse = await fetch(`${this.baseUrl}/${userId}/threads_publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creation_id: containerId,
          access_token: accessToken,
        }),
      });

      if (!publishResponse.ok) {
        const error = await publishResponse.json();
        throw new Error(error.error?.message || 'Échec de la publication');
      }

      const publishData = await publishResponse.json();

      logger.info('Published to Threads successfully', { postId: publishData.id });

      return {
        success: true,
        postId: publishData.id,
        postUrl: `https://threads.net/@/post/${publishData.id}`,
      };
    } catch (error) {
      logger.error('Error publishing to Threads', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue',
      };
    }
  }

  /**
   * Attend que le média soit traité
   */
  private async waitForMediaProcessing(
    accessToken: string,
    containerId: string,
    maxAttempts: number = 30
  ): Promise<void> {
    for (let i = 0; i < maxAttempts; i++) {
      const response = await fetch(
        `${this.baseUrl}/${containerId}?fields=status&access_token=${accessToken}`
      );

      if (response.ok) {
        const data = await response.json();

        if (data.status === 'FINISHED') {
          return;
        }

        if (data.status === 'ERROR') {
          throw new Error('Erreur lors du traitement du média');
        }

        logger.info('Media processing', { status: data.status, attempt: i + 1 });
      }

      await new Promise((resolve) => setTimeout(resolve, 2000));
    }

    throw new Error('Timeout: média non traité à temps');
  }

  /**
   * Récupère les posts de l'utilisateur
   */
  async getUserPosts(
    accessToken: string,
    userId: string,
    limit: number = 25
  ): Promise<
    Array<{
      id: string;
      text: string;
      timestamp: string;
      mediaType: string;
      permalink: string;
    }>
  > {
    try {
      const response = await fetch(
        `${this.baseUrl}/${userId}/threads?fields=id,text,timestamp,media_type,permalink&limit=${limit}&access_token=${accessToken}`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de récupérer les posts');
      }

      const data = await response.json();

      return (data.data || []).map((post: any) => ({
        id: post.id,
        text: post.text,
        timestamp: post.timestamp,
        mediaType: post.media_type,
        permalink: post.permalink,
      }));
    } catch (error) {
      logger.error('Error fetching Threads posts', error);
      throw error;
    }
  }

  /**
   * Récupère les insights d'un post
   */
  async getPostInsights(
    accessToken: string,
    postId: string
  ): Promise<{
    views: number;
    likes: number;
    replies: number;
    reposts: number;
    quotes: number;
  }> {
    try {
      const response = await fetch(
        `${this.baseUrl}/${postId}/insights?metric=views,likes,replies,reposts,quotes&access_token=${accessToken}`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de récupérer les insights');
      }

      const data = await response.json();
      const metrics: Record<string, number> = {};

      for (const item of data.data || []) {
        metrics[item.name] = item.values?.[0]?.value || 0;
      }

      return {
        views: metrics.views || 0,
        likes: metrics.likes || 0,
        replies: metrics.replies || 0,
        reposts: metrics.reposts || 0,
        quotes: metrics.quotes || 0,
      };
    } catch (error) {
      logger.error('Error fetching Threads insights', error);
      throw error;
    }
  }

  /**
   * Rafraîchit le token d'accès Threads (token longue durée)
   */
  async refreshAccessToken(accessToken: string): Promise<{
    accessToken: string;
    expiresIn: number;
  }> {
    try {
      const response = await fetch(
        `${this.baseUrl}/refresh_access_token?grant_type=th_refresh_token&access_token=${accessToken}`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Échec du refresh token');
      }

      const data = await response.json();

      return {
        accessToken: data.access_token,
        expiresIn: data.expires_in,
      };
    } catch (error) {
      logger.error('Error refreshing Threads token', error);
      throw error;
    }
  }
}

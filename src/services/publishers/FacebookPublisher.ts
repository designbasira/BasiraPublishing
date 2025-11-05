/**
 * Service de publication Facebook
 * Permet de publier du contenu texte, images et vidéos sur une Page Facebook
 */

import { logger } from '../../utils/logger';

export interface PostContent {
  message: string;
  imageUrl?: string;
  videoUrl?: string;
  link?: string;
  scheduledTime?: Date;
}

export interface PublishResult {
  success: boolean;
  postId?: string;
  error?: string;
}

export interface FacebookPage {
  id: string;
  name: string;
  access_token: string;
}

/**
 * Service de publication Facebook
 */
export class FacebookPublisher {
  private readonly apiVersion = 'v18.0';
  private readonly baseUrl = `https://graph.facebook.com/${this.apiVersion}`;

  /**
   * Récupère les Pages Facebook de l'utilisateur
   * @param userAccessToken Token d'accès utilisateur
   * @returns Liste des Pages avec leurs tokens
   */
  async getUserPages(userAccessToken: string): Promise<FacebookPage[]> {
    try {
      logger.info('Fetching Facebook Pages', { apiVersion: this.apiVersion });

      const response = await fetch(
        `${this.baseUrl}/me/accounts?access_token=${userAccessToken}`
      );

      if (!response.ok) {
        const error = await response.json();
        logger.error('Failed to fetch Facebook Pages', error);
        throw new Error(error.error?.message || 'Impossible de récupérer les Pages');
      }

      const data = await response.json();
      const pages: FacebookPage[] = data.data || [];

      logger.info('Facebook Pages fetched successfully', {
        count: pages.length
      });

      return pages;
    } catch (error) {
      logger.error('Error fetching Facebook Pages', error);
      throw error;
    }
  }

  /**
   * Publie du contenu texte sur une Page Facebook
   * @param pageAccessToken Token d'accès de la Page
   * @param pageId ID de la Page Facebook
   * @param content Contenu à publier
   * @returns Résultat de la publication
   */
  async publishPost(
    pageAccessToken: string,
    pageId: string,
    content: PostContent
  ): Promise<PublishResult> {
    try {
      logger.info('Publishing post to Facebook', { pageId });

      // Validation du contenu
      if (!content.message && !content.imageUrl && !content.videoUrl) {
        return {
          success: false,
          error: 'Le post doit contenir du texte, une image ou une vidéo'
        };
      }

      // Déterminer le type de publication
      if (content.imageUrl) {
        return await this.publishPhoto(pageAccessToken, pageId, content);
      } else if (content.videoUrl) {
        return await this.publishVideo(pageAccessToken, pageId, content);
      } else {
        return await this.publishTextPost(pageAccessToken, pageId, content);
      }
    } catch (error) {
      logger.error('Error publishing to Facebook', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue'
      };
    }
  }

  /**
   * Publie un post texte uniquement
   */
  private async publishTextPost(
    pageAccessToken: string,
    pageId: string,
    content: PostContent
  ): Promise<PublishResult> {
    const url = `${this.baseUrl}/${pageId}/feed`;

    const body = new URLSearchParams({
      message: content.message,
      access_token: pageAccessToken
    });

    // Ajouter un lien si fourni
    if (content.link) {
      body.append('link', content.link);
    }

    const response = await fetch(url, {
      method: 'POST',
      body
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Échec de la publication');
    }

    const data = await response.json();

    logger.info('Text post published successfully', { postId: data.id });

    return {
      success: true,
      postId: data.id
    };
  }

  /**
   * Publie une photo sur la Page Facebook
   */
  private async publishPhoto(
    pageAccessToken: string,
    pageId: string,
    content: PostContent
  ): Promise<PublishResult> {
    const url = `${this.baseUrl}/${pageId}/photos`;

    const body = new URLSearchParams({
      url: content.imageUrl!,
      caption: content.message || '',
      access_token: pageAccessToken
    });

    const response = await fetch(url, {
      method: 'POST',
      body
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Échec de la publication photo');
    }

    const data = await response.json();

    logger.info('Photo published successfully', { postId: data.id });

    return {
      success: true,
      postId: data.id
    };
  }

  /**
   * Publie une vidéo sur la Page Facebook
   */
  private async publishVideo(
    pageAccessToken: string,
    pageId: string,
    content: PostContent
  ): Promise<PublishResult> {
    const url = `${this.baseUrl}/${pageId}/videos`;

    const body = new URLSearchParams({
      file_url: content.videoUrl!,
      description: content.message || '',
      access_token: pageAccessToken
    });

    const response = await fetch(url, {
      method: 'POST',
      body
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Échec de la publication vidéo');
    }

    const data = await response.json();

    logger.info('Video published successfully', { postId: data.id });

    return {
      success: true,
      postId: data.id
    };
  }

  /**
   * Récupère les statistiques d'un post
   * @param postId ID du post Facebook
   * @param pageAccessToken Token d'accès de la Page
   * @returns Statistiques du post
   */
  async getPostInsights(
    postId: string,
    pageAccessToken: string
  ): Promise<any> {
    try {
      const response = await fetch(
        `${this.baseUrl}/${postId}?fields=id,message,created_time,likes.summary(true),comments.summary(true),shares&access_token=${pageAccessToken}`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de récupérer les stats');
      }

      const data = await response.json();

      return {
        postId: data.id,
        message: data.message,
        createdTime: data.created_time,
        likes: data.likes?.summary?.total_count || 0,
        comments: data.comments?.summary?.total_count || 0,
        shares: data.shares?.count || 0
      };
    } catch (error) {
      logger.error('Error fetching post insights', error);
      throw error;
    }
  }

  /**
   * Supprime un post
   * @param postId ID du post à supprimer
   * @param pageAccessToken Token d'accès de la Page
   * @returns true si succès
   */
  async deletePost(
    postId: string,
    pageAccessToken: string
  ): Promise<boolean> {
    try {
      logger.info('Deleting Facebook post', { postId });

      const response = await fetch(
        `${this.baseUrl}/${postId}?access_token=${pageAccessToken}`,
        { method: 'DELETE' }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de supprimer le post');
      }

      logger.info('Post deleted successfully', { postId });
      return true;
    } catch (error) {
      logger.error('Error deleting post', error);
      throw error;
    }
  }
}

/**
 * Service de publication Reddit
 * Permet de publier des posts sur Reddit via Reddit API
 */

import { logger } from '../../utils/logger';

export interface RedditPostContent {
  title: string;
  subreddit: string; // Nom du subreddit (sans r/)
  text?: string; // Pour les text posts
  url?: string; // Pour les link posts
  imageUrl?: string; // Pour les image posts
  videoUrl?: string; // Pour les video posts
  flairId?: string; // ID du flair à utiliser
  flairText?: string;
  nsfw?: boolean;
  spoiler?: boolean;
  sendReplies?: boolean;
}

export interface PublishResult {
  success: boolean;
  postId?: string;
  postUrl?: string;
  error?: string;
}

export interface RedditUser {
  id: string;
  name: string;
  iconImg?: string;
  totalKarma?: number;
  linkKarma?: number;
  commentKarma?: number;
  createdUtc?: number;
  hasVerifiedEmail?: boolean;
}

export interface Subreddit {
  id: string;
  name: string;
  displayName: string;
  title?: string;
  subscribers?: number;
  publicDescription?: string;
  subredditType: string;
  over18: boolean;
}

/**
 * Service de publication Reddit
 */
export class RedditPublisher {
  private readonly baseUrl = 'https://oauth.reddit.com';

  /**
   * Récupère les informations de l'utilisateur connecté
   */
  async getMe(accessToken: string): Promise<RedditUser> {
    try {
      logger.info('Fetching Reddit user info');

      const response = await fetch(`${this.baseUrl}/api/v1/me`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'User-Agent': 'BasiraPublishing/1.0',
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Impossible de récupérer le profil');
      }

      const data = await response.json();

      return {
        id: data.id,
        name: data.name,
        iconImg: data.icon_img,
        totalKarma: data.total_karma,
        linkKarma: data.link_karma,
        commentKarma: data.comment_karma,
        createdUtc: data.created_utc,
        hasVerifiedEmail: data.has_verified_email,
      };
    } catch (error) {
      logger.error('Error fetching Reddit user info', error);
      throw error;
    }
  }

  /**
   * Récupère les subreddits auxquels l'utilisateur est abonné
   */
  async getMySubreddits(
    accessToken: string,
    limit: number = 25
  ): Promise<Subreddit[]> {
    try {
      logger.info('Fetching user subreddits');

      const response = await fetch(
        `${this.baseUrl}/subreddits/mine/subscriber?limit=${limit}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'User-Agent': 'BasiraPublishing/1.0',
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Impossible de récupérer les subreddits');
      }

      const data = await response.json();

      return (data.data?.children || []).map((child: any) => ({
        id: child.data.id,
        name: child.data.name,
        displayName: child.data.display_name,
        title: child.data.title,
        subscribers: child.data.subscribers,
        publicDescription: child.data.public_description,
        subredditType: child.data.subreddit_type,
        over18: child.data.over18,
      }));
    } catch (error) {
      logger.error('Error fetching subreddits', error);
      throw error;
    }
  }

  /**
   * Publie un post sur Reddit
   */
  async submitPost(
    accessToken: string,
    content: RedditPostContent
  ): Promise<PublishResult> {
    try {
      logger.info('Submitting post to Reddit', {
        subreddit: content.subreddit,
        type: content.url ? 'link' : content.imageUrl ? 'image' : 'self',
      });

      // Validation
      if (!content.title) {
        return { success: false, error: 'Le titre est requis' };
      }

      if (content.title.length > 300) {
        return { success: false, error: 'Le titre ne peut pas dépasser 300 caractères' };
      }

      if (!content.subreddit) {
        return { success: false, error: 'Le subreddit est requis' };
      }

      // Déterminer le type de post
      let kind = 'self'; // text post
      if (content.url) {
        kind = 'link';
      } else if (content.imageUrl) {
        kind = 'image';
      } else if (content.videoUrl) {
        kind = 'video';
      }

      // Construire les paramètres
      const params = new URLSearchParams({
        api_type: 'json',
        kind,
        sr: content.subreddit,
        title: content.title,
        resubmit: 'true',
      });

      if (kind === 'self' && content.text) {
        params.append('text', content.text);
      }

      if (kind === 'link' && content.url) {
        params.append('url', content.url);
      }

      if (kind === 'image' && content.imageUrl) {
        params.append('url', content.imageUrl);
      }

      if (kind === 'video' && content.videoUrl) {
        params.append('url', content.videoUrl);
      }

      if (content.flairId) {
        params.append('flair_id', content.flairId);
      }

      if (content.flairText) {
        params.append('flair_text', content.flairText);
      }

      if (content.nsfw) {
        params.append('nsfw', 'true');
      }

      if (content.spoiler) {
        params.append('spoiler', 'true');
      }

      if (content.sendReplies !== undefined) {
        params.append('sendreplies', content.sendReplies.toString());
      }

      const response = await fetch(`${this.baseUrl}/api/submit`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'BasiraPublishing/1.0',
        },
        body: params.toString(),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(
          error.json?.errors?.[0]?.[1] || error.message || 'Échec de la publication'
        );
      }

      const data = await response.json();

      if (data.json?.errors?.length > 0) {
        throw new Error(data.json.errors[0][1] || 'Erreur lors de la publication');
      }

      const postData = data.json?.data;

      logger.info('Post submitted to Reddit successfully', { postId: postData?.id });

      return {
        success: true,
        postId: postData?.id,
        postUrl: postData?.url || `https://reddit.com${postData?.permalink}`,
      };
    } catch (error) {
      logger.error('Error submitting post to Reddit', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue',
      };
    }
  }

  /**
   * Supprime un post
   */
  async deletePost(accessToken: string, postFullname: string): Promise<boolean> {
    try {
      logger.info('Deleting Reddit post', { postFullname });

      const response = await fetch(`${this.baseUrl}/api/del`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'BasiraPublishing/1.0',
        },
        body: `id=${postFullname}`,
      });

      if (!response.ok) {
        throw new Error('Échec de la suppression');
      }

      logger.info('Reddit post deleted successfully');
      return true;
    } catch (error) {
      logger.error('Error deleting Reddit post', error);
      return false;
    }
  }

  /**
   * Récupère les posts de l'utilisateur
   */
  async getUserPosts(
    accessToken: string,
    username: string,
    limit: number = 25
  ): Promise<
    Array<{
      id: string;
      title: string;
      subreddit: string;
      score: number;
      numComments: number;
      createdUtc: number;
      permalink: string;
    }>
  > {
    try {
      const response = await fetch(
        `${this.baseUrl}/user/${username}/submitted?limit=${limit}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'User-Agent': 'BasiraPublishing/1.0',
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Impossible de récupérer les posts');
      }

      const data = await response.json();

      return (data.data?.children || []).map((child: any) => ({
        id: child.data.id,
        title: child.data.title,
        subreddit: child.data.subreddit,
        score: child.data.score,
        numComments: child.data.num_comments,
        createdUtc: child.data.created_utc,
        permalink: `https://reddit.com${child.data.permalink}`,
      }));
    } catch (error) {
      logger.error('Error fetching user posts', error);
      throw error;
    }
  }

  /**
   * Recherche des subreddits
   */
  async searchSubreddits(
    accessToken: string,
    query: string,
    limit: number = 10
  ): Promise<Subreddit[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/subreddits/search?q=${encodeURIComponent(query)}&limit=${limit}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'User-Agent': 'BasiraPublishing/1.0',
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Échec de la recherche');
      }

      const data = await response.json();

      return (data.data?.children || []).map((child: any) => ({
        id: child.data.id,
        name: child.data.name,
        displayName: child.data.display_name,
        title: child.data.title,
        subscribers: child.data.subscribers,
        publicDescription: child.data.public_description,
        subredditType: child.data.subreddit_type,
        over18: child.data.over18,
      }));
    } catch (error) {
      logger.error('Error searching subreddits', error);
      throw error;
    }
  }
}

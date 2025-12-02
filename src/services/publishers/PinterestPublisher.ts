/**
 * Service de publication Pinterest
 * Permet de créer des pins sur Pinterest via Pinterest API v5
 */

import { logger } from '../../utils/logger';

export interface PinContent {
  title: string;
  description?: string;
  link?: string; // URL de destination
  imageUrl: string; // URL de l'image du pin
  boardId: string; // ID du board où publier
  altText?: string; // Texte alternatif pour l'accessibilité
  note?: string; // Note interne
}

export interface PublishResult {
  success: boolean;
  pinId?: string;
  pinUrl?: string;
  error?: string;
}

export interface PinterestUser {
  id: string;
  username: string;
  businessName?: string;
  profileImage?: string;
  websiteUrl?: string;
  followerCount?: number;
  followingCount?: number;
  pinCount?: number;
  boardCount?: number;
}

export interface PinterestBoard {
  id: string;
  name: string;
  description?: string;
  pinCount?: number;
  followerCount?: number;
  privacy: 'PUBLIC' | 'SECRET' | 'PROTECTED';
}

/**
 * Service de publication Pinterest
 */
export class PinterestPublisher {
  private readonly baseUrl = 'https://api.pinterest.com/v5';

  /**
   * Récupère les informations de l'utilisateur
   */
  async getUserInfo(accessToken: string): Promise<PinterestUser> {
    try {
      logger.info('Fetching Pinterest user info');

      const response = await fetch(`${this.baseUrl}/user_account`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Impossible de récupérer le profil');
      }

      const data = await response.json();

      return {
        id: data.id,
        username: data.username,
        businessName: data.business_name,
        profileImage: data.profile_image,
        websiteUrl: data.website_url,
        followerCount: data.follower_count,
        followingCount: data.following_count,
        pinCount: data.pin_count,
        boardCount: data.board_count,
      };
    } catch (error) {
      logger.error('Error fetching Pinterest user info', error);
      throw error;
    }
  }

  /**
   * Récupère les boards de l'utilisateur
   */
  async getBoards(accessToken: string, pageSize: number = 25): Promise<PinterestBoard[]> {
    try {
      logger.info('Fetching Pinterest boards');

      const response = await fetch(
        `${this.baseUrl}/boards?page_size=${pageSize}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Impossible de récupérer les boards');
      }

      const data = await response.json();

      return (data.items || []).map((board: any) => ({
        id: board.id,
        name: board.name,
        description: board.description,
        pinCount: board.pin_count,
        followerCount: board.follower_count,
        privacy: board.privacy,
      }));
    } catch (error) {
      logger.error('Error fetching Pinterest boards', error);
      throw error;
    }
  }

  /**
   * Crée un nouveau board
   */
  async createBoard(
    accessToken: string,
    name: string,
    description?: string,
    privacy: 'PUBLIC' | 'SECRET' | 'PROTECTED' = 'PUBLIC'
  ): Promise<PinterestBoard> {
    try {
      logger.info('Creating Pinterest board', { name });

      const response = await fetch(`${this.baseUrl}/boards`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          description,
          privacy,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Échec de la création du board');
      }

      const data = await response.json();

      return {
        id: data.id,
        name: data.name,
        description: data.description,
        pinCount: 0,
        followerCount: 0,
        privacy: data.privacy,
      };
    } catch (error) {
      logger.error('Error creating Pinterest board', error);
      throw error;
    }
  }

  /**
   * Crée un nouveau pin
   */
  async createPin(accessToken: string, content: PinContent): Promise<PublishResult> {
    try {
      logger.info('Creating Pinterest pin', { boardId: content.boardId });

      // Validation
      if (!content.imageUrl) {
        return { success: false, error: 'URL de l\'image requise' };
      }

      if (!content.boardId) {
        return { success: false, error: 'ID du board requis' };
      }

      if (content.title && content.title.length > 100) {
        return { success: false, error: 'Le titre ne peut pas dépasser 100 caractères' };
      }

      if (content.description && content.description.length > 500) {
        return { success: false, error: 'La description ne peut pas dépasser 500 caractères' };
      }

      const pinData: any = {
        board_id: content.boardId,
        media_source: {
          source_type: 'image_url',
          url: content.imageUrl,
        },
      };

      if (content.title) {
        pinData.title = content.title;
      }

      if (content.description) {
        pinData.description = content.description;
      }

      if (content.link) {
        pinData.link = content.link;
      }

      if (content.altText) {
        pinData.alt_text = content.altText;
      }

      if (content.note) {
        pinData.note = content.note;
      }

      const response = await fetch(`${this.baseUrl}/pins`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(pinData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Échec de la création du pin');
      }

      const data = await response.json();

      logger.info('Pinterest pin created successfully', { pinId: data.id });

      return {
        success: true,
        pinId: data.id,
        pinUrl: `https://pinterest.com/pin/${data.id}`,
      };
    } catch (error) {
      logger.error('Error creating Pinterest pin', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue',
      };
    }
  }

  /**
   * Supprime un pin
   */
  async deletePin(accessToken: string, pinId: string): Promise<boolean> {
    try {
      logger.info('Deleting Pinterest pin', { pinId });

      const response = await fetch(`${this.baseUrl}/pins/${pinId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok && response.status !== 204) {
        const error = await response.json();
        throw new Error(error.message || 'Échec de la suppression');
      }

      logger.info('Pinterest pin deleted successfully', { pinId });
      return true;
    } catch (error) {
      logger.error('Error deleting Pinterest pin', error);
      return false;
    }
  }

  /**
   * Récupère les statistiques d'un pin
   */
  async getPinAnalytics(
    accessToken: string,
    pinId: string,
    startDate: string, // Format: YYYY-MM-DD
    endDate: string
  ): Promise<{
    impressions: number;
    saves: number;
    clicks: number;
    closeups: number;
  }> {
    try {
      const response = await fetch(
        `${this.baseUrl}/pins/${pinId}/analytics?start_date=${startDate}&end_date=${endDate}&metric_types=IMPRESSION,SAVE,PIN_CLICK,CLOSEUP`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Impossible de récupérer les analytics');
      }

      const data = await response.json();
      const metrics = data.all?.daily_metrics?.[0] || {};

      return {
        impressions: metrics.IMPRESSION || 0,
        saves: metrics.SAVE || 0,
        clicks: metrics.PIN_CLICK || 0,
        closeups: metrics.CLOSEUP || 0,
      };
    } catch (error) {
      logger.error('Error fetching Pinterest pin analytics', error);
      throw error;
    }
  }
}

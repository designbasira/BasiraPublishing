/**
 * Service de publication Snapchat
 * Permet de publier du contenu via Snapchat Marketing API
 * NOTE: Snapchat utilise principalement les Snap Ads et Story Ads
 * Pour le contenu organique, il y a des limitations
 */

import { logger } from '../../utils/logger';

export interface SnapchatMediaContent {
  mediaUrl: string;
  mediaType: 'IMAGE' | 'VIDEO';
  caption?: string;
  linkUrl?: string;
  callToAction?: 'VIEW_MORE' | 'INSTALL_NOW' | 'WATCH' | 'SHOP_NOW' | 'SIGN_UP';
}

export interface SnapchatCreativeContent {
  name: string;
  type: 'SNAP_AD' | 'STORY_AD' | 'COLLECTION_AD' | 'LENS' | 'FILTER';
  adAccountId: string;
  brandName: string;
  headline?: string;
  topSnapMediaId?: string;
  longformVideoProperties?: {
    videoMediaId: string;
  };
}

export interface PublishResult {
  success: boolean;
  creativeId?: string;
  mediaId?: string;
  error?: string;
}

export interface SnapchatOrganization {
  id: string;
  name: string;
  addressLine1?: string;
  locality?: string;
  country?: string;
  postalCode?: string;
  type: string;
  state: string;
  createdAt: string;
  updatedAt: string;
}

export interface SnapchatAdAccount {
  id: string;
  name: string;
  type: string;
  status: string;
  organizationId: string;
  currency: string;
  timezone: string;
  advertiserId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SnapchatMedia {
  id: string;
  name: string;
  type: string;
  adAccountId: string;
  mediaStatus: string;
  downloadLink?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Service de publication Snapchat
 */
export class SnapchatPublisher {
  private readonly baseUrl = 'https://adsapi.snapchat.com/v1';

  /**
   * Récupère les organisations de l'utilisateur
   */
  async getOrganizations(accessToken: string): Promise<SnapchatOrganization[]> {
    try {
      logger.info('Fetching Snapchat organizations');

      const response = await fetch(`${this.baseUrl}/me/organizations`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(
          error.request_status?.error_message || 'Impossible de récupérer les organisations'
        );
      }

      const data = await response.json();

      return (data.organizations || []).map((org: any) => ({
        id: org.organization.id,
        name: org.organization.name,
        addressLine1: org.organization.address_line_1,
        locality: org.organization.locality,
        country: org.organization.country,
        postalCode: org.organization.postal_code,
        type: org.organization.type,
        state: org.organization.state,
        createdAt: org.organization.created_at,
        updatedAt: org.organization.updated_at,
      }));
    } catch (error) {
      logger.error('Error fetching Snapchat organizations', error);
      throw error;
    }
  }

  /**
   * Récupère les comptes publicitaires d'une organisation
   */
  async getAdAccounts(
    accessToken: string,
    organizationId: string
  ): Promise<SnapchatAdAccount[]> {
    try {
      logger.info('Fetching Snapchat ad accounts', { organizationId });

      const response = await fetch(
        `${this.baseUrl}/organizations/${organizationId}/adaccounts`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(
          error.request_status?.error_message || 'Impossible de récupérer les comptes publicitaires'
        );
      }

      const data = await response.json();

      return (data.adaccounts || []).map((account: any) => ({
        id: account.adaccount.id,
        name: account.adaccount.name,
        type: account.adaccount.type,
        status: account.adaccount.status,
        organizationId: account.adaccount.organization_id,
        currency: account.adaccount.currency,
        timezone: account.adaccount.timezone,
        advertiserId: account.adaccount.advertiser_id,
        createdAt: account.adaccount.created_at,
        updatedAt: account.adaccount.updated_at,
      }));
    } catch (error) {
      logger.error('Error fetching Snapchat ad accounts', error);
      throw error;
    }
  }

  /**
   * Upload un média (image ou vidéo)
   */
  async uploadMedia(
    accessToken: string,
    adAccountId: string,
    mediaName: string,
    mediaUrl: string,
    mediaType: 'IMAGE' | 'VIDEO'
  ): Promise<{ success: boolean; mediaId?: string; error?: string }> {
    try {
      logger.info('Uploading media to Snapchat', { adAccountId, mediaType });

      // Étape 1: Créer le média
      const createResponse = await fetch(
        `${this.baseUrl}/adaccounts/${adAccountId}/media`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            media: [
              {
                name: mediaName,
                type: mediaType === 'VIDEO' ? 'VIDEO' : 'IMAGE',
                ad_account_id: adAccountId,
              },
            ],
          }),
        }
      );

      if (!createResponse.ok) {
        const error = await createResponse.json();
        throw new Error(
          error.request_status?.error_message || 'Échec de la création du média'
        );
      }

      const createData = await createResponse.json();
      const mediaId = createData.media?.[0]?.media?.id;

      if (!mediaId) {
        throw new Error('ID du média non retourné');
      }

      // Étape 2: Upload le fichier
      // Note: Pour les URLs externes, Snapchat utilise un endpoint différent
      const uploadResponse = await fetch(
        `${this.baseUrl}/media/${mediaId}/upload`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            url: mediaUrl,
          }),
        }
      );

      if (!uploadResponse.ok) {
        const error = await uploadResponse.json();
        throw new Error(
          error.request_status?.error_message || 'Échec de l\'upload du média'
        );
      }

      logger.info('Media uploaded to Snapchat successfully', { mediaId });

      return {
        success: true,
        mediaId,
      };
    } catch (error) {
      logger.error('Error uploading media to Snapchat', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue',
      };
    }
  }

  /**
   * Vérifie le statut d'un média
   */
  async getMediaStatus(
    accessToken: string,
    mediaId: string
  ): Promise<SnapchatMedia | null> {
    try {
      const response = await fetch(`${this.baseUrl}/media/${mediaId}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(
          error.request_status?.error_message || 'Impossible de récupérer le statut du média'
        );
      }

      const data = await response.json();
      const media = data.media?.[0]?.media;

      if (!media) {
        return null;
      }

      return {
        id: media.id,
        name: media.name,
        type: media.type,
        adAccountId: media.ad_account_id,
        mediaStatus: media.media_status,
        downloadLink: media.download_link,
        createdAt: media.created_at,
        updatedAt: media.updated_at,
      };
    } catch (error) {
      logger.error('Error fetching media status', error);
      return null;
    }
  }

  /**
   * Attend que le média soit prêt
   */
  async waitForMediaReady(
    accessToken: string,
    mediaId: string,
    maxWaitMs: number = 60000
  ): Promise<boolean> {
    const startTime = Date.now();
    const pollInterval = 2000;

    while (Date.now() - startTime < maxWaitMs) {
      const media = await this.getMediaStatus(accessToken, mediaId);

      if (media?.mediaStatus === 'READY') {
        return true;
      }

      if (media?.mediaStatus === 'FAILED') {
        throw new Error('Le traitement du média a échoué');
      }

      await new Promise((resolve) => setTimeout(resolve, pollInterval));
    }

    throw new Error('Timeout: le média n\'est pas prêt après ' + maxWaitMs + 'ms');
  }

  /**
   * Crée un creative (Snap Ad)
   */
  async createCreative(
    accessToken: string,
    adAccountId: string,
    content: SnapchatCreativeContent
  ): Promise<PublishResult> {
    try {
      logger.info('Creating Snapchat creative', {
        adAccountId,
        type: content.type,
      });

      const creativePayload: Record<string, any> = {
        name: content.name,
        type: content.type,
        ad_account_id: adAccountId,
        brand_name: content.brandName,
      };

      if (content.headline) {
        creativePayload.headline = content.headline;
      }

      if (content.topSnapMediaId) {
        creativePayload.top_snap_media_id = content.topSnapMediaId;
      }

      if (content.longformVideoProperties) {
        creativePayload.longform_video_properties = {
          video_media_id: content.longformVideoProperties.videoMediaId,
        };
      }

      const response = await fetch(
        `${this.baseUrl}/adaccounts/${adAccountId}/creatives`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            creatives: [creativePayload],
          }),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(
          error.request_status?.error_message || 'Échec de la création du creative'
        );
      }

      const data = await response.json();
      const creativeId = data.creatives?.[0]?.creative?.id;

      if (!creativeId) {
        throw new Error('ID du creative non retourné');
      }

      logger.info('Snapchat creative created successfully', { creativeId });

      return {
        success: true,
        creativeId,
      };
    } catch (error) {
      logger.error('Error creating Snapchat creative', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue',
      };
    }
  }

  /**
   * Publie un Snap Ad complet (upload média + création creative)
   */
  async publishSnapAd(
    accessToken: string,
    adAccountId: string,
    content: SnapchatMediaContent,
    creativeName: string,
    brandName: string,
    headline?: string
  ): Promise<PublishResult> {
    try {
      logger.info('Publishing Snap Ad', { adAccountId });

      // Étape 1: Upload le média
      const mediaResult = await this.uploadMedia(
        accessToken,
        adAccountId,
        `media_${Date.now()}`,
        content.mediaUrl,
        content.mediaType
      );

      if (!mediaResult.success || !mediaResult.mediaId) {
        return {
          success: false,
          error: mediaResult.error || 'Échec de l\'upload du média',
        };
      }

      // Étape 2: Attendre que le média soit prêt
      try {
        await this.waitForMediaReady(accessToken, mediaResult.mediaId);
      } catch (waitError) {
        return {
          success: false,
          error: waitError instanceof Error ? waitError.message : 'Timeout média',
        };
      }

      // Étape 3: Créer le creative
      const creativeContent: SnapchatCreativeContent = {
        name: creativeName,
        type: 'SNAP_AD',
        adAccountId,
        brandName,
        headline,
        topSnapMediaId: mediaResult.mediaId,
      };

      const creativeResult = await this.createCreative(
        accessToken,
        adAccountId,
        creativeContent
      );

      if (!creativeResult.success) {
        return creativeResult;
      }

      logger.info('Snap Ad published successfully', {
        mediaId: mediaResult.mediaId,
        creativeId: creativeResult.creativeId,
      });

      return {
        success: true,
        mediaId: mediaResult.mediaId,
        creativeId: creativeResult.creativeId,
      };
    } catch (error) {
      logger.error('Error publishing Snap Ad', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue',
      };
    }
  }

  /**
   * Récupère les médias d'un compte publicitaire
   */
  async getMediaList(
    accessToken: string,
    adAccountId: string
  ): Promise<SnapchatMedia[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/adaccounts/${adAccountId}/media`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(
          error.request_status?.error_message || 'Impossible de récupérer les médias'
        );
      }

      const data = await response.json();

      return (data.media || []).map((item: any) => ({
        id: item.media.id,
        name: item.media.name,
        type: item.media.type,
        adAccountId: item.media.ad_account_id,
        mediaStatus: item.media.media_status,
        downloadLink: item.media.download_link,
        createdAt: item.media.created_at,
        updatedAt: item.media.updated_at,
      }));
    } catch (error) {
      logger.error('Error fetching media list', error);
      throw error;
    }
  }

  /**
   * Supprime un média
   */
  async deleteMedia(accessToken: string, mediaId: string): Promise<boolean> {
    try {
      logger.info('Deleting Snapchat media', { mediaId });

      const response = await fetch(`${this.baseUrl}/media/${mediaId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(
          error.request_status?.error_message || 'Échec de la suppression'
        );
      }

      logger.info('Media deleted successfully');
      return true;
    } catch (error) {
      logger.error('Error deleting Snapchat media', error);
      return false;
    }
  }

  /**
   * Récupère les informations de l'utilisateur authentifié
   */
  async getMe(accessToken: string): Promise<{
    id: string;
    displayName: string;
    email?: string;
    organizationId?: string;
  }> {
    try {
      logger.info('Fetching Snapchat user info');

      const response = await fetch(`${this.baseUrl}/me`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(
          error.request_status?.error_message || 'Impossible de récupérer le profil'
        );
      }

      const data = await response.json();
      const me = data.me;

      return {
        id: me.id,
        displayName: me.display_name,
        email: me.email,
        organizationId: me.organization_id,
      };
    } catch (error) {
      logger.error('Error fetching Snapchat user info', error);
      throw error;
    }
  }
}

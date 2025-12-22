/**
 * Service de publication LinkedIn
 * Permet de publier des posts sur LinkedIn via LinkedIn Marketing API
 */

import { logger } from '../../utils/logger';

export interface LinkedInPostContent {
  text: string;
  imageUrls?: string[]; // URLs des images
  videoUrl?: string; // URL de la vidéo
  articleUrl?: string; // Lien vers un article
  articleTitle?: string;
  articleDescription?: string;
  visibility?: 'PUBLIC' | 'CONNECTIONS' | 'LOGGED_IN';
  targetAudience?: {
    industries?: string[];
    seniorities?: string[];
    locations?: string[];
  };
}

export interface PublishResult {
  success: boolean;
  postId?: string;
  postUrl?: string;
  error?: string;
}

export interface LinkedInProfile {
  id: string;
  localizedFirstName: string;
  localizedLastName: string;
  localizedHeadline?: string;
  profilePicture?: string;
  vanityName?: string;
}

export interface LinkedInOrganization {
  id: string;
  localizedName: string;
  vanityName?: string;
  logoUrl?: string;
}

/**
 * Service de publication LinkedIn
 */
export class LinkedInPublisher {
  private readonly baseUrl = 'https://api.linkedin.com/v2';
  private readonly restUrl = 'https://api.linkedin.com/rest';

  /**
   * Récupère le profil de l'utilisateur connecté
   */
  async getProfile(accessToken: string): Promise<LinkedInProfile> {
    try {
      logger.info('Fetching LinkedIn profile');

      const response = await fetch(`${this.baseUrl}/me?projection=(id,localizedFirstName,localizedLastName,localizedHeadline,profilePicture(displayImage~:playableStreams),vanityName)`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'X-Restli-Protocol-Version': '2.0.0',
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Impossible de récupérer le profil');
      }

      const data = await response.json();

      return {
        id: data.id,
        localizedFirstName: data.localizedFirstName,
        localizedLastName: data.localizedLastName,
        localizedHeadline: data.localizedHeadline,
        profilePicture: data.profilePicture?.['displayImage~']?.elements?.[0]?.identifiers?.[0]?.identifier,
        vanityName: data.vanityName,
      };
    } catch (error) {
      logger.error('Error fetching LinkedIn profile', error);
      throw error;
    }
  }

  /**
   * Récupère les organisations (pages entreprise) administrées par l'utilisateur
   */
  async getAdminOrganizations(accessToken: string): Promise<LinkedInOrganization[]> {
    try {
      logger.info('Fetching LinkedIn organizations');

      const response = await fetch(
        `${this.baseUrl}/organizationalEntityAcls?q=roleAssignee&role=ADMINISTRATOR&projection=(elements*(organizationalTarget~(localizedName,vanityName,logoV2(original~:playableStreams))))`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'X-Restli-Protocol-Version': '2.0.0',
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Impossible de récupérer les organisations');
      }

      const data = await response.json();

      return (data.elements || []).map((element: any) => {
        const org = element['organizationalTarget~'];
        const orgUrn = element.organizationalTarget;
        const orgId = orgUrn.split(':').pop();

        return {
          id: orgId,
          localizedName: org.localizedName,
          vanityName: org.vanityName,
          logoUrl: org.logoV2?.['original~']?.elements?.[0]?.identifiers?.[0]?.identifier,
        };
      });
    } catch (error) {
      logger.error('Error fetching LinkedIn organizations', error);
      throw error;
    }
  }

  /**
   * Publie un post sur le profil personnel
   */
  async publishPersonalPost(
    accessToken: string,
    authorId: string,
    content: LinkedInPostContent
  ): Promise<PublishResult> {
    return this.publishPost(accessToken, `urn:li:person:${authorId}`, content);
  }

  /**
   * Publie un post sur une page entreprise
   */
  async publishOrganizationPost(
    accessToken: string,
    organizationId: string,
    content: LinkedInPostContent
  ): Promise<PublishResult> {
    return this.publishPost(accessToken, `urn:li:organization:${organizationId}`, content);
  }

  /**
   * Publie un post LinkedIn (UGC Post)
   */
  private async publishPost(
    accessToken: string,
    authorUrn: string,
    content: LinkedInPostContent
  ): Promise<PublishResult> {
    try {
      logger.info('Publishing to LinkedIn', { author: authorUrn });

      // Validation
      if (!content.text && !content.imageUrls?.length && !content.videoUrl && !content.articleUrl) {
        return {
          success: false,
          error: 'Le post doit contenir du texte, des médias ou un lien',
        };
      }

      // Déterminer le type de média
      let shareMediaCategory = 'NONE';
      const media: any[] = [];

      if (content.imageUrls && content.imageUrls.length > 0) {
        shareMediaCategory = 'IMAGE';

        // Upload chaque image
        for (const imageUrl of content.imageUrls) {
          const asset = await this.uploadImage(accessToken, authorUrn, imageUrl);
          if (asset) {
            media.push({
              status: 'READY',
              media: asset,
            });
          }
        }
      } else if (content.videoUrl) {
        shareMediaCategory = 'VIDEO';

        // Upload de la vidéo
        logger.info('[LinkedInPublisher] Uploading video', { videoUrl: content.videoUrl });
        const videoAsset = await this.uploadVideo(accessToken, authorUrn, content.videoUrl);

        if (!videoAsset) {
          return {
            success: false,
            error: 'Échec de l\'upload de la vidéo',
          };
        }

        media.push({
          status: 'READY',
          media: videoAsset,
        });
      } else if (content.articleUrl) {
        shareMediaCategory = 'ARTICLE';
        media.push({
          status: 'READY',
          originalUrl: content.articleUrl,
          title: {
            text: content.articleTitle || content.articleUrl,
          },
          description: content.articleDescription
            ? { text: content.articleDescription }
            : undefined,
        });
      }

      // Construire le corps de la requête
      const postBody = {
        author: authorUrn,
        lifecycleState: 'PUBLISHED',
        specificContent: {
          'com.linkedin.ugc.ShareContent': {
            shareCommentary: {
              text: content.text || '',
            },
            shareMediaCategory,
            media: media.length > 0 ? media : undefined,
          },
        },
        visibility: {
          'com.linkedin.ugc.MemberNetworkVisibility':
            content.visibility || 'PUBLIC',
        },
      };

      const response = await fetch(`${this.baseUrl}/ugcPosts`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          'X-Restli-Protocol-Version': '2.0.0',
        },
        body: JSON.stringify(postBody),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Échec de la publication');
      }

      const data = await response.json();
      const postId = data.id;

      // Extraire l'ID du post pour l'URL
      const postIdPart = postId.split(':').pop();

      logger.info('Published to LinkedIn successfully', { postId });

      return {
        success: true,
        postId,
        postUrl: `https://www.linkedin.com/feed/update/${postId}`,
      };
    } catch (error) {
      logger.error('Error publishing to LinkedIn', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue',
      };
    }
  }

  /**
   * Upload une image sur LinkedIn
   */
  private async uploadImage(
    accessToken: string,
    ownerUrn: string,
    imageUrl: string
  ): Promise<string | null> {
    try {
      // Étape 1: Enregistrer l'upload
      const registerResponse = await fetch(`${this.baseUrl}/assets?action=registerUpload`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          'X-Restli-Protocol-Version': '2.0.0',
        },
        body: JSON.stringify({
          registerUploadRequest: {
            recipes: ['urn:li:digitalmediaRecipe:feedshare-image'],
            owner: ownerUrn,
            serviceRelationships: [
              {
                relationshipType: 'OWNER',
                identifier: 'urn:li:userGeneratedContent',
              },
            ],
          },
        }),
      });

      if (!registerResponse.ok) {
        const error = await registerResponse.json();
        throw new Error(error.message || 'Échec de l\'enregistrement de l\'upload');
      }

      const registerData = await registerResponse.json();
      const uploadUrl = registerData.value?.uploadMechanism?.['com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest']?.uploadUrl;
      const asset = registerData.value?.asset;

      if (!uploadUrl || !asset) {
        throw new Error('URL d\'upload non reçue');
      }

      // Étape 2: Télécharger l'image depuis l'URL
      const imageResponse = await fetch(imageUrl);
      if (!imageResponse.ok) {
        throw new Error('Impossible de télécharger l\'image');
      }

      const imageBlob = await imageResponse.blob();

      // Étape 3: Uploader l'image vers LinkedIn
      const uploadResponse = await fetch(uploadUrl, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': imageBlob.type,
        },
        body: imageBlob,
      });

      if (!uploadResponse.ok) {
        throw new Error('Échec de l\'upload de l\'image');
      }

      logger.info('Image uploaded to LinkedIn', { asset });
      return asset;
    } catch (error) {
      logger.error('Error uploading image to LinkedIn', error);
      return null;
    }
  }

  /**
   * Upload une vidéo sur LinkedIn avec support du chunked upload
   */
  private async uploadVideo(
    accessToken: string,
    ownerUrn: string,
    videoUrl: string
  ): Promise<string | null> {
    try {
      // Étape 1: Télécharger la vidéo pour obtenir sa taille
      logger.info('[LinkedInPublisher] Fetching video', { videoUrl });
      const videoResponse = await fetch(videoUrl);
      if (!videoResponse.ok) {
        throw new Error('Impossible de télécharger la vidéo');
      }

      const videoBlob = await videoResponse.blob();
      const videoSize = videoBlob.size;

      logger.info('[LinkedInPublisher] Video fetched', { size: videoSize });

      // Étape 2: Enregistrer l'upload vidéo
      const registerResponse = await fetch(`${this.baseUrl}/assets?action=registerUpload`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          'X-Restli-Protocol-Version': '2.0.0',
        },
        body: JSON.stringify({
          registerUploadRequest: {
            recipes: ['urn:li:digitalmediaRecipe:feedshare-video'],
            owner: ownerUrn,
            serviceRelationships: [
              {
                relationshipType: 'OWNER',
                identifier: 'urn:li:userGeneratedContent',
              },
            ],
          },
        }),
      });

      if (!registerResponse.ok) {
        const error = await registerResponse.json();
        throw new Error(error.message || 'Échec de l\'enregistrement de l\'upload vidéo');
      }

      const registerData = await registerResponse.json();
      const uploadUrl = registerData.value?.uploadMechanism?.['com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest']?.uploadUrl;
      const asset = registerData.value?.asset;

      if (!uploadUrl || !asset) {
        throw new Error('URL d\'upload vidéo non reçue');
      }

      // Étape 3: Upload de la vidéo
      // Si la vidéo est > 25MB, utiliser chunked upload
      const CHUNK_SIZE = 4 * 1024 * 1024; // 4MB par chunk

      if (videoSize > 25 * 1024 * 1024) {
        // Chunked upload pour les vidéos > 25MB
        logger.info('[LinkedInPublisher] Using chunked upload', { videoSize, chunkSize: CHUNK_SIZE });

        const totalChunks = Math.ceil(videoSize / CHUNK_SIZE);

        for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
          const start = chunkIndex * CHUNK_SIZE;
          const end = Math.min(start + CHUNK_SIZE, videoSize);
          const chunk = videoBlob.slice(start, end);

          logger.info(`[LinkedInPublisher] Uploading chunk ${chunkIndex + 1}/${totalChunks}`, { start, end });

          const chunkUploadResponse = await fetch(uploadUrl, {
            method: 'PUT',
            headers: {
              Authorization: `Bearer ${accessToken}`,
              'Content-Type': 'application/octet-stream',
              'Content-Range': `bytes ${start}-${end - 1}/${videoSize}`,
            },
            body: chunk,
          });

          if (!chunkUploadResponse.ok) {
            throw new Error(`Échec de l'upload du chunk ${chunkIndex + 1}`);
          }
        }

        logger.info('[LinkedInPublisher] All chunks uploaded successfully');
      } else {
        // Upload direct pour les vidéos < 25MB
        logger.info('[LinkedInPublisher] Using direct upload', { videoSize });

        const uploadResponse = await fetch(uploadUrl, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': videoBlob.type,
          },
          body: videoBlob,
        });

        if (!uploadResponse.ok) {
          throw new Error('Échec de l\'upload de la vidéo');
        }
      }

      logger.info('[LinkedInPublisher] Video uploaded successfully', { asset });

      // Étape 4: Attendre que LinkedIn traite la vidéo
      await this.waitForVideoProcessing(accessToken, asset);

      return asset;
    } catch (error) {
      logger.error('[LinkedInPublisher] Error uploading video', error);
      return null;
    }
  }

  /**
   * Attend que LinkedIn termine le traitement de la vidéo
   */
  private async waitForVideoProcessing(
    accessToken: string,
    assetUrn: string,
    maxAttempts: number = 30
  ): Promise<void> {
    logger.info('[LinkedInPublisher] Waiting for video processing', { assetUrn });

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        const encodedUrn = encodeURIComponent(assetUrn);
        const response = await fetch(`${this.baseUrl}/assets/${encodedUrn}`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'X-Restli-Protocol-Version': '2.0.0',
          },
        });

        if (response.ok) {
          const data = await response.json();
          const status = data.recipes?.['urn:li:digitalmediaRecipe:feedshare-video']?.status;

          logger.info('[LinkedInPublisher] Video processing status', { status, attempt: attempt + 1 });

          if (status === 'AVAILABLE') {
            logger.info('[LinkedInPublisher] Video processing completed');
            return;
          }

          if (status === 'PROCESSING_FAILED') {
            throw new Error('Le traitement de la vidéo a échoué');
          }
        }

        // Attendre 2 secondes avant le prochain essai
        await new Promise((resolve) => setTimeout(resolve, 2000));
      } catch (error) {
        logger.warn('[LinkedInPublisher] Error checking video status', { attempt, error });
      }
    }

    logger.warn('[LinkedInPublisher] Video processing timeout - proceeding anyway');
  }

  /**
   * Supprime un post LinkedIn
   */
  async deletePost(accessToken: string, postUrn: string): Promise<boolean> {
    try {
      logger.info('Deleting LinkedIn post', { postUrn });

      const encodedUrn = encodeURIComponent(postUrn);

      const response = await fetch(`${this.baseUrl}/ugcPosts/${encodedUrn}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'X-Restli-Protocol-Version': '2.0.0',
        },
      });

      if (!response.ok && response.status !== 204) {
        const error = await response.json();
        throw new Error(error.message || 'Échec de la suppression');
      }

      logger.info('LinkedIn post deleted successfully', { postUrn });
      return true;
    } catch (error) {
      logger.error('Error deleting LinkedIn post', error);
      return false;
    }
  }

  /**
   * Récupère les statistiques d'un post
   */
  async getPostStats(
    accessToken: string,
    postUrn: string
  ): Promise<{
    impressionCount: number;
    clickCount: number;
    likeCount: number;
    commentCount: number;
    shareCount: number;
    engagement: number;
  }> {
    try {
      const encodedUrn = encodeURIComponent(postUrn);

      const response = await fetch(
        `${this.baseUrl}/socialActions/${encodedUrn}?projection=(likesSummary,commentsSummary)`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'X-Restli-Protocol-Version': '2.0.0',
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Impossible de récupérer les stats');
      }

      const data = await response.json();

      // Pour les impressions et clicks, il faut utiliser l'API Analytics
      // qui nécessite des permissions supplémentaires

      return {
        impressionCount: 0, // Nécessite r_organization_social ou rw_organization_admin
        clickCount: 0,
        likeCount: data.likesSummary?.totalLikes || 0,
        commentCount: data.commentsSummary?.totalComments || 0,
        shareCount: 0, // Non disponible directement
        engagement: data.likesSummary?.totalLikes || 0,
      };
    } catch (error) {
      logger.error('Error fetching LinkedIn post stats', error);
      throw error;
    }
  }

  /**
   * Récupère les posts récents de l'utilisateur ou d'une organisation
   */
  async getPosts(
    accessToken: string,
    authorUrn: string,
    count: number = 10
  ): Promise<
    Array<{
      id: string;
      text: string;
      createdAt: number;
      likeCount: number;
      commentCount: number;
    }>
  > {
    try {
      const encodedUrn = encodeURIComponent(authorUrn);

      const response = await fetch(
        `${this.baseUrl}/ugcPosts?q=authors&authors=List(${encodedUrn})&count=${count}&projection=(results*(id,specificContent,created))`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'X-Restli-Protocol-Version': '2.0.0',
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Impossible de récupérer les posts');
      }

      const data = await response.json();

      return (data.results || []).map((post: any) => ({
        id: post.id,
        text: post.specificContent?.['com.linkedin.ugc.ShareContent']?.shareCommentary?.text || '',
        createdAt: post.created?.time || 0,
        likeCount: 0, // Nécessite un appel séparé
        commentCount: 0,
      }));
    } catch (error) {
      logger.error('Error fetching LinkedIn posts', error);
      throw error;
    }
  }
}

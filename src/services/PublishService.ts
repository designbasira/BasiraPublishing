/**
 * PublishService - Service de publication sécurisée vers les réseaux sociaux
 *
 * Ce service utilise l'Edge Function publish-post pour publier du contenu
 * de manière sécurisée, avec validation et refresh automatique des tokens.
 */

import { supabase } from '../lib/supabase';
import { ensureValidTokens } from './TokenService';

export interface PublishContent {
  text: string;
  mediaUrls?: string[];
  mediaType?: 'image' | 'video' | 'carousel';
  platformFormats?: Record<string, string>;
}

export interface PublishResult {
  connectionId: string;
  platform: string;
  username: string;
  success: boolean;
  postId?: string;
  postUrl?: string;
  error?: string;
}

export interface PublishResponse {
  success: boolean;
  message: string;
  results: PublishResult[];
}

/**
 * Publie du contenu vers plusieurs comptes sociaux
 * @param connectionIds - IDs des connexions vers lesquelles publier
 * @param content - Contenu à publier
 * @param scheduledPostId - ID du post programmé (optionnel, pour mise à jour du statut)
 */
export async function publishToConnections(
  connectionIds: string[],
  content: PublishContent,
  scheduledPostId?: string
): Promise<PublishResponse> {
  try {
    // Récupérer l'utilisateur courant
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return {
        success: false,
        message: 'Utilisateur non connecté',
        results: [],
      };
    }

    // Valider les tokens avant publication
    console.log('[PublishService] Validating tokens for', connectionIds.length, 'connections');
    const tokenValidities = await ensureValidTokens(connectionIds);

    const validConnections = connectionIds.filter((id) => tokenValidities.get(id));
    const invalidConnections = connectionIds.filter((id) => !tokenValidities.get(id));

    if (validConnections.length === 0) {
      return {
        success: false,
        message: 'Aucune connexion avec un token valide',
        results: invalidConnections.map((id) => ({
          connectionId: id,
          platform: 'unknown',
          username: 'unknown',
          success: false,
          error: 'Token invalide ou expiré',
        })),
      };
    }

    // Appeler l'Edge Function publish-post
    console.log('[PublishService] Publishing to', validConnections.length, 'connections');

    const { data, error } = await supabase.functions.invoke('publish-post', {
      body: {
        user_id: user.id,
        connection_ids: validConnections,
        content: {
          text: content.text,
          media_urls: content.mediaUrls,
          media_type: content.mediaType,
          platform_formats: content.platformFormats,
        },
        scheduled_post_id: scheduledPostId,
      },
    });

    if (error) {
      console.error('[PublishService] Edge function error:', error);
      return {
        success: false,
        message: `Erreur de publication: ${error.message}`,
        results: [],
      };
    }

    const response = data as PublishResponse;

    // Ajouter les résultats pour les connexions invalides
    invalidConnections.forEach((id) => {
      response.results.push({
        connectionId: id,
        platform: 'unknown',
        username: 'unknown',
        success: false,
        error: 'Token invalide - reconnexion nécessaire',
      });
    });

    return response;
  } catch (error) {
    console.error('[PublishService] Exception:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Erreur inconnue',
      results: [],
    };
  }
}

/**
 * Publie un post programmé immédiatement
 * @param scheduledPostId - ID du post programmé
 */
export async function publishScheduledPost(scheduledPostId: string): Promise<PublishResponse> {
  try {
    // Récupérer le post programmé
    const { data: post, error } = await supabase
      .from('scheduled_posts')
      .select('*')
      .eq('id', scheduledPostId)
      .single();

    if (error || !post) {
      return {
        success: false,
        message: 'Post programmé non trouvé',
        results: [],
      };
    }

    if (post.status !== 'pending') {
      return {
        success: false,
        message: `Post déjà traité (statut: ${post.status})`,
        results: [],
      };
    }

    // Publier
    return await publishToConnections(
      post.account_ids,
      {
        text: post.content,
        mediaUrls: post.media_urls,
        mediaType: post.media_type,
        platformFormats: post.platform_formats,
      },
      scheduledPostId
    );
  } catch (error) {
    console.error('[PublishService] publishScheduledPost error:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Erreur inconnue',
      results: [],
    };
  }
}

/**
 * Récupère les posts programmés prêts à être publiés
 */
export async function getPendingScheduledPosts(): Promise<Array<{
  id: string;
  content: string;
  scheduled_at: string;
  account_ids: string[];
}>> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return [];

    const now = new Date().toISOString();

    const { data: posts, error } = await supabase
      .from('scheduled_posts')
      .select('id, content, scheduled_at, account_ids')
      .eq('user_id', user.id)
      .eq('status', 'pending')
      .lte('scheduled_at', now)
      .order('scheduled_at', { ascending: true });

    if (error) {
      console.error('[PublishService] getPendingScheduledPosts error:', error);
      return [];
    }

    return posts || [];
  } catch {
    return [];
  }
}

/**
 * Traite tous les posts programmés en attente
 */
export async function processAllPendingPosts(): Promise<{
  processed: number;
  successful: number;
  failed: number;
  results: Array<{ postId: string; success: boolean; error?: string }>;
}> {
  const pendingPosts = await getPendingScheduledPosts();
  const results: Array<{ postId: string; success: boolean; error?: string }> = [];

  let successful = 0;
  let failed = 0;

  for (const post of pendingPosts) {
    const response = await publishScheduledPost(post.id);

    if (response.success) {
      successful++;
      results.push({ postId: post.id, success: true });
    } else {
      failed++;
      results.push({ postId: post.id, success: false, error: response.message });
    }
  }

  return {
    processed: pendingPosts.length,
    successful,
    failed,
    results,
  };
}

/**
 * Annule un post programmé
 */
export async function cancelScheduledPost(postId: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('scheduled_posts')
      .update({ status: 'cancelled' })
      .eq('id', postId);

    return !error;
  } catch {
    return false;
  }
}

/**
 * Reprogramme un post
 */
export async function reschedulePost(
  postId: string,
  newScheduledAt: Date
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('scheduled_posts')
      .update({
        scheduled_at: newScheduledAt.toISOString(),
        status: 'pending',
      })
      .eq('id', postId);

    return !error;
  } catch {
    return false;
  }
}

export default {
  publishToConnections,
  publishScheduledPost,
  getPendingScheduledPosts,
  processAllPendingPosts,
  cancelScheduledPost,
  reschedulePost,
};

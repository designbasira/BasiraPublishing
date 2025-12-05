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
  mediaBase64?: string[]; // For direct upload to Telegram (faster)
  mediaType?: 'image' | 'video' | 'carousel';
  platformFormats?: Record<string, string>;
}

// Track temporary files for cleanup after publishing
let temporaryMediaFiles: string[] = [];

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

export interface PlatformProgressUpdate {
  connectionId: string;
  platform: string;
  username: string;
  status: 'waiting' | 'uploading' | 'publishing' | 'success' | 'error';
  progress: number;
  message?: string;
}

export type ProgressCallback = (updates: PlatformProgressUpdate[]) => void;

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
          media_base64: content.mediaBase64, // For direct upload (Telegram)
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
 * Publie du contenu avec progression en temps réel
 * @param connectionIds - IDs des connexions vers lesquelles publier
 * @param content - Contenu à publier
 * @param onProgress - Callback pour la progression
 */
export async function publishWithProgress(
  connectionIds: string[],
  content: PublishContent,
  onProgress: ProgressCallback
): Promise<PublishResponse> {
  try {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return {
        success: false,
        message: 'Utilisateur non connecté',
        results: [],
      };
    }

    // Get connection details for progress display
    const { data: connections } = await supabase
      .from('social_connections')
      .select('id, platform, username')
      .in('id', connectionIds);

    interface ConnectionInfo {
      id: string;
      platform: string;
      username: string;
    }

    const connectionMap = new Map<string, { platform: string; username: string }>(
      ((connections || []) as ConnectionInfo[]).map(c => [c.id, { platform: c.platform, username: c.username }])
    );

    // Initialize progress for all platforms
    const progressState: PlatformProgressUpdate[] = connectionIds.map(id => {
      const conn = connectionMap.get(id);
      return {
        connectionId: id,
        platform: conn?.platform || 'unknown',
        username: conn?.username || 'unknown',
        status: 'waiting' as const,
        progress: 0,
      };
    });

    onProgress([...progressState]);

    // Validate tokens - update progress to uploading
    console.log('[PublishService] Validating tokens for', connectionIds.length, 'connections');

    progressState.forEach((p, i) => {
      progressState[i] = { ...p, status: 'uploading', progress: 10 };
    });
    onProgress([...progressState]);

    const tokenValidities = await ensureValidTokens(connectionIds);

    // Update progress after token validation
    progressState.forEach((p, i) => {
      const isValid = tokenValidities.get(p.connectionId);
      if (!isValid) {
        progressState[i] = { ...p, status: 'error', progress: 100, message: 'Token invalide' };
      } else {
        progressState[i] = { ...p, status: 'uploading', progress: 30 };
      }
    });
    onProgress([...progressState]);

    const validConnections = connectionIds.filter((id) => tokenValidities.get(id));
    const invalidConnections = connectionIds.filter((id) => !tokenValidities.get(id));

    if (validConnections.length === 0) {
      return {
        success: false,
        message: 'Aucune connexion avec un token valide',
        results: invalidConnections.map((id) => ({
          connectionId: id,
          platform: connectionMap.get(id)?.platform || 'unknown',
          username: connectionMap.get(id)?.username || 'unknown',
          success: false,
          error: 'Token invalide ou expiré',
        })),
      };
    }

    // Update valid connections to publishing status
    progressState.forEach((p, i) => {
      if (p.status !== 'error') {
        progressState[i] = { ...p, status: 'publishing', progress: 50 };
      }
    });
    onProgress([...progressState]);

    // Simulate gradual progress while waiting for API
    const progressInterval = setInterval(() => {
      let updated = false;
      progressState.forEach((p, i) => {
        if (p.status === 'publishing' && p.progress < 90) {
          progressState[i] = { ...p, progress: Math.min(p.progress + 5, 90) };
          updated = true;
        }
      });
      if (updated) {
        onProgress([...progressState]);
      }
    }, 300);

    // Call the Edge Function
    console.log('[PublishService] Publishing to', validConnections.length, 'connections');

    const { data, error } = await supabase.functions.invoke('publish-post', {
      body: {
        user_id: user.id,
        connection_ids: validConnections,
        content: {
          text: content.text,
          media_urls: content.mediaUrls,
          media_base64: content.mediaBase64, // For direct upload (Telegram)
          media_type: content.mediaType,
          platform_formats: content.platformFormats,
        },
      },
    });

    clearInterval(progressInterval);

    if (error) {
      console.error('[PublishService] Edge function error:', error);
      progressState.forEach((p, i) => {
        if (p.status !== 'error') {
          progressState[i] = { ...p, status: 'error', progress: 100, message: error.message };
        }
      });
      onProgress([...progressState]);

      return {
        success: false,
        message: `Erreur de publication: ${error.message}`,
        results: [],
      };
    }

    const response = data as PublishResponse;

    // Update progress based on results
    response.results.forEach((result) => {
      const idx = progressState.findIndex(p => p.connectionId === result.connectionId);
      if (idx !== -1) {
        progressState[idx] = {
          ...progressState[idx],
          status: result.success ? 'success' : 'error',
          progress: 100,
          message: result.success ? 'Publié avec succès' : result.error,
        };
      }
    });

    // Handle invalid connections
    invalidConnections.forEach((id) => {
      const idx = progressState.findIndex(p => p.connectionId === id);
      if (idx !== -1) {
        progressState[idx] = {
          ...progressState[idx],
          status: 'error',
          progress: 100,
          message: 'Token invalide - reconnexion nécessaire',
        };
      }
      response.results.push({
        connectionId: id,
        platform: connectionMap.get(id)?.platform || 'unknown',
        username: connectionMap.get(id)?.username || 'unknown',
        success: false,
        error: 'Token invalide - reconnexion nécessaire',
      });
    });

    onProgress([...progressState]);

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

/**
 * Enregistre un fichier temporaire pour nettoyage après publication
 * @param storagePath - Chemin du fichier dans Supabase Storage
 */
export function registerTemporaryFile(storagePath: string): void {
  if (storagePath && !storagePath.startsWith('data:') && !storagePath.startsWith('blob:')) {
    temporaryMediaFiles.push(storagePath);
    console.log('[PublishService] Registered temporary file for cleanup:', storagePath);
  }
}

/**
 * Nettoie les fichiers temporaires après publication
 * Supprime les fichiers du storage Supabase pour économiser de l'espace
 */
export async function cleanupTemporaryFiles(): Promise<{ deleted: number; errors: number }> {
  if (temporaryMediaFiles.length === 0) {
    return { deleted: 0, errors: 0 };
  }

  console.log('[PublishService] Cleaning up', temporaryMediaFiles.length, 'temporary files...');

  let deleted = 0;
  let errors = 0;

  // Extract storage paths from full URLs
  const storagePaths: string[] = [];
  for (const url of temporaryMediaFiles) {
    // URL format: https://xxx.supabase.co/storage/v1/object/public/media-files/images/xxx.jpg
    const match = url.match(/\/media-files\/(.+)$/);
    if (match) {
      storagePaths.push(match[1]);
    }
  }

  if (storagePaths.length > 0) {
    try {
      const { error } = await supabase.storage
        .from('media-files')
        .remove(storagePaths);

      if (error) {
        console.error('[PublishService] Error cleaning up files:', error);
        errors = storagePaths.length;
      } else {
        deleted = storagePaths.length;
        console.log('[PublishService] Successfully deleted', deleted, 'temporary files');
      }
    } catch (err) {
      console.error('[PublishService] Cleanup exception:', err);
      errors = storagePaths.length;
    }
  }

  // Clear the temporary files list
  temporaryMediaFiles = [];

  return { deleted, errors };
}

/**
 * Réinitialise la liste des fichiers temporaires
 */
export function clearTemporaryFilesList(): void {
  temporaryMediaFiles = [];
}

export default {
  publishToConnections,
  publishWithProgress,
  publishScheduledPost,
  getPendingScheduledPosts,
  processAllPendingPosts,
  cancelScheduledPost,
  reschedulePost,
  registerTemporaryFile,
  cleanupTemporaryFiles,
  clearTemporaryFilesList,
};

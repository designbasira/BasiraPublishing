/**
 * PostService - Service de gestion des publications programmées et brouillons
 */

import { getSupabaseClient } from '../api/supabaseClient';

import { createModuleLogger } from '../utils/logger';

const log = createModuleLogger('PostService');

// Types de formats disponibles par plateforme
export interface PlatformFormat {
  id: string;
  name: string;
  aspectRatio: string;
  width: number;
  height: number;
  description: string;
}

export const PLATFORM_FORMATS: Record<string, PlatformFormat[]> = {
  instagram: [
    { id: 'ig-square', name: 'Carré', aspectRatio: '1:1', width: 1080, height: 1080, description: 'Feed classique' },
    { id: 'ig-portrait', name: 'Portrait', aspectRatio: '4:5', width: 1080, height: 1350, description: 'Feed vertical' },
    { id: 'ig-landscape', name: 'Paysage', aspectRatio: '1.91:1', width: 1080, height: 566, description: 'Feed horizontal' },
    { id: 'ig-story', name: 'Story', aspectRatio: '9:16', width: 1080, height: 1920, description: 'Stories & Reels' },
  ],
  tiktok: [
    { id: 'tt-vertical', name: 'Vertical', aspectRatio: '9:16', width: 1080, height: 1920, description: 'Format TikTok standard' },
    { id: 'tt-square', name: 'Carré', aspectRatio: '1:1', width: 1080, height: 1080, description: 'Alternative carrée' },
  ],
  youtube: [
    { id: 'yt-landscape', name: 'Paysage', aspectRatio: '16:9', width: 1920, height: 1080, description: 'Vidéo standard' },
    { id: 'yt-shorts', name: 'Shorts', aspectRatio: '9:16', width: 1080, height: 1920, description: 'YouTube Shorts' },
  ],
  twitter: [
    { id: 'tw-landscape', name: 'Paysage', aspectRatio: '16:9', width: 1200, height: 675, description: 'Image standard' },
    { id: 'tw-square', name: 'Carré', aspectRatio: '1:1', width: 1200, height: 1200, description: 'Image carrée' },
  ],
  facebook: [
    { id: 'fb-landscape', name: 'Paysage', aspectRatio: '1.91:1', width: 1200, height: 628, description: 'Post link' },
    { id: 'fb-square', name: 'Carré', aspectRatio: '1:1', width: 1200, height: 1200, description: 'Post image' },
    { id: 'fb-story', name: 'Story', aspectRatio: '9:16', width: 1080, height: 1920, description: 'Facebook Stories' },
  ],
  linkedin: [
    { id: 'li-landscape', name: 'Paysage', aspectRatio: '1.91:1', width: 1200, height: 628, description: 'Post standard' },
    { id: 'li-square', name: 'Carré', aspectRatio: '1:1', width: 1200, height: 1200, description: 'Post carré' },
  ],
  pinterest: [
    { id: 'pin-standard', name: 'Standard', aspectRatio: '2:3', width: 1000, height: 1500, description: 'Pin optimal' },
    { id: 'pin-square', name: 'Carré', aspectRatio: '1:1', width: 1000, height: 1000, description: 'Pin carré' },
    { id: 'pin-long', name: 'Long', aspectRatio: '1:2.1', width: 1000, height: 2100, description: 'Pin infographie' },
  ],
  snapchat: [
    { id: 'snap-vertical', name: 'Vertical', aspectRatio: '9:16', width: 1080, height: 1920, description: 'Snap standard' },
  ],
  whatsapp: [
    { id: 'wa-square', name: 'Carré', aspectRatio: '1:1', width: 800, height: 800, description: 'Status' },
  ],
  threads: [
    { id: 'threads-square', name: 'Carré', aspectRatio: '1:1', width: 1080, height: 1080, description: 'Post standard' },
    { id: 'threads-portrait', name: 'Portrait', aspectRatio: '4:5', width: 1080, height: 1350, description: 'Post vertical' },
  ],
  reddit: [
    { id: 'reddit-landscape', name: 'Paysage', aspectRatio: '16:9', width: 1200, height: 675, description: 'Post image' },
  ],
  telegram: [
    { id: 'tg-any', name: 'Libre', aspectRatio: 'libre', width: 1280, height: 1280, description: 'Tout format' },
  ],
  // Generic format for all new platforms
  'facebook-messenger': [
    { id: 'msg-square', name: 'Carre', aspectRatio: '1:1', width: 1080, height: 1080, description: 'Message image' },
  ],
  viber: [
    { id: 'vb-square', name: 'Carre', aspectRatio: '1:1', width: 800, height: 800, description: 'Message' },
  ],
  imo: [
    { id: 'imo-square', name: 'Carre', aspectRatio: '1:1', width: 800, height: 800, description: 'Message' },
  ],
  ayoba: [
    { id: 'ayoba-square', name: 'Carre', aspectRatio: '1:1', width: 800, height: 800, description: 'Post' },
  ],
  eskimi: [
    { id: 'esk-square', name: 'Carre', aspectRatio: '1:1', width: 800, height: 800, description: 'Post' },
  ],
  nairaland: [
    { id: 'nl-landscape', name: 'Paysage', aspectRatio: '16:9', width: 1200, height: 675, description: 'Post forum' },
  ],
  'tiktok-lite': [
    { id: 'ttl-vertical', name: 'Vertical', aspectRatio: '9:16', width: 1080, height: 1920, description: 'Video' },
  ],
  discord: [
    { id: 'dc-any', name: 'Libre', aspectRatio: 'libre', width: 1280, height: 1280, description: 'Tout format' },
  ],
  twitch: [
    { id: 'tw-landscape', name: 'Paysage', aspectRatio: '16:9', width: 1920, height: 1080, description: 'Stream' },
  ],
  tumblr: [
    { id: 'tmb-square', name: 'Carre', aspectRatio: '1:1', width: 1080, height: 1080, description: 'Post' },
    { id: 'tmb-landscape', name: 'Paysage', aspectRatio: '16:9', width: 1280, height: 720, description: 'Post large' },
  ],
  bereal: [
    { id: 'br-square', name: 'Carre', aspectRatio: '1:1', width: 1080, height: 1080, description: 'BeReal' },
  ],
  nextdoor: [
    { id: 'nd-landscape', name: 'Paysage', aspectRatio: '16:9', width: 1200, height: 675, description: 'Post' },
  ],
  quora: [
    { id: 'qr-landscape', name: 'Paysage', aspectRatio: '16:9', width: 1200, height: 675, description: 'Reponse' },
  ],
  patreon: [
    { id: 'pt-landscape', name: 'Paysage', aspectRatio: '16:9', width: 1600, height: 900, description: 'Post' },
  ],
  substack: [
    { id: 'ss-landscape', name: 'Paysage', aspectRatio: '16:9', width: 1456, height: 816, description: 'Article' },
  ],
  bluesky: [
    { id: 'bs-square', name: 'Carre', aspectRatio: '1:1', width: 1000, height: 1000, description: 'Post' },
  ],
  mastodon: [
    { id: 'mst-square', name: 'Carre', aspectRatio: '1:1', width: 1080, height: 1080, description: 'Toot' },
  ],
  'truth-social': [
    { id: 'ts-landscape', name: 'Paysage', aspectRatio: '16:9', width: 1200, height: 675, description: 'Truth' },
  ],
  clubhouse: [
    { id: 'ch-square', name: 'Carre', aspectRatio: '1:1', width: 800, height: 800, description: 'Room cover' },
  ],
  kwai: [
    { id: 'kw-vertical', name: 'Vertical', aspectRatio: '9:16', width: 1080, height: 1920, description: 'Video' },
  ],
  likee: [
    { id: 'lk-vertical', name: 'Vertical', aspectRatio: '9:16', width: 1080, height: 1920, description: 'Video' },
  ],
  vkontakte: [
    { id: 'vk-square', name: 'Carre', aspectRatio: '1:1', width: 1080, height: 1080, description: 'Post' },
    { id: 'vk-landscape', name: 'Paysage', aspectRatio: '16:9', width: 1200, height: 675, description: 'Post large' },
  ],
  odnoklassniki: [
    { id: 'ok-square', name: 'Carre', aspectRatio: '1:1', width: 1080, height: 1080, description: 'Post' },
  ],
  tenten: [
    { id: 'tt-square', name: 'Carre', aspectRatio: '1:1', width: 800, height: 800, description: 'Audio' },
  ],
  jodel: [
    { id: 'jd-square', name: 'Carre', aspectRatio: '1:1', width: 800, height: 800, description: 'Jodel' },
  ],
  wechat: [
    { id: 'wc-square', name: 'Carre', aspectRatio: '1:1', width: 1080, height: 1080, description: 'Moment' },
  ],
  qq: [
    { id: 'qq-square', name: 'Carre', aspectRatio: '1:1', width: 1080, height: 1080, description: 'Post' },
  ],
  qzone: [
    { id: 'qz-square', name: 'Carre', aspectRatio: '1:1', width: 1080, height: 1080, description: 'Post' },
  ],
  'sina-weibo': [
    { id: 'wb-square', name: 'Carre', aspectRatio: '1:1', width: 1080, height: 1080, description: 'Weibo' },
  ],
  douyin: [
    { id: 'dy-vertical', name: 'Vertical', aspectRatio: '9:16', width: 1080, height: 1920, description: 'Video' },
  ],
  xiaohongshu: [
    { id: 'xhs-portrait', name: 'Portrait', aspectRatio: '3:4', width: 1080, height: 1440, description: 'Note' },
  ],
  bilibili: [
    { id: 'bl-landscape', name: 'Paysage', aspectRatio: '16:9', width: 1920, height: 1080, description: 'Video' },
  ],
  line: [
    { id: 'ln-square', name: 'Carre', aspectRatio: '1:1', width: 800, height: 800, description: 'Timeline' },
  ],
  kakaotalk: [
    { id: 'kt-square', name: 'Carre', aspectRatio: '1:1', width: 800, height: 800, description: 'Message' },
  ],
  kakaostory: [
    { id: 'ks-square', name: 'Carre', aspectRatio: '1:1', width: 1080, height: 1080, description: 'Story' },
  ],
  zalo: [
    { id: 'zl-square', name: 'Carre', aspectRatio: '1:1', width: 800, height: 800, description: 'Message' },
  ],
  'naver-band': [
    { id: 'nb-square', name: 'Carre', aspectRatio: '1:1', width: 1080, height: 1080, description: 'Post' },
  ],
  sharechat: [
    { id: 'sc-square', name: 'Carre', aspectRatio: '1:1', width: 1080, height: 1080, description: 'Post' },
  ],
  moj: [
    { id: 'mj-vertical', name: 'Vertical', aspectRatio: '9:16', width: 1080, height: 1920, description: 'Video' },
  ],
  chingari: [
    { id: 'cg-vertical', name: 'Vertical', aspectRatio: '9:16', width: 1080, height: 1920, description: 'Video' },
  ],
};

// Interface pour une publication programmée
export interface ScheduledPost {
  id?: string;
  user_id: string;
  content: string;
  account_ids: string[];
  platform_formats: Record<string, string>; // accountId -> formatId
  media_type: 'none' | 'image' | 'video' | 'carousel';
  image_urls?: string[];
  video_url?: string;
  scheduled_at: string;
  status: 'scheduled' | 'publishing' | 'published' | 'failed' | 'cancelled';
  publish_results?: Record<string, { success: boolean; message: string }>;
  error_message?: string;
  recurrence_rule?: any; // JSONB - RecurrenceRule
  parent_post_id?: string; // UUID of parent post for recurring series
  timezone?: string; // User timezone (e.g., 'Europe/Paris')
  batch_id?: string; // UUID for batch operations
  created_at?: string;
  updated_at?: string;
}

// Interface pour un brouillon
export interface Draft {
  id?: string;
  user_id: string;
  name: string;
  content: string;
  account_ids: string[];
  platform_formats: Record<string, string>;
  media_type: 'none' | 'image' | 'video' | 'carousel';
  image_urls?: string[];
  video_url?: string;
  scheduled_date?: string;
  scheduled_time?: string;
  created_at?: string;
  updated_at?: string;
}

class PostServiceClass {
  // ============================================
  // Publications Programmées
  // ============================================

  /**
   * Créer une publication programmée
   */
  async createScheduledPost(post: Omit<ScheduledPost, 'id' | 'created_at' | 'updated_at'>): Promise<ScheduledPost | null> {
    try {
      const supabase = getSupabaseClient();

      const { data, error } = await supabase
        .from('scheduled_posts')
        .insert({
          user_id: post.user_id,
          content: post.content,
          account_ids: post.account_ids,
          platform_formats: post.platform_formats,
          media_type: post.media_type,
          image_urls: post.image_urls || [],
          video_url: post.video_url || null,
          scheduled_at: post.scheduled_at,
          status: post.status,
        })
        .select()
        .single();

      if (error) {
        log.error('Error creating scheduled post:', error);
        // Fallback localStorage
        return this.saveScheduledPostLocally(post);
      }

      return data;
    } catch (error) {
      log.error('Error in createScheduledPost:', error);
      return this.saveScheduledPostLocally(post);
    }
  }

  /**
   * Sauvegarder localement une publication programmée (fallback)
   */
  private saveScheduledPostLocally(post: Omit<ScheduledPost, 'id' | 'created_at' | 'updated_at'>): ScheduledPost {
    const localPost: ScheduledPost = {
      ...post,
      id: `local_${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const scheduled = JSON.parse(localStorage.getItem('scheduled_posts') || '[]');
    scheduled.push(localPost);
    localStorage.setItem('scheduled_posts', JSON.stringify(scheduled));

    return localPost;
  }

  /**
   * Récupérer les publications programmées d'un utilisateur
   */
  async getScheduledPosts(userId: string, status?: string): Promise<ScheduledPost[]> {
    try {
      const supabase = getSupabaseClient();

      let query = supabase
        .from('scheduled_posts')
        .select('*')
        .eq('user_id', userId)
        .order('scheduled_at', { ascending: true });

      if (status) {
        query = query.eq('status', status);
      }

      const { data, error } = await query;

      if (error) {
        log.error('Error fetching scheduled posts:', error);
        return this.getLocalScheduledPosts(userId, status);
      }

      // Combiner avec les posts locaux
      const localPosts = this.getLocalScheduledPosts(userId, status);
      return [...(data || []), ...localPosts];
    } catch (error) {
      log.error('Error in getScheduledPosts:', error);
      return this.getLocalScheduledPosts(userId, status);
    }
  }

  /**
   * Récupérer les publications programmées locales
   */
  private getLocalScheduledPosts(userId: string, status?: string): ScheduledPost[] {
    const scheduled = JSON.parse(localStorage.getItem('scheduled_posts') || '[]');
    return scheduled.filter((p: ScheduledPost) => {
      if (p.user_id !== userId) return false;
      if (status && p.status !== status) return false;
      return true;
    });
  }

  /**
   * Mettre à jour le statut d'une publication programmée
   */
  async updateScheduledPostStatus(
    postId: string,
    status: ScheduledPost['status'],
    publishResults?: Record<string, { success: boolean; message: string }>,
    errorMessage?: string
  ): Promise<boolean> {
    try {
      // Si c'est un post local
      if (postId.startsWith('local_')) {
        const scheduled = JSON.parse(localStorage.getItem('scheduled_posts') || '[]');
        const index = scheduled.findIndex((p: ScheduledPost) => p.id === postId);
        if (index !== -1) {
          scheduled[index].status = status;
          if (publishResults) scheduled[index].publish_results = publishResults;
          if (errorMessage) scheduled[index].error_message = errorMessage;
          scheduled[index].updated_at = new Date().toISOString();
          localStorage.setItem('scheduled_posts', JSON.stringify(scheduled));
        }
        return true;
      }

      const supabase = getSupabaseClient();
      const updateData: any = { status };
      if (publishResults) updateData.publish_results = publishResults;
      if (errorMessage) updateData.error_message = errorMessage;

      const { error } = await supabase
        .from('scheduled_posts')
        .update(updateData)
        .eq('id', postId);

      return !error;
    } catch (error) {
      log.error('Error updating scheduled post status:', error);
      return false;
    }
  }

  /**
   * Annuler une publication programmée
   */
  async cancelScheduledPost(postId: string): Promise<boolean> {
    return this.updateScheduledPostStatus(postId, 'cancelled');
  }

  /**
   * Supprimer une publication programmée
   */
  async deleteScheduledPost(postId: string): Promise<boolean> {
    try {
      if (postId.startsWith('local_')) {
        const scheduled = JSON.parse(localStorage.getItem('scheduled_posts') || '[]');
        const filtered = scheduled.filter((p: ScheduledPost) => p.id !== postId);
        localStorage.setItem('scheduled_posts', JSON.stringify(filtered));
        return true;
      }

      const supabase = getSupabaseClient();
      const { error } = await supabase
        .from('scheduled_posts')
        .delete()
        .eq('id', postId);

      return !error;
    } catch (error) {
      log.error('Error deleting scheduled post:', error);
      return false;
    }
  }

  // ============================================
  // Brouillons
  // ============================================

  /**
   * Créer un brouillon
   */
  async createDraft(draft: Omit<Draft, 'id' | 'created_at' | 'updated_at'>): Promise<Draft | null> {
    try {
      const supabase = getSupabaseClient();

      const { data, error } = await supabase
        .from('drafts')
        .insert({
          user_id: draft.user_id,
          name: draft.name,
          content: draft.content,
          account_ids: draft.account_ids || [],
          platform_formats: draft.platform_formats || {},
          media_type: draft.media_type,
          image_urls: draft.image_urls || [],
          video_url: draft.video_url || null,
          scheduled_date: draft.scheduled_date || null,
          scheduled_time: draft.scheduled_time || null,
        })
        .select()
        .single();

      if (error) {
        log.error('Error creating draft:', error);
        return this.saveDraftLocally(draft);
      }

      return data;
    } catch (error) {
      log.error('Error in createDraft:', error);
      return this.saveDraftLocally(draft);
    }
  }

  /**
   * Sauvegarder un brouillon localement (fallback)
   */
  private saveDraftLocally(draft: Omit<Draft, 'id' | 'created_at' | 'updated_at'>): Draft {
    const localDraft: Draft = {
      ...draft,
      id: `local_${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const drafts = JSON.parse(localStorage.getItem('drafts') || '[]');
    drafts.push(localDraft);
    localStorage.setItem('drafts', JSON.stringify(drafts));

    return localDraft;
  }

  /**
   * Récupérer les brouillons d'un utilisateur
   */
  async getDrafts(userId: string): Promise<Draft[]> {
    try {
      const supabase = getSupabaseClient();

      const { data, error } = await supabase
        .from('drafts')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });

      if (error) {
        log.error('Error fetching drafts:', error);
        return this.getLocalDrafts(userId);
      }

      // Combiner avec les brouillons locaux
      const localDrafts = this.getLocalDrafts(userId);
      return [...(data || []), ...localDrafts];
    } catch (error) {
      log.error('Error in getDrafts:', error);
      return this.getLocalDrafts(userId);
    }
  }

  /**
   * Récupérer les brouillons locaux
   */
  private getLocalDrafts(userId: string): Draft[] {
    const drafts = JSON.parse(localStorage.getItem('drafts') || '[]');
    return drafts.filter((d: Draft) => d.user_id === userId);
  }

  /**
   * Mettre à jour un brouillon
   */
  async updateDraft(draftId: string, updates: Partial<Draft>): Promise<boolean> {
    try {
      if (draftId.startsWith('local_')) {
        const drafts = JSON.parse(localStorage.getItem('drafts') || '[]');
        const index = drafts.findIndex((d: Draft) => d.id === draftId);
        if (index !== -1) {
          drafts[index] = { ...drafts[index], ...updates, updated_at: new Date().toISOString() };
          localStorage.setItem('drafts', JSON.stringify(drafts));
        }
        return true;
      }

      const supabase = getSupabaseClient();
      const { error } = await supabase
        .from('drafts')
        .update(updates)
        .eq('id', draftId);

      return !error;
    } catch (error) {
      log.error('Error updating draft:', error);
      return false;
    }
  }

  /**
   * Supprimer un brouillon
   */
  async deleteDraft(draftId: string): Promise<boolean> {
    try {
      if (draftId.startsWith('local_')) {
        const drafts = JSON.parse(localStorage.getItem('drafts') || '[]');
        const filtered = drafts.filter((d: Draft) => d.id !== draftId);
        localStorage.setItem('drafts', JSON.stringify(filtered));
        return true;
      }

      const supabase = getSupabaseClient();
      const { error } = await supabase
        .from('drafts')
        .delete()
        .eq('id', draftId);

      return !error;
    } catch (error) {
      log.error('Error deleting draft:', error);
      return false;
    }
  }

  /**
   * Obtenir le format par défaut pour une plateforme
   */
  getDefaultFormat(platform: string): string {
    const formats = PLATFORM_FORMATS[platform.toLowerCase()];
    if (formats && formats.length > 0) {
      return formats[0].id;
    }
    return '';
  }

  /**
   * Obtenir les formats disponibles pour une plateforme
   */
  getFormatsForPlatform(platform: string): PlatformFormat[] {
    return PLATFORM_FORMATS[platform.toLowerCase()] || [];
  }

  /**
   * Obtenir les statistiques de planification pour un utilisateur
   */
  async getScheduleStats(userId: string): Promise<{
    total: number;
    thisWeek: number;
    thisMonth: number;
    recurring: number;
    batches: number;
  }> {
    try {
      const supabase = getSupabaseClient();
      const now = new Date();
      const oneWeekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      const oneMonthLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

      // Récupérer tous les posts planifiés (scheduled)
      const { data: allPosts, error: allError } = await supabase
        .from('scheduled_posts')
        .select('id, scheduled_at, recurrence_rule, parent_post_id, batch_id')
        .eq('user_id', userId)
        .eq('status', 'scheduled')
        .gte('scheduled_at', now.toISOString());

      if (allError) {
        log.error('Error fetching schedule stats:', allError);
        return { total: 0, thisWeek: 0, thisMonth: 0, recurring: 0, batches: 0 };
      }

      const posts = allPosts || [];

      // Calculer les statistiques
      const total = posts.length;

      const thisWeek = posts.filter(p => {
        const scheduledDate = new Date(p.scheduled_at);
        return scheduledDate <= oneWeekLater;
      }).length;

      const thisMonth = posts.filter(p => {
        const scheduledDate = new Date(p.scheduled_at);
        return scheduledDate <= oneMonthLater;
      }).length;

      // Compter les séries récurrentes uniques (posts parent uniquement)
      const recurringParents = new Set(
        posts
          .filter(p => p.recurrence_rule && !p.parent_post_id)
          .map(p => p.id)
      );
      const recurring = recurringParents.size;

      // Compter les batches uniques
      const uniqueBatches = new Set(
        posts
          .filter(p => p.batch_id)
          .map(p => p.batch_id)
      );
      const batches = uniqueBatches.size;

      return { total, thisWeek, thisMonth, recurring, batches };
    } catch (error) {
      log.error('Error in getScheduleStats:', error);
      return { total: 0, thisWeek: 0, thisMonth: 0, recurring: 0, batches: 0 };
    }
  }
}

export const PostService = new PostServiceClass();

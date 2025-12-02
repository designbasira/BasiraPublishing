/**
 * CalendarService - Service de gestion du calendrier des publications
 *
 * CAL-001 à CAL-004: Gestion complète du calendrier
 *
 * Ce service gère:
 * - Récupération des publications programmées par période
 * - Reprogrammation via drag & drop
 * - Créneaux horaires optimaux par plateforme
 * - Récurrence des publications
 */

import { supabase } from '../../lib/supabase';
import { createModuleLogger } from '../../utils/logger';

const log = createModuleLogger('CalendarService');

// ============================================================================
// Types
// ============================================================================

export interface ScheduledPost {
  id: string;
  userId: string;
  content: string;
  accountIds: string[];
  platformFormats: Record<string, string>;
  mediaType: 'none' | 'image' | 'video' | 'carousel';
  imageUrls: string[];
  videoUrl?: string;
  scheduledAt: Date;
  status: 'scheduled' | 'publishing' | 'published' | 'failed' | 'cancelled';
  publishResults?: Record<string, unknown>;
  errorMessage?: string;
  recurrenceRule?: RecurrenceRule;
  createdAt: Date;
  updatedAt: Date;
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay: boolean;
  post: ScheduledPost;
  color: string;
  platforms: string[];
}

export interface RecurrenceRule {
  frequency: 'daily' | 'weekly' | 'monthly';
  interval: number; // ex: tous les 2 jours
  daysOfWeek?: number[]; // 0-6 pour weekly
  dayOfMonth?: number; // 1-31 pour monthly
  endDate?: Date;
  count?: number; // nombre d'occurrences
}

export interface OptimalTimeSlot {
  platform: string;
  dayOfWeek: number; // 0-6
  hour: number; // 0-23
  score: number; // 0-100 (engagement score)
  audiencePercentage: number;
}

// Créneaux optimaux par plateforme basés sur les études de marché
export const OPTIMAL_TIME_SLOTS: Record<string, OptimalTimeSlot[]> = {
  instagram: [
    { platform: 'instagram', dayOfWeek: 1, hour: 11, score: 95, audiencePercentage: 78 },
    { platform: 'instagram', dayOfWeek: 1, hour: 14, score: 90, audiencePercentage: 72 },
    { platform: 'instagram', dayOfWeek: 3, hour: 11, score: 92, audiencePercentage: 75 },
    { platform: 'instagram', dayOfWeek: 5, hour: 10, score: 88, audiencePercentage: 70 },
    { platform: 'instagram', dayOfWeek: 6, hour: 9, score: 85, audiencePercentage: 68 },
  ],
  facebook: [
    { platform: 'facebook', dayOfWeek: 1, hour: 9, score: 90, audiencePercentage: 75 },
    { platform: 'facebook', dayOfWeek: 2, hour: 13, score: 88, audiencePercentage: 72 },
    { platform: 'facebook', dayOfWeek: 3, hour: 9, score: 92, audiencePercentage: 78 },
    { platform: 'facebook', dayOfWeek: 4, hour: 13, score: 85, audiencePercentage: 70 },
    { platform: 'facebook', dayOfWeek: 5, hour: 9, score: 87, audiencePercentage: 71 },
  ],
  twitter: [
    { platform: 'twitter', dayOfWeek: 1, hour: 8, score: 88, audiencePercentage: 70 },
    { platform: 'twitter', dayOfWeek: 2, hour: 12, score: 92, audiencePercentage: 76 },
    { platform: 'twitter', dayOfWeek: 3, hour: 9, score: 90, audiencePercentage: 74 },
    { platform: 'twitter', dayOfWeek: 4, hour: 12, score: 89, audiencePercentage: 73 },
    { platform: 'twitter', dayOfWeek: 5, hour: 9, score: 85, audiencePercentage: 68 },
  ],
  linkedin: [
    { platform: 'linkedin', dayOfWeek: 2, hour: 10, score: 95, audiencePercentage: 82 },
    { platform: 'linkedin', dayOfWeek: 3, hour: 10, score: 93, audiencePercentage: 80 },
    { platform: 'linkedin', dayOfWeek: 4, hour: 10, score: 90, audiencePercentage: 76 },
    { platform: 'linkedin', dayOfWeek: 2, hour: 12, score: 88, audiencePercentage: 74 },
    { platform: 'linkedin', dayOfWeek: 3, hour: 8, score: 85, audiencePercentage: 70 },
  ],
  tiktok: [
    { platform: 'tiktok', dayOfWeek: 2, hour: 19, score: 95, audiencePercentage: 85 },
    { platform: 'tiktok', dayOfWeek: 4, hour: 19, score: 93, audiencePercentage: 82 },
    { platform: 'tiktok', dayOfWeek: 5, hour: 15, score: 90, audiencePercentage: 78 },
    { platform: 'tiktok', dayOfWeek: 6, hour: 12, score: 88, audiencePercentage: 75 },
    { platform: 'tiktok', dayOfWeek: 0, hour: 15, score: 85, audiencePercentage: 72 },
  ],
  youtube: [
    { platform: 'youtube', dayOfWeek: 4, hour: 14, score: 92, audiencePercentage: 78 },
    { platform: 'youtube', dayOfWeek: 5, hour: 15, score: 95, audiencePercentage: 82 },
    { platform: 'youtube', dayOfWeek: 6, hour: 11, score: 90, audiencePercentage: 76 },
    { platform: 'youtube', dayOfWeek: 0, hour: 11, score: 88, audiencePercentage: 74 },
    { platform: 'youtube', dayOfWeek: 3, hour: 14, score: 85, audiencePercentage: 70 },
  ],
  pinterest: [
    { platform: 'pinterest', dayOfWeek: 6, hour: 20, score: 95, audiencePercentage: 80 },
    { platform: 'pinterest', dayOfWeek: 0, hour: 20, score: 93, audiencePercentage: 78 },
    { platform: 'pinterest', dayOfWeek: 5, hour: 15, score: 88, audiencePercentage: 72 },
    { platform: 'pinterest', dayOfWeek: 1, hour: 21, score: 85, audiencePercentage: 70 },
    { platform: 'pinterest', dayOfWeek: 2, hour: 14, score: 82, audiencePercentage: 68 },
  ],
};

// Couleurs par statut
export const STATUS_COLORS: Record<string, string> = {
  scheduled: '#3B82F6', // blue
  publishing: '#F59E0B', // amber
  published: '#10B981', // green
  failed: '#EF4444', // red
  cancelled: '#6B7280', // gray
};

// ============================================================================
// Service
// ============================================================================

class CalendarServiceClass {
  /**
   * Récupère les publications programmées pour une période
   */
  async getScheduledPosts(
    startDate: Date,
    endDate: Date,
    status?: string[]
  ): Promise<ScheduledPost[]> {
    try {
      let query = supabase
        .from('scheduled_posts')
        .select('*')
        .gte('scheduled_at', startDate.toISOString())
        .lte('scheduled_at', endDate.toISOString())
        .order('scheduled_at', { ascending: true });

      if (status && status.length > 0) {
        query = query.in('status', status);
      }

      const { data, error } = await query;

      if (error) {
        log.error('Error fetching scheduled posts', error);
        return [];
      }

      return data.map(this.mapDbToScheduledPost);
    } catch (error) {
      log.error('Error in getScheduledPosts', error);
      return [];
    }
  }

  /**
   * Convertit les posts en événements de calendrier
   */
  postsToCalendarEvents(posts: ScheduledPost[]): CalendarEvent[] {
    return posts.map((post) => {
      const platforms = post.accountIds.map((id) => {
        // Extraire la plateforme de l'ID si possible
        return id.split('_')[0] || 'unknown';
      });

      return {
        id: post.id,
        title: post.content.substring(0, 50) + (post.content.length > 50 ? '...' : ''),
        start: post.scheduledAt,
        end: new Date(post.scheduledAt.getTime() + 30 * 60 * 1000), // 30 min par défaut
        allDay: false,
        post,
        color: STATUS_COLORS[post.status] || STATUS_COLORS.scheduled,
        platforms,
      };
    });
  }

  /**
   * Reprogramme une publication (drag & drop)
   */
  async reschedulePost(postId: string, newDate: Date): Promise<boolean> {
    try {
      // Vérifier que la nouvelle date est dans le futur
      if (newDate <= new Date()) {
        log.warn('Cannot reschedule to a past date');
        return false;
      }

      const { error } = await supabase
        .from('scheduled_posts')
        .update({
          scheduled_at: newDate.toISOString(),
          status: 'scheduled', // Réinitialiser le statut si échec précédent
        })
        .eq('id', postId)
        .eq('status', 'scheduled'); // Seulement si pas encore publié

      if (error) {
        log.error('Error rescheduling post', error);
        return false;
      }

      log.info('Post rescheduled', { postId, newDate });
      return true;
    } catch (error) {
      log.error('Error in reschedulePost', error);
      return false;
    }
  }

  /**
   * Annule une publication programmée
   */
  async cancelPost(postId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('scheduled_posts')
        .update({ status: 'cancelled' })
        .eq('id', postId)
        .in('status', ['scheduled', 'failed']);

      if (error) {
        log.error('Error cancelling post', error);
        return false;
      }

      return true;
    } catch (error) {
      log.error('Error in cancelPost', error);
      return false;
    }
  }

  /**
   * Obtient les créneaux optimaux pour une plateforme
   */
  getOptimalTimeSlots(platform: string): OptimalTimeSlot[] {
    return OPTIMAL_TIME_SLOTS[platform.toLowerCase()] || [];
  }

  /**
   * Obtient les créneaux optimaux pour plusieurs plateformes
   */
  getOptimalTimeSlotsForPlatforms(platforms: string[]): OptimalTimeSlot[] {
    const allSlots: OptimalTimeSlot[] = [];

    for (const platform of platforms) {
      const slots = this.getOptimalTimeSlots(platform);
      allSlots.push(...slots);
    }

    // Trier par score décroissant
    return allSlots.sort((a, b) => b.score - a.score);
  }

  /**
   * Suggère le meilleur créneau pour un jour donné
   */
  suggestBestTimeForDay(
    platforms: string[],
    dayOfWeek: number
  ): { hour: number; score: number } | null {
    const slots = this.getOptimalTimeSlotsForPlatforms(platforms)
      .filter((slot) => slot.dayOfWeek === dayOfWeek);

    if (slots.length === 0) {
      // Retourner un créneau par défaut
      return { hour: 12, score: 50 };
    }

    // Calculer la moyenne pondérée des heures
    const totalScore = slots.reduce((sum, slot) => sum + slot.score, 0);
    const weightedHour = slots.reduce(
      (sum, slot) => sum + slot.hour * (slot.score / totalScore),
      0
    );

    return {
      hour: Math.round(weightedHour),
      score: Math.round(totalScore / slots.length),
    };
  }

  /**
   * Génère les prochaines dates selon une règle de récurrence
   */
  generateRecurrenceDates(
    startDate: Date,
    rule: RecurrenceRule,
    maxDates: number = 52
  ): Date[] {
    const dates: Date[] = [];
    let currentDate = new Date(startDate);
    let count = 0;

    while (count < maxDates) {
      // Vérifier la date de fin
      if (rule.endDate && currentDate > rule.endDate) {
        break;
      }

      // Vérifier le nombre d'occurrences
      if (rule.count && count >= rule.count) {
        break;
      }

      // Ajouter la date si elle correspond aux critères
      let shouldAdd = true;

      if (rule.frequency === 'weekly' && rule.daysOfWeek) {
        shouldAdd = rule.daysOfWeek.includes(currentDate.getDay());
      }

      if (rule.frequency === 'monthly' && rule.dayOfMonth) {
        shouldAdd = currentDate.getDate() === rule.dayOfMonth;
      }

      if (shouldAdd && currentDate > new Date()) {
        dates.push(new Date(currentDate));
        count++;
      }

      // Avancer à la prochaine date
      switch (rule.frequency) {
        case 'daily':
          currentDate.setDate(currentDate.getDate() + rule.interval);
          break;
        case 'weekly':
          currentDate.setDate(currentDate.getDate() + 1);
          // Si on a parcouru une semaine, ajouter l'intervalle
          if (currentDate.getDay() === 0) {
            currentDate.setDate(currentDate.getDate() + (rule.interval - 1) * 7);
          }
          break;
        case 'monthly':
          currentDate.setMonth(currentDate.getMonth() + rule.interval);
          break;
      }
    }

    return dates;
  }

  /**
   * Crée des publications récurrentes
   */
  async createRecurringPosts(
    basePost: Omit<ScheduledPost, 'id' | 'createdAt' | 'updatedAt' | 'status'>,
    rule: RecurrenceRule
  ): Promise<string[]> {
    try {
      const dates = this.generateRecurrenceDates(basePost.scheduledAt, rule);
      const createdIds: string[] = [];

      for (const date of dates) {
        const { data, error } = await supabase
          .from('scheduled_posts')
          .insert({
            user_id: basePost.userId,
            content: basePost.content,
            account_ids: basePost.accountIds,
            platform_formats: basePost.platformFormats,
            media_type: basePost.mediaType,
            image_urls: basePost.imageUrls,
            video_url: basePost.videoUrl,
            scheduled_at: date.toISOString(),
            status: 'scheduled',
          })
          .select('id')
          .single();

        if (!error && data) {
          createdIds.push(data.id);
        }
      }

      log.info('Created recurring posts', { count: createdIds.length });
      return createdIds;
    } catch (error) {
      log.error('Error creating recurring posts', error);
      return [];
    }
  }

  /**
   * Obtient les statistiques du calendrier
   */
  async getCalendarStats(
    startDate: Date,
    endDate: Date
  ): Promise<{
    total: number;
    scheduled: number;
    published: number;
    failed: number;
    cancelled: number;
    byDay: Record<string, number>;
    byPlatform: Record<string, number>;
  }> {
    try {
      const posts = await this.getScheduledPosts(startDate, endDate);

      const stats = {
        total: posts.length,
        scheduled: 0,
        published: 0,
        failed: 0,
        cancelled: 0,
        byDay: {} as Record<string, number>,
        byPlatform: {} as Record<string, number>,
      };

      for (const post of posts) {
        // Par statut
        stats[post.status as keyof typeof stats]++;

        // Par jour
        const dayKey = post.scheduledAt.toISOString().split('T')[0];
        stats.byDay[dayKey] = (stats.byDay[dayKey] || 0) + 1;

        // Par plateforme
        for (const accountId of post.accountIds) {
          const platform = accountId.split('_')[0] || 'unknown';
          stats.byPlatform[platform] = (stats.byPlatform[platform] || 0) + 1;
        }
      }

      return stats;
    } catch (error) {
      log.error('Error getting calendar stats', error);
      return {
        total: 0,
        scheduled: 0,
        published: 0,
        failed: 0,
        cancelled: 0,
        byDay: {},
        byPlatform: {},
      };
    }
  }

  /**
   * Obtient les jours avec des publications
   */
  async getDaysWithPosts(month: number, year: number): Promise<number[]> {
    try {
      const startDate = new Date(year, month, 1);
      const endDate = new Date(year, month + 1, 0);

      const posts = await this.getScheduledPosts(startDate, endDate);

      const days = new Set<number>();
      for (const post of posts) {
        days.add(post.scheduledAt.getDate());
      }

      return Array.from(days).sort((a, b) => a - b);
    } catch (error) {
      log.error('Error getting days with posts', error);
      return [];
    }
  }

  // ============================================================================
  // Helpers privés
  // ============================================================================

  private mapDbToScheduledPost(data: Record<string, unknown>): ScheduledPost {
    return {
      id: data.id as string,
      userId: data.user_id as string,
      content: data.content as string,
      accountIds: (data.account_ids as string[]) || [],
      platformFormats: (data.platform_formats as Record<string, string>) || {},
      mediaType: (data.media_type as ScheduledPost['mediaType']) || 'none',
      imageUrls: (data.image_urls as string[]) || [],
      videoUrl: data.video_url as string | undefined,
      scheduledAt: new Date(data.scheduled_at as string),
      status: (data.status as ScheduledPost['status']) || 'scheduled',
      publishResults: data.publish_results as Record<string, unknown> | undefined,
      errorMessage: data.error_message as string | undefined,
      recurrenceRule: data.recurrence_rule as RecurrenceRule | undefined,
      createdAt: new Date(data.created_at as string),
      updatedAt: new Date(data.updated_at as string),
    };
  }
}

export const CalendarService = new CalendarServiceClass();
export default CalendarService;

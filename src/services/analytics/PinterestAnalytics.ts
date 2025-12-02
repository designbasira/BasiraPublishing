/**
 * Pinterest Analytics Service
 * Récupère les métriques et insights depuis l'API Pinterest v5
 */

import { logger } from '../../utils/logger';

export interface PinterestUserInsights {
  username: string;
  accountType: string;
  profileImage?: string;
  websiteUrl?: string;
  followerCount: number;
  followingCount: number;
  monthlyViews: number;
  pinCount: number;
  boardCount: number;
}

export interface PinterestPinMetrics {
  id: string;
  title?: string;
  description?: string;
  link?: string;
  mediaType: 'image' | 'video' | 'multiple_images';
  imageUrl: string;
  createdAt: string;
  saveCount: number;
  commentCount: number;
  impressionCount: number;
  clickCount: number;
  engagement: number;
  boardId?: string;
}

export interface PinterestBoardMetrics {
  id: string;
  name: string;
  description?: string;
  pinCount: number;
  followerCount: number;
  privacy: string;
}

export interface PinterestDailyInsights {
  date: string;
  impressions: number;
  saves: number;
  clicks: number;
  closeups: number;
  engagement: number;
}

export class PinterestAnalytics {
  private readonly baseUrl = 'https://api.pinterest.com/v5';

  /**
   * Récupère les informations du profil Pinterest
   */
  async getUserInsights(accessToken: string): Promise<PinterestUserInsights | null> {
    try {
      logger.info('[PinterestAnalytics] Fetching user info');

      const response = await fetch(`${this.baseUrl}/user_account`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        logger.error('[PinterestAnalytics] User info error:', error);
        return null;
      }

      const userData = await response.json();

      // Récupérer les statistiques additionnelles
      let monthlyViews = 0;
      try {
        const analyticsResponse = await fetch(
          `${this.baseUrl}/user_account/analytics?start_date=${this.getDateString(30)}&end_date=${this.getDateString(0)}&metric_types=IMPRESSION`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

        if (analyticsResponse.ok) {
          const analyticsData = await analyticsResponse.json();
          if (analyticsData.all?.daily_metrics) {
            monthlyViews = analyticsData.all.daily_metrics.reduce(
              (sum: number, day: any) => sum + (day.data_status === 'READY' ? day.metrics?.IMPRESSION || 0 : 0),
              0
            );
          }
        }
      } catch (err) {
        logger.warn('[PinterestAnalytics] Could not fetch monthly views');
      }

      return {
        username: userData.username,
        accountType: userData.account_type || 'PERSONAL',
        profileImage: userData.profile_image,
        websiteUrl: userData.website_url,
        followerCount: userData.follower_count || 0,
        followingCount: userData.following_count || 0,
        monthlyViews,
        pinCount: userData.pin_count || 0,
        boardCount: userData.board_count || 0,
      };
    } catch (error) {
      logger.error('[PinterestAnalytics] Error fetching user insights:', error);
      return null;
    }
  }

  /**
   * Récupère les pins avec leurs métriques
   */
  async getPinMetrics(
    accessToken: string,
    bookmark?: string,
    pageSize: number = 25
  ): Promise<{ pins: PinterestPinMetrics[]; bookmark?: string }> {
    try {
      logger.info('[PinterestAnalytics] Fetching pins');

      let url = `${this.baseUrl}/pins?page_size=${pageSize}`;
      if (bookmark) {
        url += `&bookmark=${bookmark}`;
      }

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        logger.error('[PinterestAnalytics] Pins fetch error:', error);
        return { pins: [] };
      }

      const data = await response.json();

      if (!data.items || data.items.length === 0) {
        return { pins: [], bookmark: data.bookmark };
      }

      // Récupérer les analytics pour chaque pin
      const pins = await Promise.all(
        data.items.map(async (pin: any) => {
          let analytics = {
            impressionCount: 0,
            saveCount: 0,
            clickCount: 0,
            commentCount: 0,
          };

          try {
            const analyticsResponse = await fetch(
              `${this.baseUrl}/pins/${pin.id}/analytics?start_date=${this.getDateString(30)}&end_date=${this.getDateString(0)}&metric_types=IMPRESSION,SAVE,PIN_CLICK,OUTBOUND_CLICK`,
              {
                headers: {
                  Authorization: `Bearer ${accessToken}`,
                },
              }
            );

            if (analyticsResponse.ok) {
              const analyticsData = await analyticsResponse.json();
              if (analyticsData.all?.lifetime_metrics) {
                analytics.impressionCount = analyticsData.all.lifetime_metrics.IMPRESSION || 0;
                analytics.saveCount = analyticsData.all.lifetime_metrics.SAVE || 0;
                analytics.clickCount =
                  (analyticsData.all.lifetime_metrics.PIN_CLICK || 0) +
                  (analyticsData.all.lifetime_metrics.OUTBOUND_CLICK || 0);
              }
            }
          } catch (err) {
            logger.warn(`[PinterestAnalytics] Could not fetch analytics for pin ${pin.id}`);
          }

          const totalEngagement = analytics.saveCount + analytics.clickCount;
          const engagement =
            analytics.impressionCount > 0
              ? (totalEngagement / analytics.impressionCount) * 100
              : 0;

          return {
            id: pin.id,
            title: pin.title,
            description: pin.description,
            link: pin.link,
            mediaType: pin.media?.media_type?.toLowerCase() || 'image',
            imageUrl: pin.media?.images?.['600x']?.url || pin.media?.images?.original?.url || '',
            createdAt: pin.created_at,
            saveCount: analytics.saveCount,
            commentCount: analytics.commentCount,
            impressionCount: analytics.impressionCount,
            clickCount: analytics.clickCount,
            engagement: parseFloat(engagement.toFixed(2)),
            boardId: pin.board_id,
          };
        })
      );

      return { pins, bookmark: data.bookmark };
    } catch (error) {
      logger.error('[PinterestAnalytics] Error fetching pin metrics:', error);
      return { pins: [] };
    }
  }

  /**
   * Récupère les boards avec leurs métriques
   */
  async getBoardMetrics(accessToken: string): Promise<PinterestBoardMetrics[]> {
    try {
      logger.info('[PinterestAnalytics] Fetching boards');

      const response = await fetch(`${this.baseUrl}/boards?page_size=50`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const error = await response.json();
        logger.error('[PinterestAnalytics] Boards fetch error:', error);
        return [];
      }

      const data = await response.json();

      if (!data.items) {
        return [];
      }

      return data.items.map((board: any) => ({
        id: board.id,
        name: board.name,
        description: board.description,
        pinCount: board.pin_count || 0,
        followerCount: board.follower_count || 0,
        privacy: board.privacy,
      }));
    } catch (error) {
      logger.error('[PinterestAnalytics] Error fetching board metrics:', error);
      return [];
    }
  }

  /**
   * Récupère les insights quotidiens du compte
   */
  async getDailyInsights(
    accessToken: string,
    days: number = 30
  ): Promise<PinterestDailyInsights[]> {
    try {
      logger.info('[PinterestAnalytics] Fetching daily insights for', days, 'days');

      const response = await fetch(
        `${this.baseUrl}/user_account/analytics?start_date=${this.getDateString(days)}&end_date=${this.getDateString(0)}&metric_types=IMPRESSION,SAVE,PIN_CLICK,OUTBOUND_CLICK,CLOSEUP`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        logger.warn('[PinterestAnalytics] Daily insights not available');
        return this.generateSimulatedDailyInsights(accessToken, days);
      }

      const data = await response.json();

      if (!data.all?.daily_metrics) {
        return this.generateSimulatedDailyInsights(accessToken, days);
      }

      return data.all.daily_metrics.map((day: any) => {
        const impressions = day.metrics?.IMPRESSION || 0;
        const saves = day.metrics?.SAVE || 0;
        const clicks = (day.metrics?.PIN_CLICK || 0) + (day.metrics?.OUTBOUND_CLICK || 0);
        const closeups = day.metrics?.CLOSEUP || 0;
        const totalEngagement = saves + clicks;

        return {
          date: day.date,
          impressions,
          saves,
          clicks,
          closeups,
          engagement: impressions > 0 ? (totalEngagement / impressions) * 100 : 0,
        };
      });
    } catch (error) {
      logger.error('[PinterestAnalytics] Error fetching daily insights:', error);
      return [];
    }
  }

  /**
   * Génère des insights simulés basés sur les pins
   */
  private async generateSimulatedDailyInsights(
    accessToken: string,
    days: number
  ): Promise<PinterestDailyInsights[]> {
    const { pins } = await this.getPinMetrics(accessToken, undefined, 50);

    // Grouper par date
    const pinsByDate = new Map<string, PinterestPinMetrics[]>();
    const now = Date.now();

    pins.forEach((pin) => {
      const date = pin.createdAt.split('T')[0];
      if (!pinsByDate.has(date)) {
        pinsByDate.set(date, []);
      }
      pinsByDate.get(date)!.push(pin);
    });

    // Générer les données quotidiennes
    const dailyData: PinterestDailyInsights[] = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split('T')[0];
      const dayPins = pinsByDate.get(dateStr) || [];

      const impressions = dayPins.reduce((sum, p) => sum + p.impressionCount, 0);
      const saves = dayPins.reduce((sum, p) => sum + p.saveCount, 0);
      const clicks = dayPins.reduce((sum, p) => sum + p.clickCount, 0);
      const totalEngagement = saves + clicks;

      dailyData.push({
        date: dateStr,
        impressions,
        saves,
        clicks,
        closeups: Math.floor(impressions * 0.15), // Estimation
        engagement: impressions > 0 ? (totalEngagement / impressions) * 100 : 0,
      });
    }

    return dailyData;
  }

  /**
   * Récupère les top pins par performance
   */
  async getTopPins(
    accessToken: string,
    sortBy: 'impressions' | 'saves' | 'clicks' | 'engagement' = 'engagement',
    limit: number = 10
  ): Promise<PinterestPinMetrics[]> {
    const { pins } = await this.getPinMetrics(accessToken, undefined, 50);

    // Trier selon le critère
    pins.sort((a, b) => {
      switch (sortBy) {
        case 'impressions':
          return b.impressionCount - a.impressionCount;
        case 'saves':
          return b.saveCount - a.saveCount;
        case 'clicks':
          return b.clickCount - a.clickCount;
        case 'engagement':
        default:
          return b.engagement - a.engagement;
      }
    });

    return pins.slice(0, limit);
  }

  /**
   * Calcule le taux d'engagement global
   */
  calculateEngagementRate(
    userInsights: PinterestUserInsights,
    pinMetrics: PinterestPinMetrics[]
  ): number {
    if (pinMetrics.length === 0 || userInsights.followerCount === 0) {
      return 0;
    }

    const totalEngagement = pinMetrics.reduce(
      (sum, pin) => sum + pin.saveCount + pin.clickCount,
      0
    );

    const avgEngagementPerPin = totalEngagement / pinMetrics.length;
    const engagementRate = (avgEngagementPerPin / userInsights.followerCount) * 100;

    return parseFloat(engagementRate.toFixed(2));
  }

  /**
   * Helper pour formater une date
   */
  private getDateString(daysAgo: number): string {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    return date.toISOString().split('T')[0];
  }
}

// Export singleton
export const pinterestAnalytics = new PinterestAnalytics();
export default PinterestAnalytics;

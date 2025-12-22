/**
 * Unified Analytics Service
 * Service centralisé pour récupérer les analytics de toutes les plateformes
 *
 * Gère:
 * - Agrégation des données de toutes les plateformes
 * - Cache des données
 * - Export (CSV, PDF)
 * - Calculs de croissance
 */

import { supabase } from '../../lib/supabase';
import { logger } from '../../utils/logger';

// Import des services d'analytics
import { FacebookAnalytics } from './FacebookAnalytics';
import { InstagramAnalytics } from './InstagramAnalytics';
import { YouTubeAnalytics } from './YouTubeAnalytics';
import { TikTokAnalytics } from './TikTokAnalytics';
import { TwitterAnalytics } from './TwitterAnalytics';
import { LinkedInAnalytics } from './LinkedInAnalytics';
import { PinterestAnalytics } from './PinterestAnalytics';

// Types unifiés
export interface UnifiedAccountInsights {
  connectionId: string;
  platform: string;
  username: string;
  profilePicture?: string;
  followers: number;
  following?: number;
  posts: number;
  engagement: number;
  reach?: number;
  impressions?: number;
  lastUpdated: string;
}

export interface UnifiedPostMetrics {
  id: string;
  platform: string;
  title: string;
  content?: string;
  mediaType?: string;
  mediaUrl?: string;
  permalink: string;
  createdAt: string;
  likes: number;
  comments: number;
  shares: number;
  views?: number;
  engagement: number;
}

export interface UnifiedDailyInsights {
  date: string;
  platform: string;
  impressions: number;
  reach: number;
  engagement: number;
  followers: number;
  likes?: number;
  comments?: number;
  shares?: number;
}

export interface AnalyticsSummary {
  totalFollowers: number;
  totalReach: number;
  totalImpressions: number;
  avgEngagement: number;
  followersGrowth: number;
  reachGrowth: number;
  impressionsGrowth: number;
  engagementGrowth: number;
  accountsCount: number;
  platformBreakdown: Record<string, {
    followers: number;
    engagement: number;
    reach: number;
  }>;
}

export interface DateRange {
  startDate: Date;
  endDate: Date;
}

class UnifiedAnalyticsServiceClass {
  // Instances des services
  private facebook = new FacebookAnalytics();
  private instagram = new InstagramAnalytics();
  private youtube = new YouTubeAnalytics();
  private tiktok = new TikTokAnalytics();
  private twitter = new TwitterAnalytics();
  private linkedin = new LinkedInAnalytics();
  private pinterest = new PinterestAnalytics();

  // Cache en mémoire (TTL: 5 minutes)
  private cache = new Map<string, { data: unknown; timestamp: number }>();
  private cacheTTL = 5 * 60 * 1000; // 5 minutes

  /**
   * Récupère les insights de tous les comptes connectés
   */
  async getAllAccountInsights(
    userId?: string,
    projectId?: string
  ): Promise<UnifiedAccountInsights[]> {
    try {
      const cacheKey = `accounts_${userId}_${projectId}`;
      const cached = this.getFromCache<UnifiedAccountInsights[]>(cacheKey);
      if (cached) return cached;

      // Récupérer les connexions
      let query = supabase
        .from('social_connections')
        .select('*')
        .eq('connected', true);

      if (userId) {
        query = query.eq('user_id', userId);
      }
      if (projectId) {
        query = query.eq('project_id', projectId);
      }

      const { data: connections, error } = await query;

      if (error || !connections) {
        logger.error('[UnifiedAnalytics] Error fetching connections:', error);
        return [];
      }

      // Récupérer les insights pour chaque connexion
      const insights = await Promise.all(
        connections.map((conn) => this.getAccountInsights(conn))
      );

      const validInsights = insights.filter((i): i is UnifiedAccountInsights => i !== null);
      this.setCache(cacheKey, validInsights);

      return validInsights;
    } catch (error) {
      logger.error('[UnifiedAnalytics] Error getting all account insights:', error);
      return [];
    }
  }

  /**
   * Récupère les insights d'un compte spécifique
   */
  async getAccountInsights(connection: {
    id: string;
    platform: string;
    username: string;
    access_token: string;
    external_account_id?: string;
    profile_data?: Record<string, unknown>;
  }): Promise<UnifiedAccountInsights | null> {
    try {
      const { id, platform, username, access_token, external_account_id, profile_data } = connection;

      let insights: UnifiedAccountInsights | null = null;

      switch (platform.toLowerCase()) {
        case 'instagram': {
          const igUserId = external_account_id || (profile_data as any)?.instagram_business_account?.id;
          if (igUserId) {
            const igInsights = await this.instagram.getAccountInsights(access_token, igUserId);
            if (igInsights) {
              insights = {
                connectionId: id,
                platform,
                username,
                followers: igInsights.followerCount,
                following: igInsights.followsCount,
                posts: igInsights.mediaCount,
                engagement: 0,
                reach: igInsights.reach,
                impressions: igInsights.impressions,
                lastUpdated: new Date().toISOString(),
              };
            }
          }
          break;
        }

        case 'facebook': {
          const pageId = external_account_id;
          if (pageId) {
            const fbInsights = await this.facebook.getPageInsights(access_token, pageId);
            if (fbInsights) {
              insights = {
                connectionId: id,
                platform,
                username,
                followers: fbInsights.followerCount,
                posts: 0,
                engagement: fbInsights.engagement,
                reach: fbInsights.reach,
                impressions: fbInsights.impressions,
                lastUpdated: new Date().toISOString(),
              };
            }
          }
          break;
        }

        case 'youtube': {
          const channelId = external_account_id;
          if (channelId) {
            const ytInsights = await this.youtube.getChannelInsights(access_token, channelId);
            if (ytInsights) {
              insights = {
                connectionId: id,
                platform,
                username,
                profilePicture: ytInsights.thumbnailUrl,
                followers: ytInsights.subscriberCount,
                posts: ytInsights.videoCount,
                engagement: 0,
                impressions: ytInsights.viewCount,
                lastUpdated: new Date().toISOString(),
              };
            }
          }
          break;
        }

        case 'tiktok': {
          const tiktokInsights = await this.tiktok.getUserInsights(access_token);
          if (tiktokInsights) {
            insights = {
              connectionId: id,
              platform,
              username: tiktokInsights.displayName || username,
              profilePicture: tiktokInsights.avatarUrl,
              followers: tiktokInsights.followerCount,
              following: tiktokInsights.followingCount,
              posts: tiktokInsights.videoCount,
              engagement: 0,
              impressions: tiktokInsights.likesCount,
              lastUpdated: new Date().toISOString(),
            };
          }
          break;
        }

        case 'twitter':
        case 'x': {
          const twitterInsights = await this.twitter.getUserInsights(access_token);
          if (twitterInsights) {
            insights = {
              connectionId: id,
              platform,
              username: twitterInsights.username,
              profilePicture: twitterInsights.profileImageUrl,
              followers: twitterInsights.followersCount,
              following: twitterInsights.followingCount,
              posts: twitterInsights.tweetCount,
              engagement: 0,
              lastUpdated: new Date().toISOString(),
            };
          }
          break;
        }

        case 'linkedin': {
          const linkedinInsights = await this.linkedin.getProfileInsights(access_token);
          if (linkedinInsights) {
            insights = {
              connectionId: id,
              platform,
              username: `${linkedinInsights.firstName} ${linkedinInsights.lastName}`,
              profilePicture: linkedinInsights.profilePicture,
              followers: linkedinInsights.followerCount,
              following: linkedinInsights.connectionCount,
              posts: 0,
              engagement: 0,
              lastUpdated: new Date().toISOString(),
            };
          }
          break;
        }

        case 'pinterest': {
          const pinterestInsights = await this.pinterest.getUserInsights(access_token);
          if (pinterestInsights) {
            insights = {
              connectionId: id,
              platform,
              username: pinterestInsights.username,
              profilePicture: pinterestInsights.profileImage,
              followers: pinterestInsights.followerCount,
              following: pinterestInsights.followingCount,
              posts: pinterestInsights.pinCount,
              engagement: 0,
              impressions: pinterestInsights.monthlyViews,
              lastUpdated: new Date().toISOString(),
            };
          }
          break;
        }

        default:
          // Utiliser les données stockées si disponibles
          insights = {
            connectionId: id,
            platform,
            username,
            followers: parseInt((profile_data as any)?.followers_count || '0'),
            posts: parseInt((profile_data as any)?.posts_count || '0'),
            engagement: 0,
            lastUpdated: new Date().toISOString(),
          };
      }

      return insights;
    } catch (error) {
      logger.error(`[UnifiedAnalytics] Error getting insights for ${connection.platform}:`, error);
      return null;
    }
  }

  /**
   * Récupère les posts récents de tous les comptes
   */
  async getAllRecentPosts(
    userId?: string,
    projectId?: string,
    limit: number = 50
  ): Promise<UnifiedPostMetrics[]> {
    try {
      const cacheKey = `posts_${userId}_${projectId}_${limit}`;
      const cached = this.getFromCache<UnifiedPostMetrics[]>(cacheKey);
      if (cached) return cached;

      // Récupérer les connexions
      let query = supabase
        .from('social_connections')
        .select('*')
        .eq('connected', true);

      if (userId) {
        query = query.eq('user_id', userId);
      }
      if (projectId) {
        query = query.eq('project_id', projectId);
      }

      const { data: connections, error } = await query;

      if (error || !connections) {
        return [];
      }

      // Récupérer les posts pour chaque connexion
      const allPosts: UnifiedPostMetrics[] = [];

      for (const conn of connections) {
        const posts = await this.getAccountPosts(conn, Math.ceil(limit / connections.length));
        allPosts.push(...posts);
      }

      // Trier par date et limiter
      allPosts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      const result = allPosts.slice(0, limit);

      this.setCache(cacheKey, result);
      return result;
    } catch (error) {
      logger.error('[UnifiedAnalytics] Error getting all recent posts:', error);
      return [];
    }
  }

  /**
   * Récupère les posts d'un compte spécifique
   */
  private async getAccountPosts(
    connection: { id: string; platform: string; username: string; access_token: string; external_account_id?: string },
    limit: number
  ): Promise<UnifiedPostMetrics[]> {
    try {
      const { platform, access_token, external_account_id } = connection;

      switch (platform.toLowerCase()) {
        case 'instagram': {
          if (!external_account_id) return [];
          const media = await this.instagram.getRecentMediaMetrics(access_token, external_account_id, limit);
          return media.map((m) => ({
            id: m.id,
            platform,
            title: m.caption?.substring(0, 100) || 'Instagram Post',
            content: m.caption,
            mediaType: m.mediaType.toLowerCase(),
            mediaUrl: m.mediaUrl,
            permalink: m.permalink,
            createdAt: m.timestamp,
            likes: m.likeCount,
            comments: m.commentsCount,
            shares: 0,
            views: m.impressions,
            engagement: m.engagement,
          }));
        }

        case 'facebook': {
          if (!external_account_id) return [];
          const posts = await this.facebook.getRecentPostMetrics(access_token, external_account_id, limit);
          return posts.map((p) => ({
            id: p.id,
            platform,
            title: p.message?.substring(0, 100) || 'Facebook Post',
            content: p.message,
            permalink: p.permalink,
            createdAt: p.createdTime,
            likes: p.likesCount,
            comments: p.commentsCount,
            shares: p.sharesCount,
            views: p.impressions,
            engagement: p.engagement,
          }));
        }

        case 'youtube': {
          if (!external_account_id) return [];
          const videos = await this.youtube.getRecentVideoMetrics(access_token, external_account_id, limit);
          return videos.map((v) => ({
            id: v.id,
            platform,
            title: v.title,
            content: v.description,
            mediaType: 'video',
            mediaUrl: v.thumbnailUrl,
            permalink: `https://youtube.com/watch?v=${v.id}`,
            createdAt: v.publishedAt,
            likes: v.likeCount,
            comments: v.commentCount,
            shares: 0,
            views: v.viewCount,
            engagement: v.engagement,
          }));
        }

        case 'tiktok': {
          const videos = await this.tiktok.getVideoMetrics(access_token, limit);
          return videos.map((v) => ({
            id: v.id,
            platform,
            title: v.title || 'TikTok Video',
            content: v.description,
            mediaType: 'video',
            mediaUrl: v.coverImageUrl,
            permalink: v.shareUrl,
            createdAt: new Date(v.createTime * 1000).toISOString(),
            likes: v.likeCount,
            comments: v.commentCount,
            shares: v.shareCount,
            views: v.viewCount,
            engagement: v.engagement,
          }));
        }

        case 'twitter':
        case 'x': {
          const userInfo = await this.twitter.getUserInsights(access_token);
          if (!userInfo) return [];
          const tweets = await this.twitter.getTweetMetrics(access_token, userInfo.id, limit);
          return tweets.map((t) => ({
            id: t.id,
            platform,
            title: t.text.substring(0, 100),
            content: t.text,
            mediaType: t.mediaType,
            permalink: t.url || `https://twitter.com/i/status/${t.id}`,
            createdAt: t.createdAt,
            likes: t.likeCount,
            comments: t.replyCount,
            shares: t.retweetCount,
            views: t.impressionCount,
            engagement: t.engagement,
          }));
        }

        default:
          return [];
      }
    } catch (error) {
      logger.error(`[UnifiedAnalytics] Error getting posts for ${connection.platform}:`, error);
      return [];
    }
  }

  /**
   * Récupère les insights quotidiens agrégés
   */
  async getDailyInsights(
    userId?: string,
    projectId?: string,
    days: number = 30
  ): Promise<UnifiedDailyInsights[]> {
    try {
      const cacheKey = `daily_${userId}_${projectId}_${days}`;
      const cached = this.getFromCache<UnifiedDailyInsights[]>(cacheKey);
      if (cached) return cached;

      // Récupérer les connexions
      let query = supabase
        .from('social_connections')
        .select('*')
        .eq('connected', true);

      if (userId) {
        query = query.eq('user_id', userId);
      }
      if (projectId) {
        query = query.eq('project_id', projectId);
      }

      const { data: connections, error } = await query;

      if (error || !connections) {
        return [];
      }

      // Récupérer les insights quotidiens pour chaque plateforme
      const allDailyInsights: UnifiedDailyInsights[] = [];

      for (const conn of connections) {
        const dailyData = await this.getAccountDailyInsights(conn, days);
        allDailyInsights.push(...dailyData);
      }

      this.setCache(cacheKey, allDailyInsights);
      return allDailyInsights;
    } catch (error) {
      logger.error('[UnifiedAnalytics] Error getting daily insights:', error);
      return [];
    }
  }

  /**
   * Récupère les insights quotidiens d'un compte
   */
  private async getAccountDailyInsights(
    connection: { platform: string; access_token: string; external_account_id?: string },
    days: number
  ): Promise<UnifiedDailyInsights[]> {
    try {
      const { platform, access_token, external_account_id } = connection;

      switch (platform.toLowerCase()) {
        case 'instagram': {
          if (!external_account_id) return [];
          const data = await this.instagram.getDailyInsights(access_token, external_account_id, days);
          return data.map((d) => ({
            date: d.date,
            platform,
            impressions: d.impressions,
            reach: d.reach,
            engagement: 0,
            followers: d.followerCount,
          }));
        }

        case 'facebook': {
          if (!external_account_id) return [];
          const data = await this.facebook.getDailyInsights(access_token, external_account_id, days);
          return data.map((d) => ({
            date: d.date,
            platform,
            impressions: d.impressions,
            reach: d.reach,
            engagement: d.engagement,
            followers: d.pageFans,
          }));
        }

        case 'youtube': {
          if (!external_account_id) return [];
          const data = await this.youtube.getDailyInsights(access_token, external_account_id, days);
          return data.map((d) => ({
            date: d.date,
            platform,
            impressions: d.views,
            reach: d.estimatedMinutesWatched,
            engagement: d.likes + d.comments,
            followers: d.subscribersGained,
            likes: d.likes,
            comments: d.comments,
            shares: d.shares,
          }));
        }

        case 'tiktok': {
          const data = await this.tiktok.getDailyInsights(access_token, days);
          return data.map((d) => ({
            date: d.date,
            platform,
            impressions: d.videoViews,
            reach: d.profileViews,
            engagement: d.likes + d.comments + d.shares,
            followers: d.followerCount,
            likes: d.likes,
            comments: d.comments,
            shares: d.shares,
          }));
        }

        default:
          return [];
      }
    } catch (error) {
      logger.error(`[UnifiedAnalytics] Error getting daily insights for ${connection.platform}:`, error);
      return [];
    }
  }

  /**
   * Calcule un résumé des analytics
   */
  async getAnalyticsSummary(
    userId?: string,
    projectId?: string
  ): Promise<AnalyticsSummary> {
    const accounts = await this.getAllAccountInsights(userId, projectId);
    const dailyInsights = await this.getDailyInsights(userId, projectId, 60);

    // Calculer les totaux
    const totalFollowers = accounts.reduce((sum, a) => sum + a.followers, 0);
    const totalReach = accounts.reduce((sum, a) => sum + (a.reach || 0), 0);
    const totalImpressions = accounts.reduce((sum, a) => sum + (a.impressions || 0), 0);
    const avgEngagement =
      accounts.length > 0
        ? accounts.reduce((sum, a) => sum + a.engagement, 0) / accounts.length
        : 0;

    // Calculer la croissance (comparer les 30 premiers jours aux 30 derniers)
    const halfPoint = Math.floor(dailyInsights.length / 2);
    const firstHalf = dailyInsights.slice(0, halfPoint);
    const secondHalf = dailyInsights.slice(halfPoint);

    const firstHalfImpressions = firstHalf.reduce((sum, d) => sum + d.impressions, 0);
    const secondHalfImpressions = secondHalf.reduce((sum, d) => sum + d.impressions, 0);
    const impressionsGrowth =
      firstHalfImpressions > 0
        ? ((secondHalfImpressions - firstHalfImpressions) / firstHalfImpressions) * 100
        : 0;

    // Calculer la croissance des followers
    const firstHalfFollowers = firstHalf.reduce((sum, d) => sum + d.followers, 0);
    const secondHalfFollowers = secondHalf.reduce((sum, d) => sum + d.followers, 0);
    const followersGrowth =
      firstHalfFollowers > 0
        ? ((secondHalfFollowers - firstHalfFollowers) / firstHalfFollowers) * 100
        : 0;

    // Calculer la croissance du reach
    const firstHalfReach = firstHalf.reduce((sum, d) => sum + (d.reach || 0), 0);
    const secondHalfReach = secondHalf.reduce((sum, d) => sum + (d.reach || 0), 0);
    const reachGrowth =
      firstHalfReach > 0
        ? ((secondHalfReach - firstHalfReach) / firstHalfReach) * 100
        : 0;

    // Calculer la croissance de l'engagement
    const firstHalfEngagement = firstHalf.reduce((sum, d) => sum + d.engagement, 0);
    const secondHalfEngagement = secondHalf.reduce((sum, d) => sum + d.engagement, 0);
    const engagementGrowth =
      firstHalfEngagement > 0
        ? ((secondHalfEngagement - firstHalfEngagement) / firstHalfEngagement) * 100
        : 0;

    // Breakdown par plateforme
    const platformBreakdown: AnalyticsSummary['platformBreakdown'] = {};
    accounts.forEach((account) => {
      const platform = account.platform.toLowerCase();
      if (!platformBreakdown[platform]) {
        platformBreakdown[platform] = { followers: 0, engagement: 0, reach: 0 };
      }
      platformBreakdown[platform].followers += account.followers;
      platformBreakdown[platform].engagement += account.engagement;
      platformBreakdown[platform].reach += account.reach || 0;
    });

    return {
      totalFollowers,
      totalReach,
      totalImpressions,
      avgEngagement,
      followersGrowth,
      reachGrowth,
      impressionsGrowth,
      engagementGrowth,
      accountsCount: accounts.length,
      platformBreakdown,
    };
  }

  /**
   * Export en CSV
   */
  exportToCSV(data: UnifiedPostMetrics[] | UnifiedAccountInsights[]): string {
    if (data.length === 0) return '';

    const headers = Object.keys(data[0]);
    const rows = data.map((item) =>
      headers.map((h) => {
        const value = (item as any)[h];
        if (typeof value === 'string' && value.includes(',')) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value ?? '';
      }).join(',')
    );

    return [headers.join(','), ...rows].join('\n');
  }

  /**
   * Génère les données pour un graphique
   */
  prepareChartData(
    dailyInsights: UnifiedDailyInsights[],
    metric: 'impressions' | 'reach' | 'engagement' | 'followers'
  ): { labels: string[]; datasets: { platform: string; data: number[] }[] } {
    // Grouper par plateforme et date
    const platforms = [...new Set(dailyInsights.map((d) => d.platform))];
    const dates = [...new Set(dailyInsights.map((d) => d.date))].sort();

    const datasets = platforms.map((platform) => {
      const platformData = dailyInsights.filter((d) => d.platform === platform);
      const data = dates.map((date) => {
        const dayData = platformData.find((d) => d.date === date);
        return dayData ? dayData[metric] : 0;
      });

      return { platform, data };
    });

    return { labels: dates, datasets };
  }

  // Cache helpers
  private getFromCache<T>(key: string): T | null {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.cacheTTL) {
      return cached.data as T;
    }
    return null;
  }

  private setCache(key: string, data: unknown): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  clearCache(): void {
    this.cache.clear();
  }
}

// Export singleton
export const unifiedAnalytics = new UnifiedAnalyticsServiceClass();
export const UnifiedAnalyticsService = UnifiedAnalyticsServiceClass;
export default UnifiedAnalyticsServiceClass;

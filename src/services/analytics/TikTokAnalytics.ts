/**
 * TikTok Analytics Service
 * Récupère les métriques et insights depuis l'API TikTok
 * STAT-002: Implémentation des vraies stats TikTok
 */

import { logger } from '../../utils/logger';

export interface TikTokUserInsights {
  openId: string;
  displayName: string;
  avatarUrl: string;
  followerCount: number;
  followingCount: number;
  likesCount: number;
  videoCount: number;
  bioDescription?: string;
  profileDeepLink?: string;
  isVerified?: boolean;
}

export interface TikTokVideoMetrics {
  id: string;
  title: string;
  description?: string;
  coverImageUrl: string;
  videoUrl?: string;
  shareUrl: string;
  duration: number;
  createTime: number;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  shareCount: number;
  engagement: number;
}

export interface TikTokDailyInsights {
  date: string;
  videoViews: number;
  profileViews: number;
  likes: number;
  comments: number;
  shares: number;
  followerCount: number;
}

export interface TikTokCreatorInsights {
  videoViews: number;
  profileViews: number;
  likes: number;
  comments: number;
  shares: number;
}

export class TikTokAnalytics {
  private readonly baseUrl = 'https://open.tiktokapis.com/v2';

  /**
   * Récupère les informations du profil TikTok
   */
  async getUserInsights(accessToken: string): Promise<TikTokUserInsights | null> {
    try {
      logger.info('[TikTokAnalytics] Fetching user info');

      const response = await fetch(`${this.baseUrl}/user/info/`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const error = await response.json();
        logger.error('[TikTokAnalytics] User info error:', error);
        return null;
      }

      const data = await response.json();

      if (data.error?.code !== 'ok' || !data.data?.user) {
        logger.error('[TikTokAnalytics] Invalid response:', data);
        return null;
      }

      const user = data.data.user;

      return {
        openId: user.open_id,
        displayName: user.display_name,
        avatarUrl: user.avatar_url || user.avatar_large_url || '',
        followerCount: user.follower_count || 0,
        followingCount: user.following_count || 0,
        likesCount: user.likes_count || 0,
        videoCount: user.video_count || 0,
        bioDescription: user.bio_description,
        profileDeepLink: user.profile_deep_link,
        isVerified: user.is_verified,
      };
    } catch (error) {
      logger.error('[TikTokAnalytics] Error fetching user insights:', error);
      return null;
    }
  }

  /**
   * Récupère les vidéos de l'utilisateur avec leurs métriques
   */
  async getVideoMetrics(
    accessToken: string,
    maxCount: number = 20
  ): Promise<TikTokVideoMetrics[]> {
    try {
      logger.info('[TikTokAnalytics] Fetching video list');

      // Récupérer la liste des vidéos
      const listResponse = await fetch(`${this.baseUrl}/video/list/`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          max_count: maxCount,
        }),
      });

      if (!listResponse.ok) {
        const error = await listResponse.json();
        logger.error('[TikTokAnalytics] Video list error:', error);
        return [];
      }

      const listData = await listResponse.json();

      if (listData.error?.code !== 'ok' || !listData.data?.videos) {
        logger.warn('[TikTokAnalytics] No videos found');
        return [];
      }

      const videos = listData.data.videos;

      // Pour chaque vidéo, récupérer les métriques détaillées
      const videoIds = videos.map((v: any) => v.id);

      if (videoIds.length === 0) {
        return [];
      }

      // Récupérer les infos détaillées des vidéos
      const queryResponse = await fetch(`${this.baseUrl}/video/query/`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filters: {
            video_ids: videoIds,
          },
          fields: [
            'id',
            'title',
            'video_description',
            'cover_image_url',
            'share_url',
            'duration',
            'create_time',
            'like_count',
            'comment_count',
            'share_count',
            'view_count',
          ],
        }),
      });

      if (!queryResponse.ok) {
        // Si la query échoue, utiliser les données de la liste
        logger.warn('[TikTokAnalytics] Video query failed, using list data');
        return this.parseVideoListData(videos);
      }

      const queryData = await queryResponse.json();

      if (queryData.error?.code !== 'ok' || !queryData.data?.videos) {
        return this.parseVideoListData(videos);
      }

      return queryData.data.videos.map((video: any) => {
        const likeCount = video.like_count || 0;
        const commentCount = video.comment_count || 0;
        const shareCount = video.share_count || 0;
        const viewCount = video.view_count || 0;
        const engagement =
          viewCount > 0
            ? ((likeCount + commentCount + shareCount) / viewCount) * 100
            : 0;

        return {
          id: video.id,
          title: video.title || '',
          description: video.video_description,
          coverImageUrl: video.cover_image_url || '',
          shareUrl: video.share_url || '',
          duration: video.duration || 0,
          createTime: video.create_time || 0,
          viewCount,
          likeCount,
          commentCount,
          shareCount,
          engagement: parseFloat(engagement.toFixed(2)),
        };
      });
    } catch (error) {
      logger.error('[TikTokAnalytics] Error fetching video metrics:', error);
      return [];
    }
  }

  /**
   * Parse les données de la liste de vidéos (fallback)
   */
  private parseVideoListData(videos: any[]): TikTokVideoMetrics[] {
    return videos.map((video: any) => ({
      id: video.id,
      title: video.title || '',
      description: video.video_description,
      coverImageUrl: video.cover_image_url || '',
      shareUrl: video.share_url || '',
      duration: video.duration || 0,
      createTime: video.create_time || 0,
      viewCount: video.view_count || 0,
      likeCount: video.like_count || 0,
      commentCount: video.comment_count || 0,
      shareCount: video.share_count || 0,
      engagement: 0,
    }));
  }

  /**
   * Récupère les insights du créateur (si disponible)
   * Note: Nécessite les scopes appropriés
   */
  async getCreatorInsights(
    accessToken: string,
    days: number = 7
  ): Promise<TikTokCreatorInsights | null> {
    try {
      logger.info('[TikTokAnalytics] Fetching creator insights');

      // TikTok Creator Marketplace API pour les insights avancés
      // Cette API nécessite un accès spécial
      const response = await fetch(`${this.baseUrl}/research/user/insights/`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          start_date: this.getDateString(days),
          end_date: this.getDateString(0),
        }),
      });

      if (!response.ok) {
        logger.warn('[TikTokAnalytics] Creator insights not available');
        return null;
      }

      const data = await response.json();

      if (data.error?.code !== 'ok') {
        return null;
      }

      return {
        videoViews: data.data?.video_views || 0,
        profileViews: data.data?.profile_views || 0,
        likes: data.data?.likes || 0,
        comments: data.data?.comments || 0,
        shares: data.data?.shares || 0,
      };
    } catch (error) {
      logger.warn('[TikTokAnalytics] Creator insights not available:', error);
      return null;
    }
  }

  /**
   * Génère des insights quotidiens simulés basés sur les vidéos
   * (TikTok n'offre pas d'API publique pour les insights quotidiens détaillés)
   */
  async getDailyInsights(
    accessToken: string,
    days: number = 30
  ): Promise<TikTokDailyInsights[]> {
    try {
      logger.info('[TikTokAnalytics] Generating daily insights for', days, 'days');

      // Récupérer les infos utilisateur et vidéos
      const [userInsights, videoMetrics] = await Promise.all([
        this.getUserInsights(accessToken),
        this.getVideoMetrics(accessToken, 50),
      ]);

      if (!userInsights) {
        return [];
      }

      // Grouper les vidéos par date
      const videosByDate = new Map<string, TikTokVideoMetrics[]>();
      const now = Date.now();

      videoMetrics.forEach((video) => {
        const date = new Date(video.createTime * 1000).toISOString().split('T')[0];
        if (!videosByDate.has(date)) {
          videosByDate.set(date, []);
        }
        videosByDate.get(date)!.push(video);
      });

      // Générer les données quotidiennes
      const dailyData: TikTokDailyInsights[] = [];

      for (let i = days - 1; i >= 0; i--) {
        const date = new Date(now - i * 24 * 60 * 60 * 1000);
        const dateStr = date.toISOString().split('T')[0];
        const dayVideos = videosByDate.get(dateStr) || [];

        // Calculer les métriques du jour
        const dayViews = dayVideos.reduce((sum, v) => sum + v.viewCount, 0);
        const dayLikes = dayVideos.reduce((sum, v) => sum + v.likeCount, 0);
        const dayComments = dayVideos.reduce((sum, v) => sum + v.commentCount, 0);
        const dayShares = dayVideos.reduce((sum, v) => sum + v.shareCount, 0);

        dailyData.push({
          date: dateStr,
          videoViews: dayViews,
          profileViews: Math.floor(dayViews * 0.1), // Estimation
          likes: dayLikes,
          comments: dayComments,
          shares: dayShares,
          followerCount: userInsights.followerCount,
        });
      }

      return dailyData;
    } catch (error) {
      logger.error('[TikTokAnalytics] Error generating daily insights:', error);
      return [];
    }
  }

  /**
   * Calcule le taux d'engagement global
   */
  calculateEngagementRate(
    userInsights: TikTokUserInsights,
    videoMetrics: TikTokVideoMetrics[]
  ): number {
    if (videoMetrics.length === 0 || userInsights.followerCount === 0) {
      return 0;
    }

    const totalEngagement = videoMetrics.reduce(
      (sum, video) =>
        sum + video.likeCount + video.commentCount + video.shareCount,
      0
    );

    const avgEngagementPerVideo = totalEngagement / videoMetrics.length;
    const engagementRate =
      (avgEngagementPerVideo / userInsights.followerCount) * 100;

    return parseFloat(engagementRate.toFixed(2));
  }

  /**
   * Calcule les métriques agrégées
   */
  getAggregatedMetrics(videoMetrics: TikTokVideoMetrics[]): {
    totalViews: number;
    totalLikes: number;
    totalComments: number;
    totalShares: number;
    avgEngagement: number;
  } {
    if (videoMetrics.length === 0) {
      return {
        totalViews: 0,
        totalLikes: 0,
        totalComments: 0,
        totalShares: 0,
        avgEngagement: 0,
      };
    }

    const totalViews = videoMetrics.reduce((sum, v) => sum + v.viewCount, 0);
    const totalLikes = videoMetrics.reduce((sum, v) => sum + v.likeCount, 0);
    const totalComments = videoMetrics.reduce((sum, v) => sum + v.commentCount, 0);
    const totalShares = videoMetrics.reduce((sum, v) => sum + v.shareCount, 0);
    const avgEngagement =
      videoMetrics.reduce((sum, v) => sum + v.engagement, 0) / videoMetrics.length;

    return {
      totalViews,
      totalLikes,
      totalComments,
      totalShares,
      avgEngagement: parseFloat(avgEngagement.toFixed(2)),
    };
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
export const tiktokAnalytics = new TikTokAnalytics();
export default TikTokAnalytics;

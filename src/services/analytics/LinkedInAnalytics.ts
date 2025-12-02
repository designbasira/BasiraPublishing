/**
 * LinkedIn Analytics Service
 * Récupère les métriques et insights depuis l'API LinkedIn
 */

import { logger } from '../../utils/logger';

export interface LinkedInProfileInsights {
  id: string;
  firstName: string;
  lastName: string;
  headline?: string;
  profilePicture?: string;
  vanityName?: string;
  followerCount: number;
  connectionCount: number;
}

export interface LinkedInOrganizationInsights {
  id: string;
  name: string;
  logoUrl?: string;
  followerCount: number;
  staffCount?: number;
  industry?: string;
}

export interface LinkedInPostMetrics {
  id: string;
  text: string;
  createdAt: string;
  likeCount: number;
  commentCount: number;
  shareCount: number;
  impressionCount: number;
  clickCount: number;
  engagement: number;
  mediaType?: 'ARTICLE' | 'IMAGE' | 'VIDEO' | 'DOCUMENT';
  shareUrl?: string;
}

export interface LinkedInDailyInsights {
  date: string;
  impressions: number;
  clicks: number;
  likes: number;
  comments: number;
  shares: number;
  followerCount: number;
  engagementRate: number;
}

export class LinkedInAnalytics {
  private readonly baseUrl = 'https://api.linkedin.com/v2';

  /**
   * Récupère les informations du profil personnel LinkedIn
   */
  async getProfileInsights(accessToken: string): Promise<LinkedInProfileInsights | null> {
    try {
      logger.info('[LinkedInAnalytics] Fetching profile info');

      // Get basic profile info
      const profileResponse = await fetch(
        `${this.baseUrl}/me?projection=(id,firstName,lastName,profilePicture(displayImage~:playableStreams),vanityName)`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'X-Restli-Protocol-Version': '2.0.0',
          },
        }
      );

      if (!profileResponse.ok) {
        const error = await profileResponse.json();
        logger.error('[LinkedInAnalytics] Profile fetch error:', error);
        return null;
      }

      const profileData = await profileResponse.json();

      // Get follower count (requires specific scope)
      let followerCount = 0;
      try {
        const networkResponse = await fetch(
          `${this.baseUrl}/networkSizes/urn:li:person:${profileData.id}?edgeType=CompanyFollowedByMember`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              'X-Restli-Protocol-Version': '2.0.0',
            },
          }
        );

        if (networkResponse.ok) {
          const networkData = await networkResponse.json();
          followerCount = networkData.firstDegreeSize || 0;
        }
      } catch (err) {
        logger.warn('[LinkedInAnalytics] Could not fetch follower count');
      }

      // Get connection count
      let connectionCount = 0;
      try {
        const connectionsResponse = await fetch(
          `${this.baseUrl}/connections?q=viewer&start=0&count=0`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              'X-Restli-Protocol-Version': '2.0.0',
            },
          }
        );

        if (connectionsResponse.ok) {
          const connectionsData = await connectionsResponse.json();
          connectionCount = connectionsData._total || 0;
        }
      } catch (err) {
        logger.warn('[LinkedInAnalytics] Could not fetch connection count');
      }

      // Extract profile picture URL
      let profilePicture: string | undefined;
      if (profileData.profilePicture?.['displayImage~']?.elements?.length > 0) {
        const elements = profileData.profilePicture['displayImage~'].elements;
        profilePicture = elements[elements.length - 1].identifiers[0].identifier;
      }

      return {
        id: profileData.id,
        firstName: profileData.firstName?.localized?.en_US || '',
        lastName: profileData.lastName?.localized?.en_US || '',
        headline: profileData.headline?.localized?.en_US,
        profilePicture,
        vanityName: profileData.vanityName,
        followerCount,
        connectionCount,
      };
    } catch (error) {
      logger.error('[LinkedInAnalytics] Error fetching profile insights:', error);
      return null;
    }
  }

  /**
   * Récupère les insights d'une organisation/page
   */
  async getOrganizationInsights(
    accessToken: string,
    organizationId: string
  ): Promise<LinkedInOrganizationInsights | null> {
    try {
      logger.info('[LinkedInAnalytics] Fetching organization info:', organizationId);

      const response = await fetch(
        `${this.baseUrl}/organizations/${organizationId}?projection=(id,localizedName,logoV2,staffCount,industries)`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'X-Restli-Protocol-Version': '2.0.0',
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        logger.error('[LinkedInAnalytics] Organization fetch error:', error);
        return null;
      }

      const orgData = await response.json();

      // Get follower count
      let followerCount = 0;
      try {
        const followersResponse = await fetch(
          `${this.baseUrl}/networkSizes/urn:li:organization:${organizationId}?edgeType=CompanyFollowedByMember`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              'X-Restli-Protocol-Version': '2.0.0',
            },
          }
        );

        if (followersResponse.ok) {
          const followersData = await followersResponse.json();
          followerCount = followersData.firstDegreeSize || 0;
        }
      } catch (err) {
        logger.warn('[LinkedInAnalytics] Could not fetch org follower count');
      }

      return {
        id: organizationId,
        name: orgData.localizedName || '',
        logoUrl: orgData.logoV2?.['original~']?.elements?.[0]?.identifiers?.[0]?.identifier,
        followerCount,
        staffCount: orgData.staffCount,
        industry: orgData.industries?.[0],
      };
    } catch (error) {
      logger.error('[LinkedInAnalytics] Error fetching organization insights:', error);
      return null;
    }
  }

  /**
   * Récupère les posts récents avec leurs métriques
   */
  async getPostMetrics(
    accessToken: string,
    authorUrn: string,
    count: number = 20
  ): Promise<LinkedInPostMetrics[]> {
    try {
      logger.info('[LinkedInAnalytics] Fetching posts for:', authorUrn);

      // Get UGC posts
      const response = await fetch(
        `${this.baseUrl}/ugcPosts?q=authors&authors=List(${encodeURIComponent(authorUrn)})&count=${count}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'X-Restli-Protocol-Version': '2.0.0',
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        logger.error('[LinkedInAnalytics] Posts fetch error:', error);
        return [];
      }

      const data = await response.json();

      if (!data.elements || data.elements.length === 0) {
        return [];
      }

      // Récupérer les statistiques pour chaque post
      const posts = await Promise.all(
        data.elements.map(async (post: any) => {
          let stats = {
            likeCount: 0,
            commentCount: 0,
            shareCount: 0,
            impressionCount: 0,
            clickCount: 0,
          };

          try {
            const statsResponse = await fetch(
              `${this.baseUrl}/socialActions/${encodeURIComponent(post.id)}/likes?count=0`,
              {
                headers: {
                  Authorization: `Bearer ${accessToken}`,
                  'X-Restli-Protocol-Version': '2.0.0',
                },
              }
            );

            if (statsResponse.ok) {
              const statsData = await statsResponse.json();
              stats.likeCount = statsData._total || 0;
            }
          } catch (err) {
            logger.warn('[LinkedInAnalytics] Could not fetch post stats');
          }

          // Extract text content
          let text = '';
          if (post.specificContent?.['com.linkedin.ugc.ShareContent']?.shareCommentary?.text) {
            text = post.specificContent['com.linkedin.ugc.ShareContent'].shareCommentary.text;
          }

          // Extract media type
          let mediaType: LinkedInPostMetrics['mediaType'];
          const media = post.specificContent?.['com.linkedin.ugc.ShareContent']?.media?.[0];
          if (media) {
            if (media.mediaCategory === 'IMAGE') mediaType = 'IMAGE';
            else if (media.mediaCategory === 'VIDEO') mediaType = 'VIDEO';
            else if (media.mediaCategory === 'ARTICLE') mediaType = 'ARTICLE';
            else if (media.mediaCategory === 'DOCUMENT') mediaType = 'DOCUMENT';
          }

          const totalEngagement = stats.likeCount + stats.commentCount + stats.shareCount;
          const engagement =
            stats.impressionCount > 0
              ? (totalEngagement / stats.impressionCount) * 100
              : 0;

          return {
            id: post.id,
            text,
            createdAt: new Date(post.created?.time || Date.now()).toISOString(),
            likeCount: stats.likeCount,
            commentCount: stats.commentCount,
            shareCount: stats.shareCount,
            impressionCount: stats.impressionCount,
            clickCount: stats.clickCount,
            engagement: parseFloat(engagement.toFixed(2)),
            mediaType,
            shareUrl: `https://www.linkedin.com/feed/update/${post.id}`,
          };
        })
      );

      return posts;
    } catch (error) {
      logger.error('[LinkedInAnalytics] Error fetching post metrics:', error);
      return [];
    }
  }

  /**
   * Récupère les insights de page d'organisation
   */
  async getOrganizationPageStatistics(
    accessToken: string,
    organizationId: string,
    days: number = 30
  ): Promise<LinkedInDailyInsights[]> {
    try {
      logger.info('[LinkedInAnalytics] Fetching org page statistics');

      const now = Date.now();
      const startDate = now - days * 24 * 60 * 60 * 1000;

      const response = await fetch(
        `${this.baseUrl}/organizationalEntityShareStatistics?q=organizationalEntity&organizationalEntity=urn:li:organization:${organizationId}&timeIntervals.timeGranularityType=DAY&timeIntervals.timeRange.start=${startDate}&timeIntervals.timeRange.end=${now}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'X-Restli-Protocol-Version': '2.0.0',
          },
        }
      );

      if (!response.ok) {
        logger.warn('[LinkedInAnalytics] Page statistics not available');
        return [];
      }

      const data = await response.json();

      if (!data.elements || data.elements.length === 0) {
        return [];
      }

      return data.elements.map((stat: any) => {
        const metrics = stat.totalShareStatistics || {};
        const impressions = metrics.impressionCount || 0;
        const engagements =
          (metrics.likeCount || 0) +
          (metrics.commentCount || 0) +
          (metrics.shareCount || 0);

        return {
          date: new Date(stat.timeRange?.start || Date.now()).toISOString().split('T')[0],
          impressions,
          clicks: metrics.clickCount || 0,
          likes: metrics.likeCount || 0,
          comments: metrics.commentCount || 0,
          shares: metrics.shareCount || 0,
          followerCount: 0, // Would need separate call
          engagementRate: impressions > 0 ? (engagements / impressions) * 100 : 0,
        };
      });
    } catch (error) {
      logger.error('[LinkedInAnalytics] Error fetching page statistics:', error);
      return [];
    }
  }

  /**
   * Génère des insights quotidiens basés sur les posts
   */
  async getDailyInsights(
    accessToken: string,
    authorUrn: string,
    days: number = 30
  ): Promise<LinkedInDailyInsights[]> {
    try {
      logger.info('[LinkedInAnalytics] Generating daily insights');

      // Essayer d'abord les stats de page si c'est une organisation
      if (authorUrn.includes('organization')) {
        const orgId = authorUrn.split(':').pop()!;
        const pageStats = await this.getOrganizationPageStatistics(
          accessToken,
          orgId,
          days
        );
        if (pageStats.length > 0) {
          return pageStats;
        }
      }

      // Sinon, générer à partir des posts
      const postMetrics = await this.getPostMetrics(accessToken, authorUrn, 50);

      // Grouper par date
      const postsByDate = new Map<string, LinkedInPostMetrics[]>();
      const now = Date.now();

      postMetrics.forEach((post) => {
        const date = post.createdAt.split('T')[0];
        if (!postsByDate.has(date)) {
          postsByDate.set(date, []);
        }
        postsByDate.get(date)!.push(post);
      });

      // Générer les données quotidiennes
      const dailyData: LinkedInDailyInsights[] = [];

      for (let i = days - 1; i >= 0; i--) {
        const date = new Date(now - i * 24 * 60 * 60 * 1000);
        const dateStr = date.toISOString().split('T')[0];
        const dayPosts = postsByDate.get(dateStr) || [];

        const impressions = dayPosts.reduce((sum, p) => sum + p.impressionCount, 0);
        const likes = dayPosts.reduce((sum, p) => sum + p.likeCount, 0);
        const comments = dayPosts.reduce((sum, p) => sum + p.commentCount, 0);
        const shares = dayPosts.reduce((sum, p) => sum + p.shareCount, 0);
        const clicks = dayPosts.reduce((sum, p) => sum + p.clickCount, 0);
        const totalEngagement = likes + comments + shares;

        dailyData.push({
          date: dateStr,
          impressions,
          clicks,
          likes,
          comments,
          shares,
          followerCount: 0,
          engagementRate: impressions > 0 ? (totalEngagement / impressions) * 100 : 0,
        });
      }

      return dailyData;
    } catch (error) {
      logger.error('[LinkedInAnalytics] Error generating daily insights:', error);
      return [];
    }
  }

  /**
   * Calcule le taux d'engagement global
   */
  calculateEngagementRate(
    followerCount: number,
    postMetrics: LinkedInPostMetrics[]
  ): number {
    if (postMetrics.length === 0 || followerCount === 0) {
      return 0;
    }

    const totalEngagement = postMetrics.reduce(
      (sum, post) => sum + post.likeCount + post.commentCount + post.shareCount,
      0
    );

    const avgEngagementPerPost = totalEngagement / postMetrics.length;
    const engagementRate = (avgEngagementPerPost / followerCount) * 100;

    return parseFloat(engagementRate.toFixed(2));
  }
}

// Export singleton
export const linkedInAnalytics = new LinkedInAnalytics();
export default LinkedInAnalytics;

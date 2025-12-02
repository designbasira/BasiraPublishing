/**
 * Twitter/X Analytics Service
 * Récupère les métriques et insights depuis l'API Twitter v2
 *
 * NOTE: Twitter API v2 nécessite un accès payant (Basic $100/mois) pour les métriques
 */

import { logger } from '../../utils/logger';

export interface TwitterUserInsights {
  id: string;
  username: string;
  name: string;
  description?: string;
  profileImageUrl?: string;
  followersCount: number;
  followingCount: number;
  tweetCount: number;
  listedCount: number;
  verified: boolean;
  createdAt: string;
}

export interface TwitterTweetMetrics {
  id: string;
  text: string;
  createdAt: string;
  likeCount: number;
  retweetCount: number;
  replyCount: number;
  quoteCount: number;
  impressionCount: number;
  bookmarkCount?: number;
  engagement: number;
  mediaType?: 'photo' | 'video' | 'animated_gif';
  url?: string;
}

export interface TwitterDailyInsights {
  date: string;
  impressions: number;
  engagements: number;
  likes: number;
  retweets: number;
  replies: number;
  profileVisits: number;
  followerCount: number;
}

export class TwitterAnalytics {
  private readonly baseUrl = 'https://api.twitter.com/2';

  /**
   * Récupère les informations du profil Twitter
   */
  async getUserInsights(accessToken: string): Promise<TwitterUserInsights | null> {
    try {
      logger.info('[TwitterAnalytics] Fetching user info');

      const response = await fetch(
        `${this.baseUrl}/users/me?user.fields=created_at,description,id,name,profile_image_url,public_metrics,username,verified`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        logger.error('[TwitterAnalytics] User info error:', error);
        return null;
      }

      const data = await response.json();

      if (!data.data) {
        logger.error('[TwitterAnalytics] Invalid response:', data);
        return null;
      }

      const user = data.data;
      const metrics = user.public_metrics || {};

      return {
        id: user.id,
        username: user.username,
        name: user.name,
        description: user.description,
        profileImageUrl: user.profile_image_url,
        followersCount: metrics.followers_count || 0,
        followingCount: metrics.following_count || 0,
        tweetCount: metrics.tweet_count || 0,
        listedCount: metrics.listed_count || 0,
        verified: user.verified || false,
        createdAt: user.created_at,
      };
    } catch (error) {
      logger.error('[TwitterAnalytics] Error fetching user insights:', error);
      return null;
    }
  }

  /**
   * Récupère les tweets récents avec leurs métriques
   */
  async getTweetMetrics(
    accessToken: string,
    userId: string,
    maxResults: number = 20
  ): Promise<TwitterTweetMetrics[]> {
    try {
      logger.info('[TwitterAnalytics] Fetching tweets for user:', userId);

      const response = await fetch(
        `${this.baseUrl}/users/${userId}/tweets?max_results=${maxResults}&tweet.fields=created_at,public_metrics,non_public_metrics,organic_metrics&expansions=attachments.media_keys&media.fields=type`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        logger.error('[TwitterAnalytics] Tweets fetch error:', error);

        // Si c'est une erreur d'accès, essayer sans les métriques non-publiques
        if (response.status === 403) {
          return this.getTweetMetricsBasic(accessToken, userId, maxResults);
        }
        return [];
      }

      const data = await response.json();

      if (!data.data) {
        return [];
      }

      // Map media types
      const mediaMap = new Map<string, string>();
      if (data.includes?.media) {
        data.includes.media.forEach((media: any) => {
          mediaMap.set(media.media_key, media.type);
        });
      }

      return data.data.map((tweet: any) => {
        const publicMetrics = tweet.public_metrics || {};
        const nonPublicMetrics = tweet.non_public_metrics || {};
        const organicMetrics = tweet.organic_metrics || {};

        const likeCount = publicMetrics.like_count || 0;
        const retweetCount = publicMetrics.retweet_count || 0;
        const replyCount = publicMetrics.reply_count || 0;
        const quoteCount = publicMetrics.quote_count || 0;
        const impressions =
          nonPublicMetrics.impression_count ||
          organicMetrics.impression_count ||
          0;

        const totalEngagement = likeCount + retweetCount + replyCount + quoteCount;
        const engagement =
          impressions > 0 ? (totalEngagement / impressions) * 100 : 0;

        // Get media type if available
        let mediaType: 'photo' | 'video' | 'animated_gif' | undefined;
        if (tweet.attachments?.media_keys?.length > 0) {
          const type = mediaMap.get(tweet.attachments.media_keys[0]);
          if (type === 'photo' || type === 'video' || type === 'animated_gif') {
            mediaType = type;
          }
        }

        return {
          id: tweet.id,
          text: tweet.text,
          createdAt: tweet.created_at,
          likeCount,
          retweetCount,
          replyCount,
          quoteCount,
          impressionCount: impressions,
          bookmarkCount: publicMetrics.bookmark_count,
          engagement: parseFloat(engagement.toFixed(2)),
          mediaType,
          url: `https://twitter.com/i/status/${tweet.id}`,
        };
      });
    } catch (error) {
      logger.error('[TwitterAnalytics] Error fetching tweet metrics:', error);
      return [];
    }
  }

  /**
   * Version basique sans métriques non-publiques (pour les comptes sans accès premium)
   */
  private async getTweetMetricsBasic(
    accessToken: string,
    userId: string,
    maxResults: number
  ): Promise<TwitterTweetMetrics[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/users/${userId}/tweets?max_results=${maxResults}&tweet.fields=created_at,public_metrics`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        return [];
      }

      const data = await response.json();

      if (!data.data) {
        return [];
      }

      return data.data.map((tweet: any) => {
        const metrics = tweet.public_metrics || {};
        const totalEngagement =
          (metrics.like_count || 0) +
          (metrics.retweet_count || 0) +
          (metrics.reply_count || 0) +
          (metrics.quote_count || 0);

        return {
          id: tweet.id,
          text: tweet.text,
          createdAt: tweet.created_at,
          likeCount: metrics.like_count || 0,
          retweetCount: metrics.retweet_count || 0,
          replyCount: metrics.reply_count || 0,
          quoteCount: metrics.quote_count || 0,
          impressionCount: 0, // Non disponible sans accès premium
          engagement: 0,
          url: `https://twitter.com/i/status/${tweet.id}`,
        };
      });
    } catch (error) {
      logger.error('[TwitterAnalytics] Error fetching basic tweet metrics:', error);
      return [];
    }
  }

  /**
   * Génère des insights quotidiens basés sur les tweets
   */
  async getDailyInsights(
    accessToken: string,
    userId: string,
    days: number = 30
  ): Promise<TwitterDailyInsights[]> {
    try {
      logger.info('[TwitterAnalytics] Generating daily insights for', days, 'days');

      const [userInsights, tweetMetrics] = await Promise.all([
        this.getUserInsights(accessToken),
        this.getTweetMetrics(accessToken, userId, 100),
      ]);

      if (!userInsights) {
        return [];
      }

      // Grouper les tweets par date
      const tweetsByDate = new Map<string, TwitterTweetMetrics[]>();
      const now = Date.now();

      tweetMetrics.forEach((tweet) => {
        const date = tweet.createdAt.split('T')[0];
        if (!tweetsByDate.has(date)) {
          tweetsByDate.set(date, []);
        }
        tweetsByDate.get(date)!.push(tweet);
      });

      // Générer les données quotidiennes
      const dailyData: TwitterDailyInsights[] = [];

      for (let i = days - 1; i >= 0; i--) {
        const date = new Date(now - i * 24 * 60 * 60 * 1000);
        const dateStr = date.toISOString().split('T')[0];
        const dayTweets = tweetsByDate.get(dateStr) || [];

        const impressions = dayTweets.reduce(
          (sum, t) => sum + t.impressionCount,
          0
        );
        const likes = dayTweets.reduce((sum, t) => sum + t.likeCount, 0);
        const retweets = dayTweets.reduce((sum, t) => sum + t.retweetCount, 0);
        const replies = dayTweets.reduce((sum, t) => sum + t.replyCount, 0);
        const engagements = likes + retweets + replies;

        dailyData.push({
          date: dateStr,
          impressions,
          engagements,
          likes,
          retweets,
          replies,
          profileVisits: Math.floor(impressions * 0.05), // Estimation
          followerCount: userInsights.followersCount,
        });
      }

      return dailyData;
    } catch (error) {
      logger.error('[TwitterAnalytics] Error generating daily insights:', error);
      return [];
    }
  }

  /**
   * Calcule le taux d'engagement global
   */
  calculateEngagementRate(
    userInsights: TwitterUserInsights,
    tweetMetrics: TwitterTweetMetrics[]
  ): number {
    if (tweetMetrics.length === 0 || userInsights.followersCount === 0) {
      return 0;
    }

    const totalEngagement = tweetMetrics.reduce(
      (sum, tweet) =>
        sum + tweet.likeCount + tweet.retweetCount + tweet.replyCount,
      0
    );

    const avgEngagementPerTweet = totalEngagement / tweetMetrics.length;
    const engagementRate =
      (avgEngagementPerTweet / userInsights.followersCount) * 100;

    return parseFloat(engagementRate.toFixed(2));
  }
}

// Export singleton
export const twitterAnalytics = new TwitterAnalytics();
export default TwitterAnalytics;

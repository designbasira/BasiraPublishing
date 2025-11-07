/**
 * Instagram Analytics Service
 * Récupère les métriques et insights depuis l'API Instagram Graph
 */

export interface InstagramInsights {
  followerCount: number;
  followsCount: number;
  mediaCount: number;
  impressions: number;
  reach: number;
  profileViews: number;
  websiteClicks: number;
  emailContacts: number;
}

export interface InstagramMediaMetrics {
  id: string;
  caption: string;
  mediaType: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  mediaUrl: string;
  timestamp: string;
  permalink: string;
  likeCount: number;
  commentsCount: number;
  savedCount?: number;
  engagement: number;
  reach?: number;
  impressions?: number;
}

export interface InstagramDailyInsights {
  date: string;
  impressions: number;
  reach: number;
  profileViews: number;
  followerCount: number;
}

export class InstagramAnalytics {
  private baseUrl = 'https://graph.instagram.com';

  /**
   * Récupère les informations du profil Instagram
   */
  async getAccountInsights(accessToken: string, igUserId: string): Promise<InstagramInsights | null> {
    try {
      console.log('[InstagramAnalytics] Fetching account insights for user:', igUserId);

      // Get profile info
      const profileUrl = `${this.baseUrl}/${igUserId}?fields=username,followers_count,follows_count,media_count&access_token=${accessToken}`;
      console.log('[InstagramAnalytics] Fetching profile from:', profileUrl.replace(accessToken, 'TOKEN_HIDDEN'));

      const profileResponse = await fetch(profileUrl);

      if (!profileResponse.ok) {
        const error = await profileResponse.json();
        console.error('[InstagramAnalytics] Profile fetch error:', error);
        console.error('[InstagramAnalytics] Status:', profileResponse.status, profileResponse.statusText);
        return null;
      }

      const profileData = await profileResponse.json();
      console.log('[InstagramAnalytics] Profile data received:', profileData);

      // Get insights (requires Instagram Business account)
      let insights: any = {
        impressions: 0,
        reach: 0,
        profile_views: 0,
        website_clicks: 0,
        email_contacts: 0,
      };

      try {
        const insightsResponse = await fetch(
          `${this.baseUrl}/${igUserId}/insights?metric=impressions,reach,profile_views,website_clicks,email_contacts&period=day&access_token=${accessToken}`
        );

        if (insightsResponse.ok) {
          const insightsData = await insightsResponse.json();

          // Parse insights data
          if (insightsData.data) {
            insightsData.data.forEach((metric: any) => {
              if (metric.values && metric.values.length > 0) {
                const latestValue = metric.values[metric.values.length - 1].value;
                insights[metric.name] = latestValue;
              }
            });
          }
        }
      } catch (err) {
        console.warn('[InstagramAnalytics] Insights not available (may require Business account):', err);
      }

      return {
        followerCount: profileData.followers_count || 0,
        followsCount: profileData.follows_count || 0,
        mediaCount: profileData.media_count || 0,
        impressions: insights.impressions || 0,
        reach: insights.reach || 0,
        profileViews: insights.profile_views || 0,
        websiteClicks: insights.website_clicks || 0,
        emailContacts: insights.email_contacts || 0,
      };
    } catch (err) {
      console.error('[InstagramAnalytics] Error fetching account insights:', err);
      return null;
    }
  }

  /**
   * Récupère les métriques des posts récents
   */
  async getRecentMediaMetrics(accessToken: string, igUserId: string, limit: number = 25): Promise<InstagramMediaMetrics[]> {
    try {
      console.log('[InstagramAnalytics] Fetching recent media for user:', igUserId);

      const response = await fetch(
        `${this.baseUrl}/${igUserId}/media?fields=id,caption,media_type,media_url,thumbnail_url,timestamp,permalink,like_count,comments_count&limit=${limit}&access_token=${accessToken}`
      );

      if (!response.ok) {
        const error = await response.json();
        console.error('[InstagramAnalytics] Media fetch error:', error);
        return [];
      }

      const data = await response.json();

      if (!data.data || data.data.length === 0) {
        return [];
      }

      // Fetch insights for each media (requires Business account)
      const mediaWithMetrics = await Promise.all(
        data.data.map(async (media: any) => {
          let reach = 0;
          let impressions = 0;
          let saved = 0;

          try {
            const insightsResponse = await fetch(
              `${this.baseUrl}/${media.id}/insights?metric=reach,impressions,saved&access_token=${accessToken}`
            );

            if (insightsResponse.ok) {
              const insightsData = await insightsResponse.json();

              if (insightsData.data) {
                insightsData.data.forEach((metric: any) => {
                  if (metric.name === 'reach') reach = metric.values[0].value;
                  if (metric.name === 'impressions') impressions = metric.values[0].value;
                  if (metric.name === 'saved') saved = metric.values[0].value;
                });
              }
            }
          } catch (err) {
            console.warn(`[InstagramAnalytics] Insights not available for media ${media.id}`);
          }

          const likeCount = media.like_count || 0;
          const commentsCount = media.comments_count || 0;
          const engagementRate = reach > 0 ? ((likeCount + commentsCount + saved) / reach) * 100 : 0;

          return {
            id: media.id,
            caption: media.caption || '',
            mediaType: media.media_type,
            mediaUrl: media.media_url || media.thumbnail_url || '',
            timestamp: media.timestamp,
            permalink: media.permalink,
            likeCount,
            commentsCount,
            savedCount: saved,
            engagement: parseFloat(engagementRate.toFixed(2)),
            reach,
            impressions,
          };
        })
      );

      return mediaWithMetrics;
    } catch (err) {
      console.error('[InstagramAnalytics] Error fetching media metrics:', err);
      return [];
    }
  }

  /**
   * Récupère les insights sur une période (pour les graphiques temporels)
   */
  async getDailyInsights(accessToken: string, igUserId: string, days: number = 30): Promise<InstagramDailyInsights[]> {
    try {
      console.log('[InstagramAnalytics] Fetching daily insights for', days, 'days');

      // Instagram API permet de récupérer jusqu'à 30 jours de données
      const since = Math.floor(Date.now() / 1000) - (days * 24 * 60 * 60);
      const until = Math.floor(Date.now() / 1000);

      const response = await fetch(
        `${this.baseUrl}/${igUserId}/insights?metric=impressions,reach,profile_views&period=day&since=${since}&until=${until}&access_token=${accessToken}`
      );

      if (!response.ok) {
        console.warn('[InstagramAnalytics] Daily insights not available');
        return [];
      }

      const data = await response.json();

      if (!data.data || data.data.length === 0) {
        return [];
      }

      // Transform data into daily format
      const dailyData: { [date: string]: any } = {};

      data.data.forEach((metric: any) => {
        metric.values.forEach((value: any) => {
          const date = value.end_time.split('T')[0];
          if (!dailyData[date]) {
            dailyData[date] = {
              date,
              impressions: 0,
              reach: 0,
              profileViews: 0,
              followerCount: 0,
            };
          }

          if (metric.name === 'impressions') dailyData[date].impressions = value.value;
          if (metric.name === 'reach') dailyData[date].reach = value.value;
          if (metric.name === 'profile_views') dailyData[date].profileViews = value.value;
        });
      });

      return Object.values(dailyData).sort((a: any, b: any) =>
        new Date(a.date).getTime() - new Date(b.date).getTime()
      );
    } catch (err) {
      console.error('[InstagramAnalytics] Error fetching daily insights:', err);
      return [];
    }
  }

  /**
   * Calcule le taux d'engagement global
   */
  calculateEngagementRate(insights: InstagramInsights, mediaMetrics: InstagramMediaMetrics[]): number {
    if (mediaMetrics.length === 0 || insights.followerCount === 0) {
      return 0;
    }

    const totalEngagement = mediaMetrics.reduce((sum, media) =>
      sum + media.likeCount + media.commentsCount + (media.savedCount || 0), 0
    );

    const avgEngagementPerPost = totalEngagement / mediaMetrics.length;
    const engagementRate = (avgEngagementPerPost / insights.followerCount) * 100;

    return parseFloat(engagementRate.toFixed(2));
  }
}

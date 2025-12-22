/**
 * Facebook Analytics Service
 * Récupère les métriques et insights depuis l'API Facebook Graph
 */

export interface FacebookPageInsights {
  pageId: string;
  pageName: string;
  followerCount: number;
  fanCount: number;
  impressions: number;
  reach: number;
  engagement: number;
  postEngagements: number;
}

export interface FacebookPostMetrics {
  id: string;
  message: string;
  createdTime: string;
  permalink: string;
  type: string;
  fullPicture?: string;
  reactions: number;
  comments: number;
  shares: number;
  engagement: number;
  reach?: number;
  impressions?: number;
}

export interface FacebookDailyInsights {
  date: string;
  impressions: number;
  reach: number;
  engagement: number;
  pageViews: number;
}

export class FacebookAnalytics {
  private baseUrl = 'https://graph.facebook.com/v21.0';

  /**
   * Récupère le Page Access Token pour une page Facebook
   * L'API Insights nécessite un token de page, pas un token utilisateur
   */
  private async getPageAccessToken(userAccessToken: string, pageId?: string): Promise<{ pageId: string; pageToken: string; pageName: string } | null> {
    try {
      log.debug('Fetching page access token');

      const pagesResponse = await fetch(
        `${this.baseUrl}/me/accounts?fields=id,name,access_token&access_token=${userAccessToken}`
      );

      if (!pagesResponse.ok) {
        const error = await pagesResponse.json();
        log.error('Error fetching pages:', error);
        return null;
      }

      const pagesData = await pagesResponse.json();
      log.debug('Pages found:', pagesData.data?.length || 0);

      if (!pagesData.data || pagesData.data.length === 0) {
        log.warn('No Facebook Pages found. User needs to be admin of a Page.');
        return null;
      }

      // Si un pageId spécifique est demandé, le chercher
      let targetPage = pagesData.data[0];
      if (pageId) {
        const foundPage = pagesData.data.find((p: any) => p.id === pageId);
        if (foundPage) {
          targetPage = foundPage;
        }
      }

      log.debug('Using page:', targetPage.name, '(', targetPage.id, ')');

      return {
        pageId: targetPage.id,
        pageToken: targetPage.access_token,
        pageName: targetPage.name,
      };
    } catch (err) {
      log.error('Error getting page access token:', err);
      return null;
    }
  }

  /**
   * Récupère les informations et insights d'une page Facebook
   */
  async getPageInsights(accessToken: string, pageId?: string): Promise<FacebookPageInsights | null> {
    try {
      log.debug('Fetching page insights, pageId:', pageId);

      // Récupérer le Page Access Token (nécessaire pour les insights)
      const pageInfo = await this.getPageAccessToken(accessToken, pageId);

      if (!pageInfo) {
        log.error('Could not get page access token');
        return null;
      }

      const targetPageId = pageInfo.pageId;
      const pageToken = pageInfo.pageToken;

      // Get page info using the Page Token
      const pageUrl = `${this.baseUrl}/${targetPageId}?fields=id,name,fan_count,followers_count&access_token=${pageToken}`;
      log.debug('Fetching page info for:', targetPageId);

      const pageResponse = await fetch(pageUrl);

      if (!pageResponse.ok) {
        const error = await pageResponse.json();
        log.error('Page fetch error:', error);
        return null;
      }

      const pageData = await pageResponse.json();
      log.debug('Page data received:', pageData);

      // Get page insights using Page Token
      let insights = {
        impressions: 0,
        reach: 0,
        engagement: 0,
        post_engagements: 0,
      };

      try {
        const insightsResponse = await fetch(
          `${this.baseUrl}/${targetPageId}/insights?metric=page_impressions,page_post_engagements,page_engaged_users,page_views_total&period=day&access_token=${pageToken}`
        );

        if (insightsResponse.ok) {
          const insightsData = await insightsResponse.json();

          if (insightsData.data) {
            insightsData.data.forEach((metric: any) => {
              if (metric.values && metric.values.length > 0) {
                const latestValue = metric.values[metric.values.length - 1].value;

                if (metric.name === 'page_impressions') insights.impressions = latestValue;
                if (metric.name === 'page_post_engagements') insights.post_engagements = latestValue;
                if (metric.name === 'page_engaged_users') insights.engagement = latestValue;
              }
            });
          }
        } else {
          const error = await insightsResponse.json();
          log.warn('Insights error:', error);
        }
      } catch (err) {
        log.warn('Insights not available:', err);
      }

      return {
        pageId: targetPageId,
        pageName: pageInfo.pageName || pageData.name || 'Unknown',
        followerCount: pageData.followers_count || 0,
        fanCount: pageData.fan_count || 0,
        impressions: insights.impressions,
        reach: insights.reach,
        engagement: insights.engagement,
        postEngagements: insights.post_engagements,
      };
    } catch (err) {
      log.error('Error fetching page insights:', err);
      return null;
    }
  }

  /**
   * Récupère les métriques des posts récents
   */
  async getRecentPostMetrics(accessToken: string, pageId?: string, limit: number = 25): Promise<FacebookPostMetrics[]> {
    try {
      log.debug('Fetching recent posts');

      // Get Page Token (required for post insights)
      const pageInfo = await this.getPageAccessToken(accessToken, pageId);

      if (!pageInfo) {
        log.error('No page access token available');
        return [];
      }

      const targetPageId = pageInfo.pageId;
      const pageToken = pageInfo.pageToken;

      const response = await fetch(
        `${this.baseUrl}/${targetPageId}/posts?fields=id,message,created_time,permalink_url,type,full_picture,reactions.summary(true),comments.summary(true),shares&limit=${limit}&access_token=${pageToken}`
      );

      if (!response.ok) {
        const error = await response.json();
        log.error('Posts fetch error:', error);
        return [];
      }

      const data = await response.json();

      if (!data.data || data.data.length === 0) {
        return [];
      }

      // Process posts and fetch insights
      const postsWithMetrics = await Promise.all(
        data.data.map(async (post: any) => {
          let reach = 0;
          let impressions = 0;

          try {
            const insightsResponse = await fetch(
              `${this.baseUrl}/${post.id}/insights?metric=post_impressions,post_reach&access_token=${pageToken}`
            );

            if (insightsResponse.ok) {
              const insightsData = await insightsResponse.json();

              if (insightsData.data) {
                insightsData.data.forEach((metric: any) => {
                  if (metric.name === 'post_reach' && metric.values[0]) {
                    reach = metric.values[0].value;
                  }
                  if (metric.name === 'post_impressions' && metric.values[0]) {
                    impressions = metric.values[0].value;
                  }
                });
              }
            }
          } catch (err) {
            log.warn('Insights not available for post ${post.id}');
          }

          const reactions = post.reactions?.summary?.total_count || 0;
          const comments = post.comments?.summary?.total_count || 0;
          const shares = post.shares?.count || 0;
          const totalEngagement = reactions + comments + shares;
          const engagementRate = reach > 0 ? (totalEngagement / reach) * 100 : 0;

          return {
            id: post.id,
            message: post.message || '',
            createdTime: post.created_time,
            permalink: post.permalink_url || '',
            type: post.type || 'status',
            fullPicture: post.full_picture,
            reactions,
            comments,
            shares,
            engagement: parseFloat(engagementRate.toFixed(2)),
            reach,
            impressions,
          };
        })
      );

      return postsWithMetrics;
    } catch (err) {
      log.error('Error fetching post metrics:', err);
      return [];
    }
  }

  /**
   * Récupère les insights quotidiens sur une période
   */
  async getDailyInsights(accessToken: string, pageId?: string, days: number = 30): Promise<FacebookDailyInsights[]> {
    try {
      log.debug('Fetching daily insights for', days, 'days');

      // Get Page Token (required for page insights)
      const pageInfo = await this.getPageAccessToken(accessToken, pageId);

      if (!pageInfo) {
        log.warn('No page access token available for daily insights');
        return [];
      }

      const targetPageId = pageInfo.pageId;
      const pageToken = pageInfo.pageToken;

      const since = Math.floor(Date.now() / 1000) - (days * 24 * 60 * 60);
      const until = Math.floor(Date.now() / 1000);

      const response = await fetch(
        `${this.baseUrl}/${targetPageId}/insights?metric=page_impressions,page_posts_impressions,page_engaged_users,page_views_total&period=day&since=${since}&until=${until}&access_token=${pageToken}`
      );

      if (!response.ok) {
        log.warn('Daily insights not available');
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
              engagement: 0,
              pageViews: 0,
            };
          }

          if (metric.name === 'page_impressions') dailyData[date].impressions = value.value;
          if (metric.name === 'page_posts_impressions') dailyData[date].reach = value.value;
          if (metric.name === 'page_engaged_users') dailyData[date].engagement = value.value;
          if (metric.name === 'page_views_total') dailyData[date].pageViews = value.value;
        });
      });

      return Object.values(dailyData).sort((a: any, b: any) =>
        new Date(a.date).getTime() - new Date(b.date).getTime()
      );
    } catch (err) {
      log.error('Error fetching daily insights:', err);
      return [];
    }
  }

  /**
   * Calcule le taux d'engagement global
   */
  calculateEngagementRate(insights: FacebookPageInsights, postMetrics: FacebookPostMetrics[]): number {
    if (postMetrics.length === 0 || insights.fanCount === 0) {
      return 0;
    }

    const totalEngagement = postMetrics.reduce((sum, post) =>
      sum + post.reactions + post.comments + post.shares, 0
    );

    const avgEngagementPerPost = totalEngagement / postMetrics.length;
    const engagementRate = (avgEngagementPerPost / insights.fanCount) * 100;

    return parseFloat(engagementRate.toFixed(2));
  }
}

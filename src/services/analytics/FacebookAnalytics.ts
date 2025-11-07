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
   * Récupère les informations et insights d'une page Facebook
   */
  async getPageInsights(accessToken: string, pageId?: string): Promise<FacebookPageInsights | null> {
    try {
      console.log('[FacebookAnalytics] Fetching page insights, pageId:', pageId);

      // Si pas de pageId fourni, récupérer les pages de l'utilisateur
      let targetPageId = pageId;
      if (!targetPageId) {
        const pagesUrl = `${this.baseUrl}/me/accounts?access_token=${accessToken}`;
        console.log('[FacebookAnalytics] Fetching pages list');

        const pagesResponse = await fetch(pagesUrl);

        if (pagesResponse.ok) {
          const pagesData = await pagesResponse.json();
          console.log('[FacebookAnalytics] Pages data:', pagesData);
          if (pagesData.data && pagesData.data.length > 0) {
            targetPageId = pagesData.data[0].id;
            console.log('[FacebookAnalytics] Using first page:', targetPageId);
          }
        } else {
          const error = await pagesResponse.json();
          console.error('[FacebookAnalytics] Error fetching pages:', error);
        }
      }

      if (!targetPageId) {
        console.error('[FacebookAnalytics] No page ID available');
        return null;
      }

      // Get page info - first try with basic fields only
      let pageUrl = `${this.baseUrl}/${targetPageId}?fields=id,name,fan_count&access_token=${accessToken}`;
      console.log('[FacebookAnalytics] Fetching page info for:', targetPageId);

      let pageResponse = await fetch(pageUrl);
      let pageData: any = null;

      if (!pageResponse.ok) {
        const error = await pageResponse.json();
        console.error('[FacebookAnalytics] Page fetch error:', error);
        console.error('[FacebookAnalytics] Status:', pageResponse.status, pageResponse.statusText);

        // If the pageId from profile_data doesn't work, it might be a user profile instead of a page
        // Try to get pages from the accounts endpoint
        if (pageResponse.status === 400) {
          console.log('[FacebookAnalytics] PageId invalid, trying to fetch pages list...');
          const pagesResponse = await fetch(
            `${this.baseUrl}/me/accounts?access_token=${accessToken}`
          );

          if (pagesResponse.ok) {
            const pagesData = await pagesResponse.json();
            console.log('[FacebookAnalytics] Available pages:', pagesData);

            if (pagesData.data && pagesData.data.length > 0) {
              // Retry with first available page
              targetPageId = pagesData.data[0].id;
              console.log('[FacebookAnalytics] Retrying with page:', targetPageId);

              pageUrl = `${this.baseUrl}/${targetPageId}?fields=id,name,fan_count&access_token=${accessToken}`;
              pageResponse = await fetch(pageUrl);

              if (!pageResponse.ok) {
                console.error('[FacebookAnalytics] Retry also failed');
                return null;
              }

              pageData = await pageResponse.json();
              console.log('[FacebookAnalytics] Retry success:', pageData);
            } else {
              console.error('[FacebookAnalytics] No pages available for this account');
              return null;
            }
          } else {
            return null;
          }
        } else {
          return null;
        }
      } else {
        pageData = await pageResponse.json();
        console.log('[FacebookAnalytics] Page data received:', pageData);
      }

      // Get page insights
      let insights = {
        impressions: 0,
        reach: 0,
        engagement: 0,
        post_engagements: 0,
      };

      try {
        const insightsResponse = await fetch(
          `${this.baseUrl}/${targetPageId}/insights?metric=page_impressions,page_post_engagements,page_engaged_users,page_views_total&period=day&access_token=${accessToken}`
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
        }
      } catch (err) {
        console.warn('[FacebookAnalytics] Insights not available:', err);
      }

      if (!pageData) {
        console.error('[FacebookAnalytics] No page data available');
        return null;
      }

      return {
        pageId: targetPageId,
        pageName: pageData.name || 'Unknown',
        followerCount: pageData.followers_count || 0,
        fanCount: pageData.fan_count || 0,
        impressions: insights.impressions,
        reach: insights.reach,
        engagement: insights.engagement,
        postEngagements: insights.post_engagements,
      };
    } catch (err) {
      console.error('[FacebookAnalytics] Error fetching page insights:', err);
      return null;
    }
  }

  /**
   * Récupère les métriques des posts récents
   */
  async getRecentPostMetrics(accessToken: string, pageId?: string, limit: number = 25): Promise<FacebookPostMetrics[]> {
    try {
      console.log('[FacebookAnalytics] Fetching recent posts');

      // Get page ID if not provided
      let targetPageId = pageId;
      if (!targetPageId) {
        const pagesResponse = await fetch(
          `${this.baseUrl}/me/accounts?access_token=${accessToken}`
        );

        if (pagesResponse.ok) {
          const pagesData = await pagesResponse.json();
          if (pagesData.data && pagesData.data.length > 0) {
            targetPageId = pagesData.data[0].id;
          }
        }
      }

      if (!targetPageId) {
        console.error('[FacebookAnalytics] No page ID available');
        return [];
      }

      const response = await fetch(
        `${this.baseUrl}/${targetPageId}/posts?fields=id,message,created_time,permalink_url,type,full_picture,reactions.summary(true),comments.summary(true),shares&limit=${limit}&access_token=${accessToken}`
      );

      if (!response.ok) {
        const error = await response.json();
        console.error('[FacebookAnalytics] Posts fetch error:', error);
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
              `${this.baseUrl}/${post.id}/insights?metric=post_impressions,post_reach&access_token=${accessToken}`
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
            console.warn(`[FacebookAnalytics] Insights not available for post ${post.id}`);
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
      console.error('[FacebookAnalytics] Error fetching post metrics:', err);
      return [];
    }
  }

  /**
   * Récupère les insights quotidiens sur une période
   */
  async getDailyInsights(accessToken: string, pageId?: string, days: number = 30): Promise<FacebookDailyInsights[]> {
    try {
      console.log('[FacebookAnalytics] Fetching daily insights for', days, 'days');

      // Get page ID if not provided
      let targetPageId = pageId;
      if (!targetPageId) {
        const pagesResponse = await fetch(
          `${this.baseUrl}/me/accounts?access_token=${accessToken}`
        );

        if (pagesResponse.ok) {
          const pagesData = await pagesResponse.json();
          if (pagesData.data && pagesData.data.length > 0) {
            targetPageId = pagesData.data[0].id;
          }
        }
      }

      if (!targetPageId) {
        return [];
      }

      const since = Math.floor(Date.now() / 1000) - (days * 24 * 60 * 60);
      const until = Math.floor(Date.now() / 1000);

      const response = await fetch(
        `${this.baseUrl}/${targetPageId}/insights?metric=page_impressions,page_posts_impressions,page_engaged_users,page_views_total&period=day&since=${since}&until=${until}&access_token=${accessToken}`
      );

      if (!response.ok) {
        console.warn('[FacebookAnalytics] Daily insights not available');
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
      console.error('[FacebookAnalytics] Error fetching daily insights:', err);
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

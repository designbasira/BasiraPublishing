/**
 * YouTube Analytics Service
 * Récupère les métriques et insights depuis l'API YouTube Data v3
 */

export interface YouTubeChannelInsights {
  channelId: string;
  channelName: string;
  subscriberCount: number;
  viewCount: number;
  videoCount: number;
  customUrl?: string;
  thumbnailUrl?: string;
}

export interface YouTubeVideoMetrics {
  id: string;
  title: string;
  description: string;
  publishedAt: string;
  thumbnailUrl: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  engagement: number;
  permalink: string;
}

export interface YouTubeDailyInsights {
  date: string;
  views: number;
  estimatedMinutesWatched: number;
  subscribersGained: number;
  subscribersLost: number;
}

export class YouTubeAnalytics {
  private baseUrl = 'https://www.googleapis.com/youtube/v3';
  private analyticsUrl = 'https://youtubeanalytics.googleapis.com/v2';

  /**
   * Récupère les informations et statistiques de la chaîne YouTube
   */
  async getChannelInsights(accessToken: string): Promise<YouTubeChannelInsights | null> {
    try {
      console.log('[YouTubeAnalytics] Fetching channel insights');

      const response = await fetch(
        `${this.baseUrl}/channels?part=snippet,statistics&mine=true`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        console.error('[YouTubeAnalytics] Channel fetch error:', error);
        return null;
      }

      const data = await response.json();

      if (!data.items || data.items.length === 0) {
        console.error('[YouTubeAnalytics] No channel found');
        return null;
      }

      const channel = data.items[0];
      const stats = channel.statistics || {};
      const snippet = channel.snippet || {};

      console.log('[YouTubeAnalytics] Channel data received:', {
        id: channel.id,
        name: snippet.title,
        subscribers: stats.subscriberCount,
      });

      return {
        channelId: channel.id,
        channelName: snippet.title || 'Unknown',
        subscriberCount: parseInt(stats.subscriberCount) || 0,
        viewCount: parseInt(stats.viewCount) || 0,
        videoCount: parseInt(stats.videoCount) || 0,
        customUrl: snippet.customUrl,
        thumbnailUrl: snippet.thumbnails?.default?.url,
      };
    } catch (err) {
      console.error('[YouTubeAnalytics] Error fetching channel insights:', err);
      return null;
    }
  }

  /**
   * Récupère les métriques des vidéos récentes
   */
  async getRecentVideoMetrics(accessToken: string, limit: number = 10): Promise<YouTubeVideoMetrics[]> {
    try {
      console.log('[YouTubeAnalytics] Fetching recent videos');

      // First, get the uploads playlist
      const channelResponse = await fetch(
        `${this.baseUrl}/channels?part=contentDetails&mine=true`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (!channelResponse.ok) {
        console.error('[YouTubeAnalytics] Error fetching channel contentDetails');
        return [];
      }

      const channelData = await channelResponse.json();

      if (!channelData.items || channelData.items.length === 0) {
        return [];
      }

      const uploadsPlaylistId = channelData.items[0].contentDetails?.relatedPlaylists?.uploads;

      if (!uploadsPlaylistId) {
        console.error('[YouTubeAnalytics] No uploads playlist found');
        return [];
      }

      // Get videos from uploads playlist
      const playlistResponse = await fetch(
        `${this.baseUrl}/playlistItems?part=snippet&playlistId=${uploadsPlaylistId}&maxResults=${limit}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (!playlistResponse.ok) {
        console.error('[YouTubeAnalytics] Error fetching playlist items');
        return [];
      }

      const playlistData = await playlistResponse.json();

      if (!playlistData.items || playlistData.items.length === 0) {
        return [];
      }

      // Get video IDs
      const videoIds = playlistData.items.map((item: any) => item.snippet.resourceId.videoId).join(',');

      // Get statistics for each video
      const statsResponse = await fetch(
        `${this.baseUrl}/videos?part=snippet,statistics&id=${videoIds}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (!statsResponse.ok) {
        console.error('[YouTubeAnalytics] Error fetching video statistics');
        return [];
      }

      const statsData = await statsResponse.json();

      if (!statsData.items) {
        return [];
      }

      return statsData.items.map((video: any) => {
        const stats = video.statistics || {};
        const snippet = video.snippet || {};
        const views = parseInt(stats.viewCount) || 0;
        const likes = parseInt(stats.likeCount) || 0;
        const comments = parseInt(stats.commentCount) || 0;
        const engagement = views > 0 ? ((likes + comments) / views) * 100 : 0;

        return {
          id: video.id,
          title: snippet.title || '',
          description: snippet.description || '',
          publishedAt: snippet.publishedAt,
          thumbnailUrl: snippet.thumbnails?.medium?.url || snippet.thumbnails?.default?.url || '',
          viewCount: views,
          likeCount: likes,
          commentCount: comments,
          engagement: parseFloat(engagement.toFixed(2)),
          permalink: `https://www.youtube.com/watch?v=${video.id}`,
        };
      });
    } catch (err) {
      console.error('[YouTubeAnalytics] Error fetching video metrics:', err);
      return [];
    }
  }

  /**
   * Récupère les insights quotidiens via YouTube Analytics API
   * Note: Nécessite le scope yt-analytics.readonly
   */
  async getDailyInsights(accessToken: string, channelId: string, days: number = 30): Promise<YouTubeDailyInsights[]> {
    try {
      console.log('[YouTubeAnalytics] Fetching daily insights for', days, 'days');

      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const startDateStr = startDate.toISOString().split('T')[0];
      const endDateStr = endDate.toISOString().split('T')[0];

      const response = await fetch(
        `${this.analyticsUrl}/reports?` +
        `ids=channel==${channelId}` +
        `&startDate=${startDateStr}` +
        `&endDate=${endDateStr}` +
        `&metrics=views,estimatedMinutesWatched,subscribersGained,subscribersLost` +
        `&dimensions=day` +
        `&sort=day`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        console.warn('[YouTubeAnalytics] Daily insights not available:', error);
        // Return empty array if analytics not available
        return [];
      }

      const data = await response.json();

      if (!data.rows) {
        return [];
      }

      return data.rows.map((row: any[]) => ({
        date: row[0],
        views: row[1] || 0,
        estimatedMinutesWatched: row[2] || 0,
        subscribersGained: row[3] || 0,
        subscribersLost: row[4] || 0,
      }));
    } catch (err) {
      console.error('[YouTubeAnalytics] Error fetching daily insights:', err);
      return [];
    }
  }

  /**
   * Calcule le taux d'engagement global
   */
  calculateEngagementRate(videoMetrics: YouTubeVideoMetrics[]): number {
    if (videoMetrics.length === 0) {
      return 0;
    }

    const totalViews = videoMetrics.reduce((sum, video) => sum + video.viewCount, 0);
    const totalEngagement = videoMetrics.reduce(
      (sum, video) => sum + video.likeCount + video.commentCount,
      0
    );

    if (totalViews === 0) {
      return 0;
    }

    const engagementRate = (totalEngagement / totalViews) * 100;
    return parseFloat(engagementRate.toFixed(2));
  }
}

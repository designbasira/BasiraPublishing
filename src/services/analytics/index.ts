/**
 * Analytics Services Index
 * Export centralisé de tous les services d'analytics
 */

// Facebook
export { FacebookAnalytics } from './FacebookAnalytics';
export type {
  FacebookPageInsights,
  FacebookPostMetrics,
  FacebookDailyInsights,
} from './FacebookAnalytics';

// Instagram
export { InstagramAnalytics } from './InstagramAnalytics';
export type {
  InstagramInsights,
  InstagramMediaMetrics,
  InstagramDailyInsights,
} from './InstagramAnalytics';

// YouTube
export { YouTubeAnalytics } from './YouTubeAnalytics';
export type {
  YouTubeChannelInsights,
  YouTubeVideoMetrics,
  YouTubeDailyInsights,
} from './YouTubeAnalytics';

// TikTok
export { TikTokAnalytics, tiktokAnalytics } from './TikTokAnalytics';
export type {
  TikTokUserInsights,
  TikTokVideoMetrics,
  TikTokDailyInsights,
  TikTokCreatorInsights,
} from './TikTokAnalytics';

// Twitter
export { TwitterAnalytics, twitterAnalytics } from './TwitterAnalytics';
export type {
  TwitterUserInsights,
  TwitterTweetMetrics,
  TwitterDailyInsights,
} from './TwitterAnalytics';

// LinkedIn
export { LinkedInAnalytics, linkedInAnalytics } from './LinkedInAnalytics';
export type {
  LinkedInProfileInsights,
  LinkedInOrganizationInsights,
  LinkedInPostMetrics,
  LinkedInDailyInsights,
} from './LinkedInAnalytics';

// Pinterest
export { PinterestAnalytics, pinterestAnalytics } from './PinterestAnalytics';
export type {
  PinterestUserInsights,
  PinterestPinMetrics,
  PinterestBoardMetrics,
  PinterestDailyInsights,
} from './PinterestAnalytics';

// Unified Analytics Service
export { UnifiedAnalyticsService, unifiedAnalytics } from './UnifiedAnalyticsService';
export type {
  UnifiedAccountInsights,
  UnifiedPostMetrics,
  UnifiedDailyInsights,
  AnalyticsSummary,
} from './UnifiedAnalyticsService';

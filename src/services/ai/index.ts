/**
 * Services d'Intelligence Artificielle
 *
 * AI-001 à AI-004: Fonctionnalités IA pour la création de contenu
 */

export { AIContentService } from './AIContentService';
export type {
  AIProvider,
  AIConfig,
  ContentGenerationRequest,
  ContentGenerationResponse,
  ContentRewriteRequest,
  ContentImprovementSuggestion,
} from './AIContentService';

export { HashtagService } from './HashtagService';
export type {
  HashtagSuggestion,
  HashtagAnalysis,
  TrendingHashtag,
} from './HashtagService';

export { SentimentService } from './SentimentService';
export type {
  SentimentType,
  EmotionType,
  SentimentResult,
  CommentAnalysis,
  SentimentReport,
} from './SentimentService';

export { OptimalTimeService } from './OptimalTimeService';
export type {
  DayOfWeek,
  Platform,
  TimeSlot,
  OptimalTimeResult,
  EngagementData,
  AudienceInsights,
} from './OptimalTimeService';

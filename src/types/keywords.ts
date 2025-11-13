/**
 * Types pour le système de recherche de mots-clés et hashtags
 */

import { SocialPlatform } from './social';

export type KeywordType = 'keyword' | 'hashtag';

export type TrendDirection = 'up' | 'down' | 'stable';

export type Language = 'fr' | 'en' | 'es' | 'de' | 'it' | 'pt' | 'ar';

export interface KeywordSuggestion {
  id: string;
  text: string;
  type: KeywordType;
  platform: SocialPlatform;
  volume: number; // Volume de recherche estimé
  trend: TrendDirection;
  engagement: number; // Score d'engagement (0-100)
  competition: 'low' | 'medium' | 'high';
  relatedHashtags?: string[];
  lastUpdated: Date;
}

export interface KeywordSearchParams {
  query: string;
  platforms: SocialPlatform[];
  includeTrendingHashtags: boolean;
  language: Language;
  type?: KeywordType; // Filtrer par type
}

export interface KeywordQuery {
  id: string;
  user_id: string;
  query: string;
  platforms: SocialPlatform[];
  language: Language;
  include_trending: boolean;
  results_count: number;
  created_at: Date;
  updated_at: Date;
}

export interface PlatformKeywordStats {
  platform: SocialPlatform;
  totalSuggestions: number;
  avgVolume: number;
  avgEngagement: number;
  topHashtags: string[];
}

export interface TrendingHashtag {
  hashtag: string;
  platform: SocialPlatform;
  volume: number;
  posts24h: number;
  engagement: number;
  trend: TrendDirection;
  category?: string;
}

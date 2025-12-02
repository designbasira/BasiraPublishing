/**
 * Hooks React pour les services AI
 *
 * Fournit des hooks réactifs pour utiliser les services AI dans les composants
 */

import { useState, useCallback, useEffect } from 'react';
import {
  AIContentService,
  ContentGenerationRequest,
  ContentGenerationResponse,
  ContentImprovementSuggestion,
} from '../services/ai/AIContentService';
import {
  HashtagService,
  HashtagAnalysis,
  TrendingHashtag,
} from '../services/ai/HashtagService';
import {
  SentimentService,
  CommentAnalysis,
  SentimentReport,
} from '../services/ai/SentimentService';
import {
  OptimalTimeService,
  Platform,
  OptimalTimeResult,
  EngagementData,
} from '../services/ai/OptimalTimeService';

// === Hook pour la génération de contenu ===
export function useContentGeneration() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ContentGenerationResponse | null>(null);

  const generate = useCallback(async (request: ContentGenerationRequest) => {
    setIsGenerating(true);
    setError(null);

    try {
      const response = await AIContentService.generateContent(request);
      setResult(response);
      return response;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur de génération';
      setError(message);
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  const rewrite = useCallback(async (
    originalContent: string,
    instruction: string,
    platform?: string
  ) => {
    setIsGenerating(true);
    setError(null);

    try {
      const response = await AIContentService.rewriteContent({
        originalContent,
        instruction,
        platform,
      });
      setResult(response);
      return response;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur de réécriture';
      setError(message);
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  const generateVariants = useCallback(async (
    content: string,
    count: number = 3,
    platform?: string
  ) => {
    setIsGenerating(true);
    setError(null);

    try {
      return await AIContentService.generateVariants(content, count, platform);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur de génération';
      setError(message);
      return [];
    } finally {
      setIsGenerating(false);
    }
  }, []);

  const clear = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return {
    isGenerating,
    error,
    result,
    generate,
    rewrite,
    generateVariants,
    clear,
  };
}

// === Hook pour les suggestions de contenu ===
export function useContentSuggestions(content: string) {
  const [suggestions, setSuggestions] = useState<ContentImprovementSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!content || content.length < 10) {
      setSuggestions([]);
      return;
    }

    const timeoutId = setTimeout(async () => {
      setIsLoading(true);
      try {
        const result = await AIContentService.improveContent(content);
        setSuggestions(result);
      } catch {
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    }, 1000); // Debounce de 1 seconde

    return () => clearTimeout(timeoutId);
  }, [content]);

  return { suggestions, isLoading };
}

// === Hook pour les hashtags ===
export function useHashtags(platform: string = 'instagram') {
  const [analysis, setAnalysis] = useState<HashtagAnalysis | null>(null);
  const [trending, setTrending] = useState<TrendingHashtag[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyzeContent = useCallback(async (
    content: string,
    existingHashtags: string[] = []
  ) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await HashtagService.analyzeAndSuggest(content, platform, existingHashtags);
      setAnalysis(result);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur d\'analyse';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [platform]);

  const fetchTrending = useCallback(async (category?: string, region?: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await HashtagService.getTrendingHashtags(platform, category, region);
      setTrending(result);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur de chargement';
      setError(message);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [platform]);

  const checkBanned = useCallback((hashtag: string) => {
    return HashtagService.isBannedHashtag(hashtag, platform);
  }, [platform]);

  return {
    analysis,
    trending,
    isLoading,
    error,
    analyzeContent,
    fetchTrending,
    checkBanned,
  };
}

// === Hook pour l'analyse de sentiment ===
export function useSentimentAnalysis() {
  const [report, setReport] = useState<SentimentReport | null>(null);
  const [comments, setComments] = useState<CommentAnalysis[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyzeComments = useCallback(async (
    rawComments: { id: string; text: string; author?: string; timestamp?: Date }[]
  ) => {
    setIsAnalyzing(true);
    setError(null);

    try {
      const analyzed = SentimentService.analyzeComments(rawComments);
      setComments(analyzed);

      const reportData = SentimentService.generateReport(analyzed);
      setReport(reportData);

      return { comments: analyzed, report: reportData };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur d\'analyse';
      setError(message);
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  const analyzeText = useCallback((text: string) => {
    return SentimentService.analyze(text);
  }, []);

  const getPriorityComments = useCallback(() => {
    return comments.filter(c => c.priority === 'urgent' || c.priority === 'high');
  }, [comments]);

  const getQuestions = useCallback(() => {
    return comments.filter(c => c.isQuestion);
  }, [comments]);

  return {
    report,
    comments,
    isAnalyzing,
    error,
    analyzeComments,
    analyzeText,
    getPriorityComments,
    getQuestions,
  };
}

// === Hook pour les horaires optimaux ===
export function useOptimalTimes(platform: Platform = 'instagram') {
  const [optimalTimes, setOptimalTimes] = useState<OptimalTimeResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOptimalTimes = useCallback(async (
    historicalData?: EngagementData[],
    timezone?: string
  ) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await OptimalTimeService.getOptimalTimes(
        platform,
        historicalData,
        undefined,
        timezone
      );
      setOptimalTimes(result);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur de chargement';
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [platform]);

  const predictEngagement = useCallback((
    day: Parameters<typeof OptimalTimeService.predictEngagement>[1],
    hour: number,
    historicalData?: EngagementData[]
  ) => {
    return OptimalTimeService.predictEngagement(platform, day, hour, historicalData);
  }, [platform]);

  const generateSchedule = useCallback((
    postsPerWeek: number,
    preferences?: Parameters<typeof OptimalTimeService.generatePublishingSchedule>[2]
  ) => {
    return OptimalTimeService.generatePublishingSchedule(platform, postsPerWeek, preferences);
  }, [platform]);

  const getPeakHours = useCallback(() => {
    return OptimalTimeService.getPeakHours(platform);
  }, [platform]);

  // Charger les données au montage
  useEffect(() => {
    fetchOptimalTimes();
  }, [fetchOptimalTimes]);

  return {
    optimalTimes,
    isLoading,
    error,
    fetchOptimalTimes,
    predictEngagement,
    generateSchedule,
    getPeakHours,
  };
}

// === Hook combiné pour l'assistant AI ===
export function useAIAssistant() {
  const content = useContentGeneration();
  const sentiment = useSentimentAnalysis();

  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Vérifier que les services sont prêts
    setIsReady(true);
  }, []);

  return {
    isReady,
    content,
    sentiment,
    // Méthodes utilitaires
    summarize: AIContentService.summarize.bind(AIContentService),
    translate: AIContentService.translate.bind(AIContentService),
    generateIdeas: AIContentService.generateIdeas.bind(AIContentService),
    adaptForPlatform: AIContentService.adaptForPlatform.bind(AIContentService),
  };
}

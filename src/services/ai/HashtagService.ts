/**
 * Service de suggestions de hashtags intelligentes
 *
 * AI-002: Suggestions de hashtags basées sur l'IA et les tendances
 */

export interface HashtagSuggestion {
  tag: string;
  relevanceScore: number; // 0-100
  popularity: 'low' | 'medium' | 'high' | 'viral';
  category: string;
  avgEngagement?: number;
  recentPosts?: number;
  isNiche?: boolean;
  isBanned?: boolean;
}

export interface HashtagAnalysis {
  hashtags: HashtagSuggestion[];
  recommendedCount: number;
  categories: { name: string; tags: string[] }[];
  warnings: string[];
  bestCombination: string[];
}

export interface TrendingHashtag {
  tag: string;
  platform: string;
  trendScore: number;
  growth: 'rising' | 'stable' | 'declining';
  region?: string;
  relatedTags: string[];
}

// Base de données locale de hashtags populaires par catégorie
const HASHTAG_DATABASE: Record<string, { tags: string[]; popularity: number }> = {
  business: {
    tags: ['entrepreneur', 'business', 'startup', 'success', 'motivation', 'hustle', 'ceo', 'leadership'],
    popularity: 85,
  },
  lifestyle: {
    tags: ['lifestyle', 'life', 'love', 'happy', 'instagood', 'beautiful', 'photooftheday'],
    popularity: 95,
  },
  technology: {
    tags: ['tech', 'technology', 'innovation', 'digital', 'ai', 'coding', 'developer', 'programming'],
    popularity: 80,
  },
  marketing: {
    tags: ['marketing', 'digitalmarketing', 'socialmedia', 'branding', 'contentmarketing', 'seo'],
    popularity: 75,
  },
  food: {
    tags: ['food', 'foodie', 'foodporn', 'yummy', 'delicious', 'cooking', 'recipe', 'homemade'],
    popularity: 90,
  },
  fitness: {
    tags: ['fitness', 'gym', 'workout', 'health', 'fitnessmotivation', 'training', 'fit', 'muscle'],
    popularity: 88,
  },
  travel: {
    tags: ['travel', 'wanderlust', 'adventure', 'explore', 'travelphotography', 'vacation', 'trip'],
    popularity: 92,
  },
  fashion: {
    tags: ['fashion', 'style', 'ootd', 'fashionblogger', 'outfit', 'streetstyle', 'fashionista'],
    popularity: 87,
  },
  art: {
    tags: ['art', 'artist', 'artwork', 'creative', 'design', 'drawing', 'illustration', 'painting'],
    popularity: 82,
  },
  photography: {
    tags: ['photography', 'photo', 'photographer', 'photooftheday', 'naturephotography', 'portrait'],
    popularity: 89,
  },
};

// Hashtags bannis ou shadowbannés sur certaines plateformes
const BANNED_HASHTAGS: Record<string, string[]> = {
  instagram: [
    'adulting', 'alone', 'armparty', 'beautyblogger', 'books', 'costumes',
    'curvygirls', 'date', 'dm', 'easter', 'elevator', 'fishnets',
  ],
  tiktok: [],
  twitter: [],
};

// Limites de hashtags par plateforme
const PLATFORM_LIMITS: Record<string, { min: number; max: number; optimal: number }> = {
  instagram: { min: 3, max: 30, optimal: 11 },
  twitter: { min: 1, max: 4, optimal: 2 },
  linkedin: { min: 1, max: 5, optimal: 3 },
  facebook: { min: 1, max: 10, optimal: 3 },
  tiktok: { min: 2, max: 8, optimal: 4 },
  youtube: { min: 3, max: 15, optimal: 8 },
};

class HashtagServiceClass {
  /**
   * Analyse un texte et suggère des hashtags pertinents
   */
  async analyzeAndSuggest(
    content: string,
    platform: string = 'instagram',
    existingHashtags: string[] = []
  ): Promise<HashtagAnalysis> {
    const keywords = this.extractKeywords(content);
    const categories = this.identifyCategories(keywords);
    const suggestions = this.generateSuggestions(keywords, categories, platform);

    // Filtrer les hashtags existants et bannis
    const filteredSuggestions = suggestions.filter(
      s => !existingHashtags.includes(s.tag) && !this.isBannedHashtag(s.tag, platform)
    );

    const warnings = this.generateWarnings(existingHashtags, platform);
    const bestCombination = this.selectBestCombination(filteredSuggestions, platform);

    return {
      hashtags: filteredSuggestions.slice(0, 30),
      recommendedCount: PLATFORM_LIMITS[platform]?.optimal || 5,
      categories: categories.map(cat => ({
        name: cat,
        tags: HASHTAG_DATABASE[cat]?.tags || [],
      })),
      warnings,
      bestCombination,
    };
  }

  /**
   * Génère des hashtags basés sur une image (mock - nécessiterait vision AI)
   */
  async analyzeImage(_imageUrl: string, platform: string = 'instagram'): Promise<HashtagSuggestion[]> {
    // En production, utiliser un service de vision AI
    // Pour l'instant, retourne des hashtags génériques de photographie
    return this.generateSuggestions(['photo', 'image'], ['photography'], platform);
  }

  /**
   * Récupère les hashtags tendance
   */
  async getTrendingHashtags(
    platform: string = 'instagram',
    category?: string,
    region?: string
  ): Promise<TrendingHashtag[]> {
    // En production, utiliser une API de tendances
    // Mock pour le développement
    const trending: TrendingHashtag[] = [];
    const categories = category ? [category] : Object.keys(HASHTAG_DATABASE);

    for (const cat of categories.slice(0, 3)) {
      const catData = HASHTAG_DATABASE[cat];
      if (catData) {
        for (const tag of catData.tags.slice(0, 5)) {
          trending.push({
            tag,
            platform,
            trendScore: Math.floor(Math.random() * 100),
            growth: ['rising', 'stable', 'declining'][Math.floor(Math.random() * 3)] as any,
            region,
            relatedTags: catData.tags.filter(t => t !== tag).slice(0, 3),
          });
        }
      }
    }

    return trending.sort((a, b) => b.trendScore - a.trendScore);
  }

  /**
   * Vérifie si un hashtag est banni
   */
  isBannedHashtag(hashtag: string, platform: string = 'instagram'): boolean {
    const banned = BANNED_HASHTAGS[platform] || [];
    return banned.includes(hashtag.toLowerCase().replace('#', ''));
  }

  /**
   * Analyse les performances historiques des hashtags
   */
  async analyzeHashtagPerformance(
    hashtag: string,
    _platform: string = 'instagram'
  ): Promise<{
    avgLikes: number;
    avgComments: number;
    competitionLevel: 'low' | 'medium' | 'high';
    bestTimeToUse: string[];
    relatedHashtags: string[];
  }> {
    // Mock - en production, analyser les données réelles
    return {
      avgLikes: Math.floor(Math.random() * 1000) + 100,
      avgComments: Math.floor(Math.random() * 100) + 10,
      competitionLevel: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as any,
      bestTimeToUse: ['09:00', '12:00', '18:00'],
      relatedHashtags: this.findRelatedHashtags(hashtag),
    };
  }

  /**
   * Génère une stratégie de hashtags
   */
  generateHashtagStrategy(
    platform: string,
    niche: string,
    accountSize: 'small' | 'medium' | 'large'
  ): {
    primaryHashtags: string[];
    secondaryHashtags: string[];
    nicheHashtags: string[];
    rotationStrategy: string;
  } {
    const limits = PLATFORM_LIMITS[platform] || { optimal: 10 };
    const nicheData = HASHTAG_DATABASE[niche] || HASHTAG_DATABASE.lifestyle;

    // Stratégie basée sur la taille du compte
    const strategy = {
      small: { primary: 2, secondary: 3, niche: 5 },
      medium: { primary: 3, secondary: 4, niche: 4 },
      large: { primary: 4, secondary: 4, niche: 2 },
    };

    const counts = strategy[accountSize];

    return {
      primaryHashtags: nicheData.tags.slice(0, counts.primary),
      secondaryHashtags: nicheData.tags.slice(counts.primary, counts.primary + counts.secondary),
      nicheHashtags: this.generateNicheHashtags(niche, counts.niche),
      rotationStrategy: this.getRotationAdvice(accountSize, limits.optimal),
    };
  }

  /**
   * Crée des groupes de hashtags sauvegardables
   */
  createHashtagGroup(
    name: string,
    hashtags: string[],
    platform: string
  ): {
    name: string;
    hashtags: string[];
    platform: string;
    characterCount: number;
    isValid: boolean;
    warnings: string[];
  } {
    const limits = PLATFORM_LIMITS[platform] || { max: 30 };
    const warnings: string[] = [];

    if (hashtags.length > limits.max) {
      warnings.push(`Trop de hashtags (${hashtags.length}/${limits.max})`);
    }

    const bannedTags = hashtags.filter(t => this.isBannedHashtag(t, platform));
    if (bannedTags.length > 0) {
      warnings.push(`Hashtags potentiellement bannis: ${bannedTags.join(', ')}`);
    }

    const formattedTags = hashtags.map(t => t.startsWith('#') ? t : `#${t}`);
    const text = formattedTags.join(' ');

    return {
      name,
      hashtags: formattedTags,
      platform,
      characterCount: text.length,
      isValid: warnings.length === 0,
      warnings,
    };
  }

  // === Méthodes privées ===

  private extractKeywords(content: string): string[] {
    // Nettoyer et tokeniser le contenu
    const words = content
      .toLowerCase()
      .replace(/[^\w\sàâäéèêëïîôùûüç]/g, '')
      .split(/\s+/)
      .filter(w => w.length > 3);

    // Supprimer les mots communs
    const stopWords = ['pour', 'avec', 'dans', 'cette', 'votre', 'notre', 'plus', 'très'];
    return [...new Set(words.filter(w => !stopWords.includes(w)))];
  }

  private identifyCategories(keywords: string[]): string[] {
    const categoryScores: Record<string, number> = {};

    for (const category of Object.keys(HASHTAG_DATABASE)) {
      const catData = HASHTAG_DATABASE[category];
      let score = 0;

      for (const keyword of keywords) {
        for (const tag of catData.tags) {
          if (tag.includes(keyword) || keyword.includes(tag)) {
            score += 1;
          }
        }
      }

      if (score > 0) {
        categoryScores[category] = score;
      }
    }

    return Object.entries(categoryScores)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([cat]) => cat);
  }

  private generateSuggestions(
    keywords: string[],
    categories: string[],
    platform: string
  ): HashtagSuggestion[] {
    const suggestions: HashtagSuggestion[] = [];

    // Ajouter des hashtags des catégories identifiées
    for (const category of categories) {
      const catData = HASHTAG_DATABASE[category];
      if (catData) {
        for (const tag of catData.tags) {
          suggestions.push({
            tag,
            relevanceScore: Math.min(100, catData.popularity + Math.random() * 10),
            popularity: catData.popularity > 85 ? 'high' : catData.popularity > 70 ? 'medium' : 'low',
            category,
            isNiche: catData.popularity < 70,
            isBanned: this.isBannedHashtag(tag, platform),
          });
        }
      }
    }

    // Générer des hashtags basés sur les mots-clés
    for (const keyword of keywords) {
      if (keyword.length > 4 && !suggestions.some(s => s.tag === keyword)) {
        suggestions.push({
          tag: keyword,
          relevanceScore: 60 + Math.random() * 20,
          popularity: 'low',
          category: 'custom',
          isNiche: true,
          isBanned: this.isBannedHashtag(keyword, platform),
        });
      }
    }

    return suggestions
      .filter(s => !s.isBanned)
      .sort((a, b) => b.relevanceScore - a.relevanceScore);
  }

  private generateWarnings(existingHashtags: string[], platform: string): string[] {
    const warnings: string[] = [];
    const limits = PLATFORM_LIMITS[platform];

    if (limits && existingHashtags.length > limits.max) {
      warnings.push(`Vous avez ${existingHashtags.length} hashtags, le maximum recommandé est ${limits.max}`);
    }

    const banned = existingHashtags.filter(h => this.isBannedHashtag(h, platform));
    if (banned.length > 0) {
      warnings.push(`Hashtags potentiellement bannis détectés: ${banned.join(', ')}`);
    }

    const duplicates = existingHashtags.filter((h, i) =>
      existingHashtags.findIndex(x => x.toLowerCase() === h.toLowerCase()) !== i
    );
    if (duplicates.length > 0) {
      warnings.push(`Hashtags en double: ${duplicates.join(', ')}`);
    }

    return warnings;
  }

  private selectBestCombination(
    suggestions: HashtagSuggestion[],
    platform: string
  ): string[] {
    const limits = PLATFORM_LIMITS[platform] || { optimal: 10 };
    const optimal = limits.optimal;

    // Sélectionner un mix de hashtags populaires et de niche
    const popular = suggestions.filter(s => s.popularity === 'high').slice(0, Math.ceil(optimal * 0.3));
    const medium = suggestions.filter(s => s.popularity === 'medium').slice(0, Math.ceil(optimal * 0.4));
    const niche = suggestions.filter(s => s.isNiche).slice(0, Math.ceil(optimal * 0.3));

    return [...popular, ...medium, ...niche]
      .slice(0, optimal)
      .map(s => s.tag);
  }

  private findRelatedHashtags(hashtag: string): string[] {
    const tag = hashtag.toLowerCase().replace('#', '');

    for (const category of Object.keys(HASHTAG_DATABASE)) {
      const catData = HASHTAG_DATABASE[category];
      if (catData.tags.includes(tag)) {
        return catData.tags.filter(t => t !== tag).slice(0, 5);
      }
    }

    return [];
  }

  private generateNicheHashtags(niche: string, count: number): string[] {
    const nicheVariations = [
      `${niche}tips`,
      `${niche}life`,
      `${niche}community`,
      `${niche}lovers`,
      `${niche}daily`,
      `${niche}inspiration`,
      `${niche}goals`,
    ];

    return nicheVariations.slice(0, count);
  }

  private getRotationAdvice(accountSize: string, optimalCount: number): string {
    if (accountSize === 'small') {
      return `Utilisez ${optimalCount} hashtags et faites-les tourner tous les 3 posts. Mélangez 30% populaires, 40% moyens, 30% niche.`;
    }
    if (accountSize === 'medium') {
      return `Créez 3-4 groupes de hashtags et alternez entre eux. Gardez 2-3 hashtags de marque constants.`;
    }
    return `Privilégiez les hashtags de marque et de niche. Les hashtags très populaires ne vous aideront pas à être découvert.`;
  }
}

export const HashtagService = new HashtagServiceClass();

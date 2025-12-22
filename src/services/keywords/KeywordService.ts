/**
 * Service de recherche de mots-clés et hashtags
 * Fournit des suggestions basées sur des données statiques
 * Prépare l'intégration future des APIs officielles
 */

import {
  KeywordSearchParams,
  KeywordSuggestion,
  TrendingHashtag,
  TrendDirection,
  Language,
} from "../../types/keywords";
import { SocialPlatform } from "../../types/social";

import { createModuleLogger } from '../../utils/logger';

const log = createModuleLogger('KeywordService');

// Données statiques de mots-clés tendance par plateforme
const MOCK_KEYWORDS_BY_PLATFORM: Record<
  SocialPlatform,
  Array<{ keyword: string; isHashtag: boolean }>
> = {
  instagram: [
    { keyword: "#reels", isHashtag: true },
    { keyword: "#instagood", isHashtag: true },
    { keyword: "#photooftheday", isHashtag: true },
    { keyword: "#fashion", isHashtag: true },
    { keyword: "#beautiful", isHashtag: true },
    { keyword: "lifestyle", isHashtag: false },
    { keyword: "travel", isHashtag: false },
    { keyword: "food", isHashtag: false },
  ],
  tiktok: [
    { keyword: "#fyp", isHashtag: true },
    { keyword: "#foryou", isHashtag: true },
    { keyword: "#viral", isHashtag: true },
    { keyword: "#trending", isHashtag: true },
    { keyword: "#duet", isHashtag: true },
    { keyword: "dance", isHashtag: false },
    { keyword: "comedy", isHashtag: false },
    { keyword: "tutorial", isHashtag: false },
  ],
  facebook: [
    { keyword: "#motivation", isHashtag: true },
    { keyword: "#business", isHashtag: true },
    { keyword: "#entrepreneur", isHashtag: true },
    { keyword: "success", isHashtag: false },
    { keyword: "inspiration", isHashtag: false },
    { keyword: "family", isHashtag: false },
  ],
  youtube: [
    { keyword: "#shorts", isHashtag: true },
    { keyword: "#tutorial", isHashtag: true },
    { keyword: "#review", isHashtag: true },
    { keyword: "vlog", isHashtag: false },
    { keyword: "gaming", isHashtag: false },
    { keyword: "tech", isHashtag: false },
  ],
  twitter: [
    { keyword: "#breaking", isHashtag: true },
    { keyword: "#news", isHashtag: true },
    { keyword: "#trending", isHashtag: true },
    { keyword: "politics", isHashtag: false },
    { keyword: "technology", isHashtag: false },
  ],
  linkedin: [
    { keyword: "#leadership", isHashtag: true },
    { keyword: "#career", isHashtag: true },
    { keyword: "#hiring", isHashtag: true },
    { keyword: "networking", isHashtag: false },
    { keyword: "innovation", isHashtag: false },
  ],
  pinterest: [
    { keyword: "#diy", isHashtag: true },
    { keyword: "#recipe", isHashtag: true },
    { keyword: "#homedecor", isHashtag: true },
    { keyword: "craft", isHashtag: false },
    { keyword: "design", isHashtag: false },
  ],
  reddit: [
    { keyword: "#AMA", isHashtag: true },
    { keyword: "#discussion", isHashtag: true },
    { keyword: "memes", isHashtag: false },
    { keyword: "gaming", isHashtag: false },
  ],
  snapchat: [
    { keyword: "#snap", isHashtag: true },
    { keyword: "filter", isHashtag: false },
  ],
  whatsapp: [
    { keyword: "status", isHashtag: false },
    { keyword: "group", isHashtag: false },
  ],
  threads: [
    { keyword: "#trending", isHashtag: true },
    { keyword: "discussion", isHashtag: false },
  ],
  telegram: [
    { keyword: "channel", isHashtag: false },
    { keyword: "group", isHashtag: false },
  ],
};

// Hashtags tendance globaux
const TRENDING_HASHTAGS = [
  "#viral",
  "#trending",
  "#explorepage",
  "#fyp",
  "#foryou",
  "#love",
  "#instagood",
  "#fashion",
  "#photooftheday",
  "#art",
  "#photography",
  "#beautiful",
  "#nature",
  "#picoftheday",
  "#happy",
  "#follow",
  "#cute",
  "#tbt",
  "#like4like",
  "#travel",
];

class KeywordService {
  /**
   * Recherche de mots-clés et hashtags
   */
  async searchKeywords(
    params: KeywordSearchParams
  ): Promise<KeywordSuggestion[]> {
    const { query, platforms, type } = params;

    const results: KeywordSuggestion[] = [];

    // Pour chaque plateforme sélectionnée
    for (const platform of platforms) {
      const platformKeywords = MOCK_KEYWORDS_BY_PLATFORM[platform] || [];

      // Filtrer les mots-clés correspondant à la recherche
      const matches = platformKeywords.filter((kw) => {
        // Filtrer par type si spécifié
        if (type === "hashtag" && !kw.isHashtag) return false;
        if (type === "keyword" && kw.isHashtag) return false;

        // Recherche insensible à la casse
        return kw.keyword.toLowerCase().includes(query.toLowerCase());
      });

      // Ajouter les résultats
      for (const match of matches) {
        results.push(
          this.generateSuggestion(
            match.keyword,
            platform,
            match.isHashtag ? "hashtag" : "keyword"
          )
        );
      }

      // Si pas de résultat exact, générer des suggestions basées sur la requête
      if (matches.length === 0 && query.trim()) {
        // Ajouter la requête elle-même comme suggestion
        results.push(
          this.generateSuggestion(
            query.startsWith("#") ? query : `#${query}`,
            platform,
            "hashtag"
          )
        );

        // Ajouter des variations
        if (!query.startsWith("#")) {
          results.push(
            this.generateSuggestion(query, platform, "keyword")
          );
        }
      }
    }

    // Trier par volume (décroissant)
    results.sort((a, b) => b.volume - a.volume);

    // Limiter à 50 résultats
    return results.slice(0, 50);
  }

  /**
   * Générer une suggestion avec des données aléatoires réalistes
   */
  private generateSuggestion(
    text: string,
    platform: SocialPlatform,
    type: "keyword" | "hashtag"
  ): KeywordSuggestion {
    // Volumes réalistes par plateforme
    const volumeRanges: Record<SocialPlatform, [number, number]> = {
      instagram: [10000, 500000],
      tiktok: [50000, 1000000],
      facebook: [5000, 300000],
      youtube: [20000, 600000],
      twitter: [10000, 400000],
      linkedin: [1000, 50000],
      pinterest: [5000, 200000],
      reddit: [1000, 100000],
      snapchat: [5000, 150000],
      whatsapp: [1000, 50000],
      threads: [5000, 200000],
      telegram: [1000, 50000],
    };

    const [minVol, maxVol] = volumeRanges[platform];
    const volume = Math.floor(
      Math.random() * (maxVol - minVol) + minVol
    );

    // Tendance aléatoire (favoriser "up")
    const trends: TrendDirection[] = ["up", "stable", "down"];
    const trendWeights = [0.6, 0.3, 0.1]; // 60% up, 30% stable, 10% down
    const trend = this.weightedRandom(trends, trendWeights);

    // Engagement aléatoire (plus élevé pour hashtags tendance)
    const engagement = Math.floor(Math.random() * 30) + 40; // 40-70%

    // Compétition
    const competitions: Array<"low" | "medium" | "high"> = [
      "low",
      "medium",
      "high",
    ];
    const competition = competitions[Math.floor(Math.random() * 3)];

    return {
      id: `${platform}-${text}-${Date.now()}`,
      text,
      type,
      platform,
      volume,
      trend,
      engagement,
      competition,
      relatedHashtags: type === "keyword" ? this.getRelatedHashtags(text) : [],
      lastUpdated: new Date(),
    };
  }

  /**
   * Sélection aléatoire avec poids
   */
  private weightedRandom<T>(items: T[], weights: number[]): T {
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    let random = Math.random() * totalWeight;

    for (let i = 0; i < items.length; i++) {
      random -= weights[i];
      if (random <= 0) {
        return items[i];
      }
    }

    return items[items.length - 1];
  }

  /**
   * Obtenir des hashtags liés à un mot-clé
   */
  private getRelatedHashtags(keyword: string): string[] {
    const generic = ["#trending", "#viral", "#popular"];

    // Hashtags spécifiques selon le mot-clé
    const specific: Record<string, string[]> = {
      travel: ["#wanderlust", "#adventure", "#explore"],
      food: ["#foodie", "#yummy", "#delicious"],
      fashion: ["#style", "#ootd", "#fashionista"],
      fitness: ["#workout", "#gym", "#healthy"],
      tech: ["#innovation", "#gadgets", "#technology"],
    };

    const keyLower = keyword.toLowerCase().replace("#", "");
    const related = specific[keyLower] || generic;

    return related.slice(0, 3);
  }

  /**
   * Obtenir les hashtags tendance
   */
  async getTrendingHashtags(
    platforms: SocialPlatform[],
    language: Language
  ): Promise<TrendingHashtag[]> {
    const trending: TrendingHashtag[] = [];

    // Pour chaque plateforme
    for (const platform of platforms) {
      // Sélectionner aléatoirement 5-10 hashtags tendance
      const count = Math.floor(Math.random() * 6) + 5; // 5-10
      const shuffled = [...TRENDING_HASHTAGS].sort(
        () => Math.random() - 0.5
      );
      const selected = shuffled.slice(0, count);

      for (const hashtag of selected) {
        trending.push({
          hashtag,
          platform,
          volume: Math.floor(Math.random() * 900000) + 100000, // 100K-1M
          posts24h: Math.floor(Math.random() * 10000) + 1000, // 1K-11K
          engagement: Math.floor(Math.random() * 30) + 50, // 50-80%
          trend: ["up", "stable", "down"][Math.floor(Math.random() * 3)] as TrendDirection,
          category: this.getHashtagCategory(hashtag),
        });
      }
    }

    // Trier par volume
    trending.sort((a, b) => b.volume - a.volume);

    return trending;
  }

  /**
   * Déterminer la catégorie d'un hashtag
   */
  private getHashtagCategory(hashtag: string): string {
    const categories: Record<string, string> = {
      "#viral": "Tendance",
      "#trending": "Tendance",
      "#fashion": "Mode",
      "#food": "Cuisine",
      "#travel": "Voyage",
      "#fitness": "Santé",
      "#tech": "Technologie",
      "#art": "Art",
      "#photography": "Photographie",
      "#nature": "Nature",
    };

    return categories[hashtag] || "Général";
  }

  /**
   * Sauvegarder une requête (pour historique)
   * Cette fonction sera appelée depuis le composant
   */
  async saveQuery(
    userId: string,
    query: string,
    platforms: SocialPlatform[],
    resultsCount: number
  ): Promise<void> {
    // Implémenté dans le composant avec Supabase
    log.debug('Saving query:', { userId, query, platforms, resultsCount });
  }

  /**
   * Obtenir les statistiques par plateforme
   */
  async getPlatformStats(platforms: SocialPlatform[]): Promise<any> {
    // Statistiques simulées
    return platforms.map((platform) => ({
      platform,
      totalKeywords: Math.floor(Math.random() * 1000) + 500,
      avgVolume: Math.floor(Math.random() * 100000) + 50000,
      trending: Math.floor(Math.random() * 50) + 20,
    }));
  }
}

export const keywordService = new KeywordService();

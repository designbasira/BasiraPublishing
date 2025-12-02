/**
 * Service d'analyse de sentiment des commentaires
 *
 * AI-003: Analyse de sentiment basée sur l'IA
 */

export type SentimentType = 'positive' | 'negative' | 'neutral' | 'mixed';
export type EmotionType = 'joy' | 'sadness' | 'anger' | 'fear' | 'surprise' | 'disgust' | 'trust' | 'anticipation';

export interface SentimentResult {
  sentiment: SentimentType;
  score: number; // -1 à 1
  confidence: number; // 0 à 1
  emotions: { emotion: EmotionType; score: number }[];
  keywords: { word: string; sentiment: SentimentType }[];
}

export interface CommentAnalysis {
  id: string;
  text: string;
  sentiment: SentimentResult;
  isSpam: boolean;
  isQuestion: boolean;
  requiresResponse: boolean;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  suggestedResponse?: string;
  language: string;
  author?: string;
  timestamp?: Date;
}

export interface SentimentReport {
  totalComments: number;
  sentimentDistribution: Record<SentimentType, number>;
  averageScore: number;
  emotionBreakdown: Record<EmotionType, number>;
  topPositiveKeywords: string[];
  topNegativeKeywords: string[];
  trendsOverTime: { date: string; score: number }[];
  actionableInsights: string[];
  priorityComments: CommentAnalysis[];
}

// Dictionnaires de sentiment (français et anglais)
const POSITIVE_WORDS: Record<string, number> = {
  // Français
  'super': 0.8, 'génial': 0.9, 'excellent': 0.9, 'parfait': 0.95, 'magnifique': 0.85,
  'bravo': 0.8, 'merci': 0.6, 'adore': 0.9, 'aime': 0.7, 'fantastique': 0.9,
  'incroyable': 0.85, 'formidable': 0.85, 'top': 0.7, 'cool': 0.6, 'bien': 0.5,
  'beau': 0.6, 'belle': 0.6, 'joli': 0.5, 'content': 0.6, 'heureux': 0.7,
  'félicitations': 0.8, 'inspirant': 0.7, 'motivant': 0.7, 'utile': 0.5,
  // Anglais
  'great': 0.8, 'amazing': 0.9, 'awesome': 0.85, 'love': 0.8, 'perfect': 0.95,
  'beautiful': 0.7, 'wonderful': 0.85, 'fantastic': 0.9, 'excellent': 0.9,
  'good': 0.5, 'nice': 0.5, 'best': 0.8, 'happy': 0.7, 'thanks': 0.6,
};

const NEGATIVE_WORDS: Record<string, number> = {
  // Français
  'nul': -0.8, 'mauvais': -0.7, 'horrible': -0.9, 'déteste': -0.9, 'moche': -0.6,
  'déçu': -0.7, 'décevant': -0.7, 'ennuyeux': -0.5, 'inutile': -0.6, 'arnaque': -0.9,
  'faux': -0.5, 'mensonge': -0.8, 'problème': -0.4, 'erreur': -0.4, 'bug': -0.5,
  'lent': -0.4, 'cher': -0.3, 'compliqué': -0.3, 'difficile': -0.2, 'pire': -0.8,
  // Anglais
  'bad': -0.7, 'terrible': -0.9, 'awful': -0.85, 'hate': -0.9, 'ugly': -0.6,
  'disappointed': -0.7, 'boring': -0.5, 'useless': -0.6, 'scam': -0.9, 'fake': -0.5,
  'wrong': -0.5, 'slow': -0.4, 'expensive': -0.3, 'worst': -0.8, 'problem': -0.4,
};

const INTENSIFIERS: Record<string, number> = {
  'très': 1.3, 'vraiment': 1.4, 'tellement': 1.5, 'absolument': 1.6, 'extrêmement': 1.7,
  'plutôt': 0.8, 'assez': 0.7, 'un peu': 0.5, 'légèrement': 0.4,
  'very': 1.3, 'really': 1.4, 'so': 1.5, 'absolutely': 1.6, 'extremely': 1.7,
  'quite': 0.8, 'somewhat': 0.7, 'slightly': 0.4,
};

const NEGATORS = ['ne', 'pas', 'non', 'jamais', 'rien', 'not', 'never', 'no', "n't", 'dont'];

const SPAM_INDICATORS = [
  'click here', 'free money', 'win now', 'limited time',
  'cliquez ici', 'argent gratuit', 'gagnez maintenant',
  'follow me', 'check my profile', 'dm me', 'suivez-moi',
  /\b(http|www)\S+/i, /\d{4,}/,
];

const QUESTION_INDICATORS = ['?', 'comment', 'pourquoi', 'quand', 'où', 'qui', 'quoi', 'combien',
  'how', 'why', 'when', 'where', 'who', 'what', 'which'];

class SentimentServiceClass {
  /**
   * Analyse le sentiment d'un texte
   */
  analyze(text: string): SentimentResult {
    const words = this.tokenize(text);
    let totalScore = 0;
    let wordCount = 0;
    const emotions: Record<EmotionType, number> = {
      joy: 0, sadness: 0, anger: 0, fear: 0,
      surprise: 0, disgust: 0, trust: 0, anticipation: 0,
    };
    const keywords: { word: string; sentiment: SentimentType }[] = [];

    let negation = false;
    let intensifier = 1;

    for (let i = 0; i < words.length; i++) {
      const word = words[i].toLowerCase();

      // Vérifier les négations
      if (NEGATORS.includes(word)) {
        negation = true;
        continue;
      }

      // Vérifier les intensificateurs
      if (INTENSIFIERS[word]) {
        intensifier = INTENSIFIERS[word];
        continue;
      }

      // Calculer le score du mot
      let wordScore = 0;
      if (POSITIVE_WORDS[word]) {
        wordScore = POSITIVE_WORDS[word];
        emotions.joy += wordScore;
        emotions.trust += wordScore * 0.5;
      } else if (NEGATIVE_WORDS[word]) {
        wordScore = NEGATIVE_WORDS[word];
        if (wordScore < -0.5) {
          emotions.anger += Math.abs(wordScore) * 0.5;
          emotions.disgust += Math.abs(wordScore) * 0.3;
        }
        emotions.sadness += Math.abs(wordScore) * 0.3;
      }

      if (wordScore !== 0) {
        // Appliquer la négation et l'intensificateur
        if (negation) {
          wordScore *= -0.8;
          negation = false;
        }
        wordScore *= intensifier;
        intensifier = 1;

        totalScore += wordScore;
        wordCount++;

        keywords.push({
          word,
          sentiment: wordScore > 0 ? 'positive' : 'negative',
        });
      }
    }

    // Analyser les emojis
    const emojiScore = this.analyzeEmojis(text);
    totalScore += emojiScore.score;
    if (emojiScore.score !== 0) wordCount++;

    // Calculer le score final
    const averageScore = wordCount > 0 ? totalScore / wordCount : 0;
    const normalizedScore = Math.max(-1, Math.min(1, averageScore));

    // Détecter la surprise
    if (text.includes('!') || /wow|whoa|omg/i.test(text)) {
      emotions.surprise += 0.5;
    }

    // Normaliser les émotions
    const maxEmotion = Math.max(...Object.values(emotions));
    const normalizedEmotions = Object.entries(emotions)
      .map(([emotion, score]) => ({
        emotion: emotion as EmotionType,
        score: maxEmotion > 0 ? score / maxEmotion : 0,
      }))
      .filter(e => e.score > 0)
      .sort((a, b) => b.score - a.score);

    return {
      sentiment: this.classifySentiment(normalizedScore),
      score: normalizedScore,
      confidence: this.calculateConfidence(wordCount, words.length),
      emotions: normalizedEmotions,
      keywords: keywords.slice(0, 10),
    };
  }

  /**
   * Analyse un commentaire en profondeur
   */
  analyzeComment(
    id: string,
    text: string,
    author?: string,
    timestamp?: Date
  ): CommentAnalysis {
    const sentiment = this.analyze(text);
    const isSpam = this.detectSpam(text);
    const isQuestion = this.detectQuestion(text);
    const language = this.detectLanguage(text);

    const priority = this.calculatePriority(sentiment, isQuestion, isSpam);
    const requiresResponse = isQuestion || sentiment.score < -0.5 || priority === 'urgent';

    return {
      id,
      text,
      sentiment,
      isSpam,
      isQuestion,
      requiresResponse,
      priority,
      suggestedResponse: requiresResponse ? this.generateResponseSuggestion(sentiment, isQuestion) : undefined,
      language,
      author,
      timestamp,
    };
  }

  /**
   * Analyse en lot plusieurs commentaires
   */
  analyzeComments(
    comments: { id: string; text: string; author?: string; timestamp?: Date }[]
  ): CommentAnalysis[] {
    return comments.map(c => this.analyzeComment(c.id, c.text, c.author, c.timestamp));
  }

  /**
   * Génère un rapport de sentiment
   */
  generateReport(comments: CommentAnalysis[]): SentimentReport {
    const distribution: Record<SentimentType, number> = {
      positive: 0, negative: 0, neutral: 0, mixed: 0,
    };

    const emotionTotals: Record<EmotionType, number> = {
      joy: 0, sadness: 0, anger: 0, fear: 0,
      surprise: 0, disgust: 0, trust: 0, anticipation: 0,
    };

    const positiveKeywords: Record<string, number> = {};
    const negativeKeywords: Record<string, number> = {};
    let totalScore = 0;

    for (const comment of comments) {
      distribution[comment.sentiment.sentiment]++;
      totalScore += comment.sentiment.score;

      for (const emotion of comment.sentiment.emotions) {
        emotionTotals[emotion.emotion] += emotion.score;
      }

      for (const keyword of comment.sentiment.keywords) {
        if (keyword.sentiment === 'positive') {
          positiveKeywords[keyword.word] = (positiveKeywords[keyword.word] || 0) + 1;
        } else {
          negativeKeywords[keyword.word] = (negativeKeywords[keyword.word] || 0) + 1;
        }
      }
    }

    // Insights actionnables
    const insights = this.generateInsights(distribution, emotionTotals, comments);

    // Commentaires prioritaires
    const priorityComments = comments
      .filter(c => c.priority === 'urgent' || c.priority === 'high')
      .sort((a, b) => {
        const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      });

    return {
      totalComments: comments.length,
      sentimentDistribution: distribution,
      averageScore: comments.length > 0 ? totalScore / comments.length : 0,
      emotionBreakdown: emotionTotals,
      topPositiveKeywords: this.getTopKeywords(positiveKeywords, 10),
      topNegativeKeywords: this.getTopKeywords(negativeKeywords, 10),
      trendsOverTime: this.calculateTrends(comments),
      actionableInsights: insights,
      priorityComments,
    };
  }

  /**
   * Compare le sentiment entre plusieurs posts
   */
  comparePosts(
    posts: { id: string; comments: CommentAnalysis[] }[]
  ): {
    postId: string;
    averageScore: number;
    commentCount: number;
    dominantSentiment: SentimentType;
  }[] {
    return posts.map(post => {
      const scores = post.comments.map(c => c.sentiment.score);
      const avgScore = scores.length > 0
        ? scores.reduce((a, b) => a + b, 0) / scores.length
        : 0;

      const sentimentCounts: Record<SentimentType, number> = {
        positive: 0, negative: 0, neutral: 0, mixed: 0,
      };
      post.comments.forEach(c => sentimentCounts[c.sentiment.sentiment]++);

      const dominantSentiment = (Object.entries(sentimentCounts)
        .sort((a, b) => b[1] - a[1])[0]?.[0] || 'neutral') as SentimentType;

      return {
        postId: post.id,
        averageScore: avgScore,
        commentCount: post.comments.length,
        dominantSentiment,
      };
    });
  }

  // === Méthodes privées ===

  private tokenize(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^\w\sàâäéèêëïîôùûüç'-]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length > 1);
  }

  private classifySentiment(score: number): SentimentType {
    if (score > 0.2) return 'positive';
    if (score < -0.2) return 'negative';
    if (Math.abs(score) < 0.1) return 'neutral';
    return 'mixed';
  }

  private calculateConfidence(matchedWords: number, totalWords: number): number {
    if (totalWords === 0) return 0;
    const ratio = matchedWords / totalWords;
    return Math.min(1, ratio * 2);
  }

  private analyzeEmojis(text: string): { score: number; count: number } {
    const positiveEmojis = /[😀😁😂🤣😃😄😅😆😉😊😋😎😍🥰😘😗☺😙😚🙂🤗🤩🤤😇🥳🎉❤️💕💖💗💙💚💛💜🧡💯👍👏🙌💪✨⭐🌟]/g;
    const negativeEmojis = /[😞😔😟😕🙁☹️😣😖😫😩🥺😢😭😤😠😡🤬😈👿💀☠️💔👎😱😨😰]/g;

    const positiveCount = (text.match(positiveEmojis) || []).length;
    const negativeCount = (text.match(negativeEmojis) || []).length;

    const totalEmojis = positiveCount + negativeCount;
    if (totalEmojis === 0) return { score: 0, count: 0 };

    const score = (positiveCount * 0.5 - negativeCount * 0.5) / totalEmojis;
    return { score, count: totalEmojis };
  }

  private detectSpam(text: string): boolean {
    const lowerText = text.toLowerCase();

    for (const indicator of SPAM_INDICATORS) {
      if (indicator instanceof RegExp) {
        if (indicator.test(text)) return true;
      } else {
        if (lowerText.includes(indicator)) return true;
      }
    }

    // Trop de majuscules
    const upperRatio = (text.match(/[A-Z]/g) || []).length / text.length;
    if (upperRatio > 0.5 && text.length > 10) return true;

    // Répétition excessive
    if (/(.)\1{4,}/.test(text)) return true;

    return false;
  }

  private detectQuestion(text: string): boolean {
    const lowerText = text.toLowerCase();
    return QUESTION_INDICATORS.some(q => lowerText.includes(q));
  }

  private detectLanguage(text: string): string {
    const frenchWords = ['le', 'la', 'les', 'un', 'une', 'de', 'du', 'des', 'et', 'ou', 'que', 'qui', 'est', 'sont'];
    const englishWords = ['the', 'a', 'an', 'of', 'and', 'or', 'that', 'which', 'is', 'are', 'to', 'for'];

    const words = text.toLowerCase().split(/\s+/);
    let frCount = 0;
    let enCount = 0;

    for (const word of words) {
      if (frenchWords.includes(word)) frCount++;
      if (englishWords.includes(word)) enCount++;
    }

    return frCount > enCount ? 'fr' : 'en';
  }

  private calculatePriority(
    sentiment: SentimentResult,
    isQuestion: boolean,
    isSpam: boolean
  ): 'low' | 'medium' | 'high' | 'urgent' {
    if (isSpam) return 'low';

    if (sentiment.score < -0.7 || sentiment.emotions.some(e => e.emotion === 'anger' && e.score > 0.7)) {
      return 'urgent';
    }

    if (sentiment.score < -0.4 || isQuestion) {
      return 'high';
    }

    if (sentiment.score < 0 || sentiment.sentiment === 'mixed') {
      return 'medium';
    }

    return 'low';
  }

  private generateResponseSuggestion(sentiment: SentimentResult, isQuestion: boolean): string {
    if (isQuestion) {
      return 'Merci pour votre question ! [Répondre à la question spécifique]';
    }

    if (sentiment.score < -0.5) {
      return 'Nous sommes désolés pour votre expérience. Nous aimerions en savoir plus pour nous améliorer. Pourriez-vous nous contacter en privé ?';
    }

    if (sentiment.score < 0) {
      return 'Merci pour votre retour. Nous prenons en compte vos remarques pour nous améliorer.';
    }

    return 'Merci beaucoup pour votre commentaire ! 🙏';
  }

  private getTopKeywords(keywords: Record<string, number>, limit: number): string[] {
    return Object.entries(keywords)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([word]) => word);
  }

  private calculateTrends(comments: CommentAnalysis[]): { date: string; score: number }[] {
    const byDate: Record<string, { total: number; count: number }> = {};

    for (const comment of comments) {
      if (comment.timestamp) {
        const date = comment.timestamp.toISOString().split('T')[0];
        if (!byDate[date]) byDate[date] = { total: 0, count: 0 };
        byDate[date].total += comment.sentiment.score;
        byDate[date].count++;
      }
    }

    return Object.entries(byDate)
      .map(([date, data]) => ({
        date,
        score: data.total / data.count,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  private generateInsights(
    distribution: Record<SentimentType, number>,
    emotions: Record<EmotionType, number>,
    comments: CommentAnalysis[]
  ): string[] {
    const insights: string[] = [];
    const total = Object.values(distribution).reduce((a, b) => a + b, 0);

    if (total === 0) return ['Pas assez de données pour générer des insights.'];

    // Analyse de la distribution
    const positiveRatio = distribution.positive / total;
    const negativeRatio = distribution.negative / total;

    if (positiveRatio > 0.7) {
      insights.push('🎉 Excellente réception ! Plus de 70% des commentaires sont positifs.');
    } else if (negativeRatio > 0.3) {
      insights.push('⚠️ Attention : Plus de 30% des commentaires sont négatifs. Une analyse approfondie est recommandée.');
    }

    // Questions fréquentes
    const questions = comments.filter(c => c.isQuestion);
    if (questions.length > total * 0.2) {
      insights.push(`❓ ${questions.length} questions détectées. Considérez créer une FAQ ou un contenu explicatif.`);
    }

    // Émotions dominantes
    const topEmotion = Object.entries(emotions).sort((a, b) => b[1] - a[1])[0];
    if (topEmotion[1] > 0) {
      const emotionLabels: Record<string, string> = {
        joy: 'joie', sadness: 'tristesse', anger: 'colère', fear: 'peur',
        surprise: 'surprise', disgust: 'dégoût', trust: 'confiance', anticipation: 'anticipation',
      };
      insights.push(`💭 Émotion dominante : ${emotionLabels[topEmotion[0]] || topEmotion[0]}`);
    }

    // Commentaires urgents
    const urgent = comments.filter(c => c.priority === 'urgent');
    if (urgent.length > 0) {
      insights.push(`🚨 ${urgent.length} commentaire(s) nécessite(nt) une attention immédiate.`);
    }

    return insights;
  }
}

export const SentimentService = new SentimentServiceClass();

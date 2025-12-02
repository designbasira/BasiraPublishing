/**
 * Service de prédiction du meilleur moment pour poster
 *
 * AI-004: Analyse des données d'engagement pour recommander les horaires optimaux
 */

export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';
export type Platform = 'instagram' | 'facebook' | 'twitter' | 'linkedin' | 'tiktok' | 'youtube' | 'pinterest';

export interface TimeSlot {
  day: DayOfWeek;
  hour: number; // 0-23
  score: number; // 0-100
  reason: string;
}

export interface OptimalTimeResult {
  bestTimes: TimeSlot[];
  worstTimes: TimeSlot[];
  timezone: string;
  confidence: number;
  dataSource: 'historical' | 'industry' | 'mixed';
  recommendations: string[];
}

export interface EngagementData {
  postId: string;
  platform: Platform;
  publishedAt: Date;
  likes: number;
  comments: number;
  shares: number;
  reach: number;
  impressions: number;
}

export interface AudienceInsights {
  timezone: string;
  activeHours: { hour: number; activity: number }[];
  activeDays: { day: DayOfWeek; activity: number }[];
  demographicPeaks: { segment: string; bestHour: number }[];
}

// Données d'engagement moyennes par plateforme (basées sur études industrielles)
const INDUSTRY_BENCHMARKS: Record<Platform, { day: DayOfWeek; hours: number[] }[]> = {
  instagram: [
    { day: 'monday', hours: [11, 13, 19, 20] },
    { day: 'tuesday', hours: [10, 13, 19] },
    { day: 'wednesday', hours: [11, 13, 19, 20] },
    { day: 'thursday', hours: [11, 12, 19, 20] },
    { day: 'friday', hours: [10, 11, 14, 15] },
    { day: 'saturday', hours: [9, 10, 11] },
    { day: 'sunday', hours: [10, 11, 19, 20] },
  ],
  facebook: [
    { day: 'monday', hours: [9, 12, 15, 18] },
    { day: 'tuesday', hours: [9, 12, 15, 18] },
    { day: 'wednesday', hours: [9, 12, 13, 15] },
    { day: 'thursday', hours: [9, 12, 13, 14, 15] },
    { day: 'friday', hours: [9, 11, 12, 13] },
    { day: 'saturday', hours: [12, 13] },
    { day: 'sunday', hours: [12, 13, 15] },
  ],
  twitter: [
    { day: 'monday', hours: [8, 10, 12] },
    { day: 'tuesday', hours: [9, 10, 12] },
    { day: 'wednesday', hours: [9, 10, 12] },
    { day: 'thursday', hours: [9, 10, 12] },
    { day: 'friday', hours: [9, 10, 11] },
    { day: 'saturday', hours: [8, 9, 10] },
    { day: 'sunday', hours: [8, 9] },
  ],
  linkedin: [
    { day: 'monday', hours: [7, 8, 10, 12] },
    { day: 'tuesday', hours: [7, 8, 10, 11, 12] },
    { day: 'wednesday', hours: [7, 8, 9, 10, 12] },
    { day: 'thursday', hours: [7, 8, 9, 10] },
    { day: 'friday', hours: [7, 8, 9] },
    { day: 'saturday', hours: [] },
    { day: 'sunday', hours: [] },
  ],
  tiktok: [
    { day: 'monday', hours: [6, 10, 22] },
    { day: 'tuesday', hours: [2, 4, 9] },
    { day: 'wednesday', hours: [7, 8, 23] },
    { day: 'thursday', hours: [9, 12, 19] },
    { day: 'friday', hours: [5, 13, 15] },
    { day: 'saturday', hours: [11, 19, 20] },
    { day: 'sunday', hours: [7, 8, 16] },
  ],
  youtube: [
    { day: 'monday', hours: [14, 15, 16] },
    { day: 'tuesday', hours: [14, 15, 16] },
    { day: 'wednesday', hours: [14, 15, 16] },
    { day: 'thursday', hours: [12, 15, 16] },
    { day: 'friday', hours: [12, 15, 16] },
    { day: 'saturday', hours: [9, 10, 11] },
    { day: 'sunday', hours: [9, 10, 11] },
  ],
  pinterest: [
    { day: 'monday', hours: [14, 20, 21] },
    { day: 'tuesday', hours: [14, 20, 21] },
    { day: 'wednesday', hours: [14, 20, 21] },
    { day: 'thursday', hours: [14, 20, 21] },
    { day: 'friday', hours: [14, 15, 21] },
    { day: 'saturday', hours: [20, 21, 22] },
    { day: 'sunday', hours: [20, 21, 22] },
  ],
};

const DAY_ORDER: DayOfWeek[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const DAY_LABELS: Record<DayOfWeek, string> = {
  monday: 'Lundi',
  tuesday: 'Mardi',
  wednesday: 'Mercredi',
  thursday: 'Jeudi',
  friday: 'Vendredi',
  saturday: 'Samedi',
  sunday: 'Dimanche',
};

class OptimalTimeServiceClass {
  /**
   * Calcule les meilleurs moments pour poster basé sur les données disponibles
   */
  async getOptimalTimes(
    platform: Platform,
    historicalData?: EngagementData[],
    audienceInsights?: AudienceInsights,
    timezone: string = 'Europe/Paris'
  ): Promise<OptimalTimeResult> {
    let timeSlots: TimeSlot[];
    let dataSource: 'historical' | 'industry' | 'mixed';
    let confidence: number;

    if (historicalData && historicalData.length >= 20) {
      // Utiliser les données historiques
      timeSlots = this.analyzeHistoricalData(historicalData, platform);
      dataSource = 'historical';
      confidence = Math.min(0.9, 0.5 + (historicalData.length / 100));
    } else if (historicalData && historicalData.length > 0) {
      // Mix entre données historiques et benchmarks
      const historical = this.analyzeHistoricalData(historicalData, platform);
      const industry = this.getIndustryBenchmarks(platform);
      timeSlots = this.mergeTimeSlots(historical, industry);
      dataSource = 'mixed';
      confidence = 0.5 + (historicalData.length / 40);
    } else {
      // Utiliser uniquement les benchmarks industriels
      timeSlots = this.getIndustryBenchmarks(platform);
      dataSource = 'industry';
      confidence = 0.6;
    }

    // Ajuster selon les insights d'audience si disponibles
    if (audienceInsights) {
      timeSlots = this.adjustForAudience(timeSlots, audienceInsights);
      confidence = Math.min(1, confidence + 0.1);
    }

    // Trier par score
    timeSlots.sort((a, b) => b.score - a.score);

    const bestTimes = timeSlots.slice(0, 7);
    const worstTimes = timeSlots.slice(-5).reverse();

    return {
      bestTimes,
      worstTimes,
      timezone,
      confidence,
      dataSource,
      recommendations: this.generateRecommendations(bestTimes, platform, dataSource),
    };
  }

  /**
   * Prédit l'engagement attendu pour un horaire spécifique
   */
  predictEngagement(
    platform: Platform,
    day: DayOfWeek,
    hour: number,
    historicalData?: EngagementData[]
  ): {
    expectedEngagement: 'low' | 'medium' | 'high';
    score: number;
    comparison: string;
  } {
    const benchmarks = INDUSTRY_BENCHMARKS[platform];
    const dayBenchmark = benchmarks.find(b => b.day === day);

    let baseScore = 30; // Score de base

    if (dayBenchmark && dayBenchmark.hours.includes(hour)) {
      baseScore = 80;
    } else if (dayBenchmark && dayBenchmark.hours.some(h => Math.abs(h - hour) <= 1)) {
      baseScore = 60;
    }

    // Ajuster avec les données historiques si disponibles
    if (historicalData && historicalData.length > 0) {
      const relevantPosts = historicalData.filter(d => {
        const postDay = this.getDayOfWeek(d.publishedAt);
        const postHour = d.publishedAt.getHours();
        return postDay === day && Math.abs(postHour - hour) <= 1;
      });

      if (relevantPosts.length > 0) {
        const avgEngagement = relevantPosts.reduce((sum, p) =>
          sum + p.likes + p.comments * 2 + p.shares * 3, 0) / relevantPosts.length;
        const allAvg = historicalData.reduce((sum, p) =>
          sum + p.likes + p.comments * 2 + p.shares * 3, 0) / historicalData.length;

        const ratio = avgEngagement / allAvg;
        baseScore = Math.min(100, baseScore * ratio);
      }
    }

    const expectedEngagement = baseScore >= 70 ? 'high' : baseScore >= 40 ? 'medium' : 'low';
    const comparison = baseScore >= 70
      ? 'au-dessus de la moyenne'
      : baseScore >= 40
        ? 'dans la moyenne'
        : 'en-dessous de la moyenne';

    return {
      expectedEngagement,
      score: Math.round(baseScore),
      comparison,
    };
  }

  /**
   * Génère un calendrier de publication optimisé
   */
  generatePublishingSchedule(
    platform: Platform,
    postsPerWeek: number,
    preferences?: {
      excludeDays?: DayOfWeek[];
      excludeHours?: number[];
      preferredHours?: number[];
    }
  ): { day: DayOfWeek; hour: number; label: string }[] {
    const benchmarks = INDUSTRY_BENCHMARKS[platform];
    const schedule: { day: DayOfWeek; hour: number; score: number }[] = [];

    for (const benchmark of benchmarks) {
      // Exclure les jours non souhaités
      if (preferences?.excludeDays?.includes(benchmark.day)) continue;

      for (const hour of benchmark.hours) {
        // Exclure les heures non souhaitées
        if (preferences?.excludeHours?.includes(hour)) continue;

        // Bonus pour les heures préférées
        const isPreferred = preferences?.preferredHours?.includes(hour);
        const score = isPreferred ? 100 : 80;

        schedule.push({ day: benchmark.day, hour, score });
      }
    }

    // Trier par score et sélectionner les meilleurs créneaux
    schedule.sort((a, b) => b.score - a.score);

    // Distribuer les posts sur la semaine
    const selected = this.distributePostsEvenly(schedule, postsPerWeek);

    return selected.map(s => ({
      day: s.day,
      hour: s.hour,
      label: `${DAY_LABELS[s.day]} ${s.hour}h00`,
    }));
  }

  /**
   * Compare les performances entre différents créneaux
   */
  compareTimeSlots(
    slots: { day: DayOfWeek; hour: number }[],
    platform: Platform,
    historicalData?: EngagementData[]
  ): {
    slot: { day: DayOfWeek; hour: number };
    score: number;
    rank: number;
  }[] {
    const results = slots.map(slot => {
      const prediction = this.predictEngagement(platform, slot.day, slot.hour, historicalData);
      return {
        slot,
        score: prediction.score,
        rank: 0,
      };
    });

    // Calculer les rangs
    results.sort((a, b) => b.score - a.score);
    results.forEach((r, i) => r.rank = i + 1);

    return results;
  }

  /**
   * Obtient les heures de pointe par plateforme
   */
  getPeakHours(platform: Platform): { hour: number; activity: number }[] {
    const benchmarks = INDUSTRY_BENCHMARKS[platform];
    const hourCounts: Record<number, number> = {};

    for (const day of benchmarks) {
      for (const hour of day.hours) {
        hourCounts[hour] = (hourCounts[hour] || 0) + 1;
      }
    }

    return Object.entries(hourCounts)
      .map(([hour, count]) => ({
        hour: parseInt(hour),
        activity: (count / 7) * 100,
      }))
      .sort((a, b) => b.activity - a.activity);
  }

  /**
   * Analyse les tendances saisonnières
   */
  getSeasonalTrends(
    historicalData: EngagementData[],
    period: 'monthly' | 'quarterly'
  ): { period: string; avgEngagement: number; trend: 'up' | 'down' | 'stable' }[] {
    if (historicalData.length < 10) return [];

    const grouped: Record<string, { total: number; count: number }> = {};

    for (const data of historicalData) {
      const date = data.publishedAt;
      const key = period === 'monthly'
        ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        : `${date.getFullYear()}-Q${Math.ceil((date.getMonth() + 1) / 3)}`;

      if (!grouped[key]) grouped[key] = { total: 0, count: 0 };

      const engagement = data.likes + data.comments * 2 + data.shares * 3;
      grouped[key].total += engagement;
      grouped[key].count++;
    }

    const results = Object.entries(grouped)
      .map(([periodKey, data]) => ({
        period: periodKey,
        avgEngagement: data.total / data.count,
        trend: 'stable' as 'up' | 'down' | 'stable',
      }))
      .sort((a, b) => a.period.localeCompare(b.period));

    // Calculer les tendances
    for (let i = 1; i < results.length; i++) {
      const diff = results[i].avgEngagement - results[i - 1].avgEngagement;
      const percentChange = diff / results[i - 1].avgEngagement;

      if (percentChange > 0.1) results[i].trend = 'up';
      else if (percentChange < -0.1) results[i].trend = 'down';
    }

    return results;
  }

  // === Méthodes privées ===

  private analyzeHistoricalData(data: EngagementData[], platform: Platform): TimeSlot[] {
    const slotData: Record<string, { totalEngagement: number; count: number }> = {};

    for (const post of data.filter(d => d.platform === platform)) {
      const day = this.getDayOfWeek(post.publishedAt);
      const hour = post.publishedAt.getHours();
      const key = `${day}-${hour}`;

      if (!slotData[key]) slotData[key] = { totalEngagement: 0, count: 0 };

      const engagement = post.likes + post.comments * 2 + post.shares * 3;
      slotData[key].totalEngagement += engagement;
      slotData[key].count++;
    }

    // Calculer les moyennes et normaliser
    const entries = Object.entries(slotData);
    if (entries.length === 0) return [];

    const maxAvg = Math.max(...entries.map(([, d]) => d.totalEngagement / d.count));

    return entries.map(([key, data]) => {
      const [day, hour] = key.split('-');
      const avg = data.totalEngagement / data.count;
      const score = Math.round((avg / maxAvg) * 100);

      return {
        day: day as DayOfWeek,
        hour: parseInt(hour),
        score,
        reason: `Basé sur ${data.count} publication(s) précédente(s)`,
      };
    });
  }

  private getIndustryBenchmarks(platform: Platform): TimeSlot[] {
    const benchmarks = INDUSTRY_BENCHMARKS[platform];
    const slots: TimeSlot[] = [];

    for (const benchmark of benchmarks) {
      for (const hour of benchmark.hours) {
        slots.push({
          day: benchmark.day,
          hour,
          score: 75 + Math.random() * 20, // Score entre 75 et 95
          reason: 'Basé sur les études de l\'industrie',
        });
      }
    }

    return slots;
  }

  private mergeTimeSlots(historical: TimeSlot[], industry: TimeSlot[]): TimeSlot[] {
    const merged: Map<string, TimeSlot> = new Map();

    // Ajouter les données historiques (poids plus élevé)
    for (const slot of historical) {
      const key = `${slot.day}-${slot.hour}`;
      merged.set(key, { ...slot, score: slot.score * 1.2 }); // 20% de bonus
    }

    // Ajouter les données industrielles
    for (const slot of industry) {
      const key = `${slot.day}-${slot.hour}`;
      if (merged.has(key)) {
        const existing = merged.get(key)!;
        merged.set(key, {
          ...existing,
          score: (existing.score + slot.score) / 2,
          reason: 'Basé sur vos données et les études de l\'industrie',
        });
      } else {
        merged.set(key, slot);
      }
    }

    return Array.from(merged.values());
  }

  private adjustForAudience(slots: TimeSlot[], insights: AudienceInsights): TimeSlot[] {
    return slots.map(slot => {
      // Ajuster selon les heures actives de l'audience
      const hourInsight = insights.activeHours.find(h => h.hour === slot.hour);
      const dayInsight = insights.activeDays.find(d => d.day === slot.day);

      let adjustment = 1;
      if (hourInsight) adjustment *= (0.5 + hourInsight.activity / 200);
      if (dayInsight) adjustment *= (0.5 + dayInsight.activity / 200);

      return {
        ...slot,
        score: Math.min(100, Math.round(slot.score * adjustment)),
        reason: slot.reason + ' et ajusté selon votre audience',
      };
    });
  }

  private getDayOfWeek(date: Date): DayOfWeek {
    const days: DayOfWeek[] = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return days[date.getDay()];
  }

  private distributePostsEvenly(
    slots: { day: DayOfWeek; hour: number; score: number }[],
    count: number
  ): { day: DayOfWeek; hour: number; score: number }[] {
    if (slots.length <= count) return slots;

    const selected: { day: DayOfWeek; hour: number; score: number }[] = [];
    const usedDays = new Set<DayOfWeek>();

    // D'abord, essayer de sélectionner un créneau par jour
    for (const slot of slots) {
      if (selected.length >= count) break;
      if (!usedDays.has(slot.day)) {
        selected.push(slot);
        usedDays.add(slot.day);
      }
    }

    // Si on n'a pas assez, ajouter les meilleurs restants
    for (const slot of slots) {
      if (selected.length >= count) break;
      if (!selected.some(s => s.day === slot.day && s.hour === slot.hour)) {
        selected.push(slot);
      }
    }

    return selected;
  }

  private generateRecommendations(
    bestTimes: TimeSlot[],
    platform: Platform,
    dataSource: 'historical' | 'industry' | 'mixed'
  ): string[] {
    const recommendations: string[] = [];

    // Recommandation basée sur la source de données
    if (dataSource === 'industry') {
      recommendations.push(
        '📊 Ces recommandations sont basées sur les études de l\'industrie. Publiez régulièrement pour obtenir des données personnalisées.'
      );
    } else if (dataSource === 'historical') {
      recommendations.push(
        '✅ Recommandations basées sur vos performances réelles. Continuez à analyser pour affiner.'
      );
    }

    // Recommandation sur la fréquence
    const postsPerWeek = bestTimes.length >= 7 ? 7 : bestTimes.length;
    recommendations.push(
      `📅 Nous recommandons ${postsPerWeek} publications par semaine pour ${platform}.`
    );

    // Jours les plus performants
    const dayScores: Record<DayOfWeek, number> = {} as any;
    for (const slot of bestTimes) {
      dayScores[slot.day] = (dayScores[slot.day] || 0) + slot.score;
    }
    const topDays = Object.entries(dayScores)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([day]) => DAY_LABELS[day as DayOfWeek]);

    recommendations.push(
      `🏆 Vos meilleurs jours : ${topDays.join(', ')}`
    );

    // Conseil spécifique à la plateforme
    const platformTips: Record<Platform, string> = {
      instagram: '📸 Sur Instagram, les Reels obtiennent 22% plus d\'engagement. Publiez-les aux heures de pointe.',
      facebook: '👥 Sur Facebook, les publications avec questions génèrent 100% plus de commentaires.',
      twitter: '🐦 Sur Twitter, les tweets avec images obtiennent 150% plus de retweets.',
      linkedin: '💼 Sur LinkedIn, les publications longues (1300+ caractères) performent mieux.',
      tiktok: '🎵 Sur TikTok, utilisez les sons tendance pour booster votre portée.',
      youtube: '▶️ Sur YouTube, publiez les jeudis/vendredis pour maximiser les vues du weekend.',
      pinterest: '📌 Sur Pinterest, les épingles du soir ont le meilleur engagement.',
    };

    recommendations.push(platformTips[platform]);

    return recommendations;
  }
}

export const OptimalTimeService = new OptimalTimeServiceClass();

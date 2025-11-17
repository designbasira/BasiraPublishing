# 🔌 Intégration des APIs de Mots-Clés - Guide Complet

**Date:** 2025-11-14
**Objectif:** Passer des données simulées aux vraies données d'APIs

---

## 📊 État Actuel

### Données Actuelles (100% Simulées)

**Source:** `src/services/keywords/KeywordService.ts`

**Ce qui est simulé :**
- ✅ Mots-clés prédéfinis par plateforme
- ✅ Volume généré aléatoirement (10K-1M)
- ✅ Engagement aléatoire (40-70%)
- ✅ Tendance pondérée (60% hausse, 30% stable, 10% baisse)
- ✅ Compétition aléatoire (faible/moyenne/élevée)

**Avantages :**
- ✅ Fonctionne immédiatement sans configuration
- ✅ Pas de coût
- ✅ Pas de limites de requêtes
- ✅ Interface complète et fonctionnelle

**Inconvénients :**
- ❌ Données non réelles
- ❌ Pas de tendances actuelles
- ❌ Métriques approximatives

---

## 🎯 Options d'Intégration API

### Option 1 : APIs Officielles (Recommandé)

#### A. TikTok Research API

**Documentation:** https://developers.tiktok.com/doc/research-api-get-started

**Capacités :**
- Volume de recherche réel
- Hashtags tendance
- Statistiques d'engagement
- Données historiques

**Configuration :**

1. **Créer une app TikTok Developer**
   - URL: https://developers.tiktok.com
   - Products → Research API

2. **Obtenir les credentials**
   ```env
   VITE_TIKTOK_RESEARCH_CLIENT_KEY=...
   VITE_TIKTOK_RESEARCH_CLIENT_SECRET=...
   ```

3. **Ajouter dans le service**
   ```typescript
   async searchTikTokKeywords(query: string): Promise<KeywordSuggestion[]> {
     const accessToken = await this.getTikTokResearchToken();

     const response = await fetch('https://open.tiktokapis.com/v2/research/keyword/', {
       method: 'POST',
       headers: {
         'Authorization': `Bearer ${accessToken}`,
         'Content-Type': 'application/json'
       },
       body: JSON.stringify({
         query: query,
         fields: ['search_volume', 'competition_level', 'avg_views']
       })
     });

     const data = await response.json();

     return data.data.keywords.map(k => ({
       id: `tiktok-${k.keyword}`,
       text: k.keyword,
       type: 'keyword',
       platform: 'tiktok',
       volume: k.search_volume,
       engagement: k.avg_engagement_rate * 100,
       trend: k.trend_direction,
       competition: this.mapCompetition(k.competition_level),
       lastUpdated: new Date()
     }));
   }
   ```

**Coût:** Gratuit (avec limites), puis payant
**Limites:** 100 requêtes/jour (gratuit)

---

#### B. Instagram Graph API

**Documentation:** https://developers.facebook.com/docs/instagram-api/

**Capacités :**
- Recherche de hashtags
- Nombre de posts
- Top posts récents
- Insights publics

**Configuration :**

1. **Utiliser votre Facebook App existante**
   ```
   App ID: 24854724030832799
   ```

2. **Activer Instagram Graph API**
   - Products → Instagram Graph API

3. **Code d'intégration**
   ```typescript
   async searchInstagramHashtags(tag: string): Promise<KeywordSuggestion[]> {
     // 1. Rechercher le hashtag ID
     const searchResponse = await fetch(
       `https://graph.instagram.com/ig_hashtag_search?user_id=${IG_USER_ID}&q=${tag}&access_token=${ACCESS_TOKEN}`
     );

     const { data } = await searchResponse.json();
     if (!data || data.length === 0) return [];

     const hashtagId = data[0].id;

     // 2. Obtenir les infos détaillées
     const infoResponse = await fetch(
       `https://graph.instagram.com/${hashtagId}?fields=id,name,media_count&access_token=${ACCESS_TOKEN}`
     );

     const info = await infoResponse.json();

     return [{
       id: `instagram-${info.name}`,
       text: `#${info.name}`,
       type: 'hashtag',
       platform: 'instagram',
       volume: info.media_count,
       engagement: this.estimateEngagement(info.media_count),
       trend: 'stable', // À calculer avec historique
       competition: this.mapVolume ToCompetition(info.media_count),
       lastUpdated: new Date()
     }];
   }
   ```

**Coût:** Gratuit
**Limitations:** Nécessite Instagram Business Account

---

#### C. YouTube Data API

**Documentation:** https://developers.google.com/youtube/v3/

**Capacités :**
- Recherche de mots-clés
- Statistiques de vidéos
- Tags populaires
- Tendances

**Configuration :**

1. **Google Cloud Console**
   - Activer YouTube Data API v3
   - Credentials déjà disponibles (voir oauth.ts)

2. **Code d'intégration**
   ```typescript
   async searchYouTubeKeywords(query: string): Promise<KeywordSuggestion[]> {
     const response = await fetch(
       `https://www.googleapis.com/youtube/v3/search?` +
       `part=snippet&q=${query}&type=video&maxResults=50&key=${YOUTUBE_API_KEY}`
     );

     const data = await response.json();

     // Analyser les tags et titres populaires
     const keywords = this.extractKeywordsFromVideos(data.items);

     return keywords.map(k => ({
       id: `youtube-${k.text}`,
       text: k.text,
       type: k.text.startsWith('#') ? 'hashtag' : 'keyword',
       platform: 'youtube',
       volume: k.videoCount,
       engagement: k.avgViews / k.videoCount * 100,
       trend: 'up',
       competition: this.mapVideoCountToCompetition(k.videoCount),
       lastUpdated: new Date()
     }));
   }
   ```

**Coût:** Gratuit jusqu'à 10,000 unités/jour
**Quota:** 1 recherche = 100 unités

---

### Option 2 : APIs Tierces (Plus Simple)

#### A. RapidAPI - Hashtag Services

**URL:** https://rapidapi.com/hub

**Services disponibles :**
1. **Instagram Hashtag API**
   - Endpoint: `/hashtag/search`
   - Données: Volume, engagement, top posts
   - Prix: $0-50/mois

2. **TikTok Hashtag Tracker**
   - Endpoint: `/hashtag/info`
   - Données: Vues, posts, tendance
   - Prix: $10-100/mois

3. **Twitter Trending API**
   - Endpoint: `/trends/place`
   - Données: Trending topics, volume
   - Prix: Gratuit-$30/mois

**Configuration :**

```typescript
// Ajouter dans .env
VITE_RAPIDAPI_KEY=your_rapidapi_key

// Service
async searchWithRapidAPI(query: string, platform: string): Promise<any> {
  const endpoints = {
    instagram: 'https://instagram-hashtag-api.p.rapidapi.com/search',
    tiktok: 'https://tiktok-api6.p.rapidapi.com/hashtag/info',
    twitter: 'https://twitter-trends5.p.rapidapi.com/trends/place'
  };

  const response = await fetch(endpoints[platform], {
    method: 'GET',
    headers: {
      'X-RapidAPI-Key': import.meta.env.VITE_RAPIDAPI_KEY,
      'X-RapidAPI-Host': 'instagram-hashtag-api.p.rapidapi.com'
    },
    params: { tag: query }
  });

  return response.json();
}
```

**Avantages :**
- ✅ Configuration simple
- ✅ Multi-plateformes
- ✅ Documentation claire

**Inconvénients :**
- ❌ Coût mensuel
- ❌ Limites de requêtes
- ❌ Dépendance à un tiers

---

#### B. All-Hashtag.com API (Gratuit)

**URL:** https://all-hashtag.com

**Capacités :**
- Génération de hashtags
- Top hashtags par catégorie
- Hashtags connexes

**Scraping (pas d'API officielle) :**
```typescript
async scrapeAllHashtag(query: string): Promise<string[]> {
  const response = await fetch(`https://all-hashtag.com/hashtag-generator.php?keyword=${query}`);
  const html = await response.text();

  // Parser le HTML (utiliser Cheerio ou similaire)
  const hashtags = this.parseHashtagsFromHTML(html);

  return hashtags;
}
```

**⚠️ Attention:** Scraping peut violer les TOS

---

### Option 3 : Approche Hybride (Recommandé)

Combiner données statiques + API selon disponibilité :

```typescript
class KeywordService {
  async searchKeywords(params: KeywordSearchParams): Promise<KeywordSuggestion[]> {
    const results: KeywordSuggestion[] = [];

    for (const platform of params.platforms) {
      try {
        // Essayer l'API réelle d'abord
        if (this.hasAPIKey(platform)) {
          const apiResults = await this.searchWithAPI(platform, params.query);
          results.push(...apiResults);
        } else {
          // Fallback sur données statiques
          const staticResults = await this.searchWithMockData(platform, params.query);
          results.push(...staticResults);
        }
      } catch (error) {
        console.error(`API error for ${platform}, using mock data`, error);
        // Fallback sur données statiques en cas d'erreur API
        const fallbackResults = await this.searchWithMockData(platform, params.query);
        results.push(...fallbackResults);
      }
    }

    return results;
  }

  private hasAPIKey(platform: SocialPlatform): boolean {
    const keys = {
      tiktok: import.meta.env.VITE_TIKTOK_RESEARCH_KEY,
      instagram: import.meta.env.VITE_INSTAGRAM_ACCESS_TOKEN,
      youtube: import.meta.env.VITE_YOUTUBE_API_KEY,
      twitter: import.meta.env.VITE_TWITTER_BEARER_TOKEN,
    };

    return !!keys[platform];
  }

  private async searchWithAPI(platform: SocialPlatform, query: string): Promise<KeywordSuggestion[]> {
    switch (platform) {
      case 'tiktok':
        return this.searchTikTokKeywords(query);
      case 'instagram':
        return this.searchInstagramHashtags(query);
      case 'youtube':
        return this.searchYouTubeKeywords(query);
      default:
        throw new Error(`No API available for ${platform}`);
    }
  }

  private async searchWithMockData(platform: SocialPlatform, query: string): Promise<KeywordSuggestion[]> {
    // Code actuel (données statiques)
    return this.generateMockSuggestions(platform, query);
  }
}
```

---

## 🚀 Plan d'Implémentation Recommandé

### Phase 1 : Préparation (1-2h)

1. **Choisir les plateformes prioritaires**
   - TikTok (API recherche disponible)
   - YouTube (API gratuite)
   - Instagram (API limitée mais utilisable)

2. **Créer les comptes développeur**
   - TikTok Developer Portal
   - Google Cloud Console (YouTube)
   - Meta Developer (Instagram)

3. **Obtenir les clés API**
   - Sauvegarder dans `.env`

### Phase 2 : Intégration (4-6h)

1. **Créer les adaptateurs API**
   ```
   src/services/keywords/adapters/
   ├── TikTokAdapter.ts
   ├── YouTubeAdapter.ts
   ├── InstagramAdapter.ts
   └── BaseAdapter.ts
   ```

2. **Modifier KeywordService**
   - Ajouter la logique hybride
   - Gérer les erreurs
   - Cache les résultats

3. **Tester chaque API**
   - Vérifier les réponses
   - Valider les données
   - Gérer les limites de requêtes

### Phase 3 : Optimisation (2-3h)

1. **Ajouter un système de cache**
   ```typescript
   // Cache les résultats pendant 1h
   const cacheKey = `${platform}-${query}`;
   const cached = localStorage.getItem(cacheKey);
   if (cached && !isExpired(cached)) {
     return JSON.parse(cached);
   }
   ```

2. **Implémenter rate limiting**
   ```typescript
   // Limiter à 10 requêtes/minute
   const rateLimiter = new RateLimiter(10, 60000);
   await rateLimiter.check();
   ```

3. **Ajouter des indicateurs dans l'UI**
   ```tsx
   <Badge>
     {suggestion.source === 'api' ? '🔴 Live' : '📊 Simulé'}
   </Badge>
   ```

---

## 💰 Coûts Estimés

### Option Gratuite (Limites)
- TikTok Research API: Gratuit (100/jour)
- YouTube Data API: Gratuit (10K unités/jour)
- Instagram Graph API: Gratuit (compte business requis)
- **Total:** 0€/mois

### Option Payante (APIs Tierces)
- RapidAPI Instagram: $10-50/mois
- RapidAPI TikTok: $20-100/mois
- Twitter API Elevated: $100/mois
- **Total:** $130-250/mois

### Option Hybride (Recommandé)
- APIs gratuites pour TikTok, YouTube, Instagram
- RapidAPI pour autres plateformes: $30/mois
- **Total:** $30/mois

---

## 🎯 Prochaine Action

**Pour commencer maintenant :**

1. **Choisissez une option** :
   - A) Rester avec données simulées (gratuit, fonctionnel)
   - B) Intégrer APIs gratuites (TikTok + YouTube)
   - C) Utiliser RapidAPI (payant, simple)

2. **Si vous choisissez B ou C**, je peux :
   - Créer les adapters API
   - Modifier le KeywordService
   - Ajouter la gestion d'erreurs
   - Implémenter le cache

**Voulez-vous que j'implémente une des options d'API ?** 🚀

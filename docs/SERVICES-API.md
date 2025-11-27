# Services et APIs

> Version 3.0 | Dernière mise à jour : 2025-11-28

## Vue d'Ensemble

BasiraPublishing utilise une architecture de services pour séparer la logique métier des composants UI. Les services communiquent avec Supabase et les APIs externes des réseaux sociaux.

---

## Structure des Services

```
src/
├── api/                  # Clients API
│   ├── supabaseClient.ts
│   ├── socialConnectionsApi.ts
│   └── projectsApi.ts
│
├── services/             # Services métier
│   ├── analytics/
│   │   ├── FacebookAnalytics.ts
│   │   ├── InstagramAnalytics.ts
│   │   ├── TikTokAnalytics.ts
│   │   ├── TwitterAnalytics.ts
│   │   ├── LinkedInAnalytics.ts
│   │   ├── PinterestAnalytics.ts
│   │   ├── UnifiedAnalyticsService.ts
│   │   └── AnalyticsExportService.ts
│   ├── ai/
│   │   ├── AIContentService.ts
│   │   ├── HashtagService.ts
│   │   ├── SentimentService.ts
│   │   └── OptimalTimeService.ts
│   ├── oauth/
│   │   └── OAuthManager.ts
│   ├── publishers/
│   │   ├── FacebookPublisher.ts
│   │   ├── InstagramPublisher.ts
│   │   ├── TikTokPublisher.ts
│   │   ├── YouTubePublisher.ts
│   │   ├── TwitterPublisher.ts
│   │   ├── LinkedInPublisher.ts
│   │   ├── PinterestPublisher.ts
│   │   ├── ThreadsPublisher.ts
│   │   ├── RedditPublisher.ts
│   │   ├── SnapchatPublisher.ts
│   │   └── TelegramPublisher.ts
│   ├── TokenService.ts
│   ├── TokenSecurityService.ts
│   ├── MediaService.ts
│   └── PublishService.ts
│
└── supabase/
    └── functions/        # Edge Functions
        ├── oauth-exchange/
        ├── oauth-profile/
        ├── refresh-tokens/
        ├── publish-post/
        ├── schedule-processor/
        └── rotate-tokens/
```

---

## APIs Supabase

### supabaseClient.ts

Client Supabase singleton avec gestion d'erreurs.

```typescript
import { getSupabaseClient, isSupabaseConfigured } from '@/api/supabaseClient';

// Vérifier si configuré
if (isSupabaseConfigured()) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('projects')
    .select('*');
}
```

**Fonctions exportées :**

| Fonction | Description |
|----------|-------------|
| `getSupabaseClient()` | Retourne l'instance Supabase |
| `isSupabaseConfigured()` | Vérifie les credentials |
| `supabase` | Instance exportée (deprecated) |

---

### socialConnectionsApi.ts

CRUD pour les connexions sociales.

```typescript
import { socialConnectionsApi } from '@/api/socialConnectionsApi';

// Récupérer toutes les connexions
const connections = await socialConnectionsApi.getAll();

// Créer une connexion
const newConnection = await socialConnectionsApi.create({
  platform: 'instagram',
  username: '@user',
  access_token: 'token_xxx',
  // ...
});

// Mettre à jour
await socialConnectionsApi.update(id, { connected: false });

// Supprimer
await socialConnectionsApi.delete(id);
```

**Méthodes :**

| Méthode | Paramètres | Retour |
|---------|------------|--------|
| `getAll()` | - | `SocialAccount[]` |
| `getByPlatform(platform)` | `SocialPlatform` | `SocialAccount[]` |
| `getById(id)` | `string` | `SocialAccount` |
| `create(data)` | `Partial<SocialAccount>` | `SocialAccount` |
| `update(id, data)` | `string, Partial<SocialAccount>` | `SocialAccount` |
| `delete(id)` | `string` | `void` |

---

### projectsApi.ts

CRUD pour les projets.

```typescript
import { projectsApi } from '@/api/projectsApi';

// Récupérer tous les projets avec stats
const projects = await projectsApi.getAllWithStats();

// Créer un projet
const project = await projectsApi.create({
  name: 'Mon Projet',
  description: 'Description',
  color: '#D4AF37'
});

// Récupérer avec comptes associés
const projectWithAccounts = await projectsApi.getWithAccounts(projectId);

// Associer un compte à un projet
await projectsApi.addAccount(projectId, socialConnectionId);

// Retirer un compte
await projectsApi.removeAccount(projectId, socialConnectionId);
```

**Méthodes :**

| Méthode | Description |
|---------|-------------|
| `getAll()` | Récupère tous les projets |
| `getAllWithStats()` | Projets avec nombre de comptes |
| `getById(id)` | Projet par ID |
| `getWithAccounts(id)` | Projet avec ses comptes |
| `create(data)` | Créer un projet |
| `update(id, data)` | Mettre à jour |
| `delete(id)` | Supprimer |
| `addAccount(projectId, accountId)` | Associer un compte |
| `removeAccount(projectId, accountId)` | Retirer un compte |

---

## Service OAuth

### OAuthManager.ts

Gestionnaire centralisé du flux OAuth pour toutes les plateformes.

```typescript
import { OAuthManager } from '@/services/oauth/OAuthManager';

// Initier le flux OAuth
const authUrl = OAuthManager.initiateAuth('instagram');
window.location.href = authUrl;

// Gérer le callback
const result = await OAuthManager.handleCallback(
  'instagram',
  code,
  state
);

if (result.success) {
  // Tokens récupérés et stockés
}
```

**Méthodes principales :**

| Méthode | Description |
|---------|-------------|
| `initiateAuth(platform)` | Génère l'URL d'autorisation |
| `handleCallback(platform, code, state)` | Traite le callback OAuth |
| `refreshToken(platform, connectionId)` | Rafraîchit un token expiré |
| `disconnect(connectionId)` | Déconnecte un compte |

**Flux OAuth :**

1. **Initiation** : Génération URL avec state CSRF
2. **Redirection** : Utilisateur vers la plateforme
3. **Callback** : Réception du code d'autorisation
4. **Échange** : Code contre access_token
5. **Stockage** : Sauvegarde en base de données

---

## Services Analytics

### FacebookAnalytics.ts

Récupération des statistiques Facebook.

```typescript
import { FacebookAnalytics } from '@/services/analytics/FacebookAnalytics';

const analytics = new FacebookAnalytics(accessToken);

// Récupérer les insights de page
const pageInsights = await analytics.getPageInsights(pageId);

// Statistiques des posts
const postStats = await analytics.getPostInsights(postId);

// Données de portée
const reach = await analytics.getReachData(pageId, dateRange);
```

**Métriques disponibles :**
- Impressions
- Portée (reach)
- Engagement
- Clics
- Réactions
- Commentaires
- Partages

---

### InstagramAnalytics.ts

Récupération des statistiques Instagram (via Graph API).

```typescript
import { InstagramAnalytics } from '@/services/analytics/InstagramAnalytics';

const analytics = new InstagramAnalytics(accessToken);

// Statistiques du profil
const profile = await analytics.getProfileInsights(accountId);

// Statistiques des médias
const mediaStats = await analytics.getMediaInsights(mediaId);
```

**Métriques disponibles :**
- Impressions
- Portée
- Engagement rate
- Followers
- Profile views
- Website clicks

---

## Service Mots-clés

### KeywordService.ts

Recherche et analyse de mots-clés SEO.

```typescript
import { KeywordService } from '@/services/keywords/KeywordService';

const keywordService = new KeywordService();

// Rechercher des mots-clés
const results = await keywordService.search('parfum');

// Obtenir des suggestions
const suggestions = await keywordService.getSuggestions('parfum');

// Analyser la concurrence
const competition = await keywordService.analyzeCompetition('parfum luxe');
```

**Fonctionnalités :**
- Recherche de mots-clés
- Suggestions automatiques
- Volume de recherche
- Difficulté/concurrence
- Tendances
- Hashtags associés

---

## Service Médias

### MediaService.ts

Gestion des fichiers médias (upload, stockage, récupération).

```typescript
import { MediaService } from '@/services/MediaService';

const mediaService = new MediaService();

// Uploader un fichier
const media = await mediaService.upload(file, {
  projectId: 'uuid',
  type: 'image'
});

// Récupérer les médias d'un projet
const projectMedia = await mediaService.getByProject(projectId);

// Supprimer un média
await mediaService.delete(mediaId);
```

**Fonctionnalités :**
- Upload vers Supabase Storage
- Redimensionnement d'images
- Validation des formats
- Organisation par projet
- Métadonnées (alt, dimensions)

---

## Service Publishers

### FacebookPublisher.ts

Publication de contenu sur Facebook.

```typescript
import { FacebookPublisher } from '@/services/publishers/FacebookPublisher';

const publisher = new FacebookPublisher(accessToken);

// Publier un post texte
const result = await publisher.publishText(pageId, {
  message: 'Mon message'
});

// Publier avec image
const result = await publisher.publishPhoto(pageId, {
  message: 'Légende',
  imageUrl: 'https://...'
});

// Publier une vidéo
const result = await publisher.publishVideo(pageId, {
  description: 'Description',
  videoFile: file
});
```

**Types de publications :**
- Texte simple
- Photo + texte
- Vidéo
- Lien
- Album

---

## Configuration OAuth

### src/config/oauth.ts

Configuration OAuth pour les 12 plateformes.

```typescript
import {
  getOAuthConfig,
  generateAuthUrl,
  instagramConfig,
  tiktokConfig,
  // ...
} from '@/config/oauth';

// Récupérer la config d'une plateforme
const config = getOAuthConfig('instagram');

// Générer l'URL d'autorisation
const authUrl = generateAuthUrl('tiktok');
```

**Plateformes configurées :**

| Plateforme | Statut | Notes |
|------------|--------|-------|
| Facebook | Actif | Mode développement |
| Instagram | Actif | Via Facebook OAuth |
| TikTok | Sandbox | Mode développement |
| YouTube | Actif | Google OAuth |
| Twitter | Actif | Plan Free (lecture) |
| LinkedIn | Config | Variables env |
| Pinterest | Config | Variables env |
| Telegram | Config | Bot API |
| Snapchat | Config | Variables env |
| WhatsApp | Config | Business API |
| Threads | Config | Meta API |
| Reddit | Config | Variables env |

---

## Utilitaires

### logger.ts

Service de logging centralisé.

```typescript
import { logger } from '@/utils/logger';

logger.info('Message info');
logger.warn('Avertissement');
logger.error('Erreur', error);
logger.debug('Debug info');
```

---

### inputValidator.ts

Validation des entrées utilisateur.

```typescript
import { validateInput } from '@/validators/inputValidator';

const result = validateInput(value, {
  required: true,
  minLength: 2,
  maxLength: 100,
  pattern: /^[a-z]+$/
});

if (!result.valid) {
  console.error(result.errors);
}
```

---

## Types

### types/social.ts

```typescript
type SocialPlatform =
  | 'instagram' | 'tiktok' | 'youtube' | 'twitter'
  | 'linkedin' | 'telegram' | 'facebook' | 'pinterest'
  | 'snapchat' | 'whatsapp' | 'threads' | 'reddit';

interface SocialAccount {
  id: string;
  user_id: string;
  platform: SocialPlatform;
  username: string;
  access_token: string;
  refresh_token?: string;
  expires_at?: Date;
  followers_count?: string;
  profile_data?: Record<string, any>;
  connected: boolean;
}

interface OAuthTokens {
  access_token: string;
  refresh_token?: string;
  expires_at?: number;
  token_type?: string;
  scope?: string;
}
```

### types/project.ts

```typescript
interface Project {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  color: string;
  created_at: string;
  updated_at: string;
}

interface ProjectWithStats extends Project {
  accounts_count: number;
}

interface CreateProjectInput {
  name: string;
  description?: string;
  color?: string;
  account_ids?: string[];
}
```

---

## Gestion des Erreurs

Tous les services utilisent un pattern try/catch avec logging :

```typescript
try {
  const result = await apiCall();
  return result;
} catch (error) {
  logger.error('Description erreur', error);
  throw new Error('Message utilisateur');
}
```

---

---

## Services IA

### AIContentService.ts

Génération de contenu par IA avec support OpenAI et Claude.

```typescript
import { AIContentService } from '@/services/ai';

// Configurer le provider (optionnel - mode mock par défaut)
AIContentService.configure({
  provider: 'openai', // 'openai' | 'claude' | 'mock'
  apiKey: 'votre-clé-api',
  model: 'gpt-4',
});

// Générer du contenu
const result = await AIContentService.generateContent({
  prompt: 'Un post motivant pour le lundi',
  platform: 'instagram',
  tone: 'inspiring',
  includeHashtags: true,
  includeEmojis: true,
  language: 'fr',
});

// Réécrire du contenu
const rewritten = await AIContentService.rewriteContent({
  originalContent: 'Mon texte original',
  instruction: 'Rends-le plus engageant',
  platform: 'twitter',
});

// Générer des variantes
const variants = await AIContentService.generateVariants(
  'Contenu original',
  3, // nombre de variantes
  'linkedin'
);
```

**Méthodes principales :**

| Méthode | Description |
|---------|-------------|
| `generateContent(request)` | Génère du contenu basé sur un prompt |
| `rewriteContent(request)` | Réécrit du contenu existant |
| `generateVariants(content, count, platform)` | Génère des variantes |
| `improveContent(content)` | Suggère des améliorations |
| `summarize(content, maxLength)` | Résume un contenu long |
| `translate(content, language)` | Traduit le contenu |
| `generateIdeas(topic, platform, count)` | Génère des idées de posts |
| `adaptForPlatform(content, platform)` | Adapte pour une plateforme |

---

### HashtagService.ts

Suggestions de hashtags intelligentes.

```typescript
import { HashtagService } from '@/services/ai';

// Analyser le contenu et suggérer des hashtags
const analysis = await HashtagService.analyzeAndSuggest(
  'Mon contenu sur la mode',
  'instagram',
  ['#fashion'] // hashtags existants à exclure
);

console.log(analysis.hashtags); // Suggestions triées par pertinence
console.log(analysis.bestCombination); // Meilleure combinaison
console.log(analysis.warnings); // Avertissements (hashtags bannis, etc.)

// Récupérer les hashtags tendance
const trending = await HashtagService.getTrendingHashtags('instagram', 'fashion');

// Vérifier si un hashtag est banni
const isBanned = HashtagService.isBannedHashtag('adulting', 'instagram');
```

**Fonctionnalités :**
- Suggestions par catégorie (business, lifestyle, tech, etc.)
- Détection de hashtags bannis/shadowban par plateforme
- Limites par plateforme (Instagram: 30, Twitter: 4, LinkedIn: 5)
- Génération de stratégie de hashtags

---

### SentimentService.ts

Analyse de sentiment des commentaires.

```typescript
import { SentimentService } from '@/services/ai';

// Analyser un texte simple
const sentiment = SentimentService.analyze('Super produit, je recommande !');
console.log(sentiment.sentiment); // 'positive'
console.log(sentiment.score); // 0.85
console.log(sentiment.emotions); // [{emotion: 'joy', score: 0.9}]

// Analyser plusieurs commentaires
const comments = [
  { id: '1', text: 'Génial !', author: '@user1' },
  { id: '2', text: 'Déçu du service', author: '@user2' },
];
const analyzed = SentimentService.analyzeComments(comments);

// Générer un rapport
const report = SentimentService.generateReport(analyzed);
console.log(report.sentimentDistribution); // {positive: 1, negative: 1}
console.log(report.actionableInsights); // Insights pour action
console.log(report.priorityComments); // Commentaires prioritaires
```

**Fonctionnalités :**
- Dictionnaires sentiment français/anglais
- Détection d'émotions (joie, colère, tristesse, peur, surprise, dégoût, confiance)
- Détection de spam et questions
- Suggestions de réponses automatiques
- Calcul de priorité (urgent, high, medium, low)

---

### OptimalTimeService.ts

Prédiction du meilleur moment pour poster.

```typescript
import { OptimalTimeService } from '@/services/ai';

// Obtenir les horaires optimaux
const result = await OptimalTimeService.getOptimalTimes(
  'instagram',
  historicalData, // optionnel - vos données d'engagement
  audienceInsights, // optionnel - insights audience
  'Europe/Paris'
);

console.log(result.bestTimes); // Top 7 créneaux
console.log(result.recommendations); // Conseils personnalisés
console.log(result.confidence); // Niveau de confiance

// Prédire l'engagement pour un créneau
const prediction = OptimalTimeService.predictEngagement(
  'instagram',
  'monday',
  10, // 10h
  historicalData
);
console.log(prediction.expectedEngagement); // 'high' | 'medium' | 'low'

// Générer un calendrier de publication
const schedule = OptimalTimeService.generatePublishingSchedule(
  'instagram',
  5, // 5 posts par semaine
  {
    excludeDays: ['sunday'],
    preferredHours: [9, 12, 18],
  }
);
```

**Fonctionnalités :**
- Benchmarks industriels par plateforme
- Analyse des données historiques d'engagement
- Génération de calendrier optimisé
- Prédiction d'engagement par créneau
- Recommandations personnalisées

---

## Hooks React pour l'IA

```typescript
import {
  useContentGeneration,
  useHashtags,
  useSentimentAnalysis,
  useOptimalTimes,
} from '@/hooks/useAI';

// Génération de contenu
const { isGenerating, result, generate, rewrite } = useContentGeneration();

// Hashtags
const { analysis, trending, analyzeContent, fetchTrending } = useHashtags('instagram');

// Sentiment
const { report, comments, analyzeComments } = useSentimentAnalysis();

// Horaires optimaux
const { optimalTimes, predictEngagement, generateSchedule } = useOptimalTimes('instagram');
```

---

## Composants UI pour l'IA

| Composant | Description |
|-----------|-------------|
| `AIContentGenerator` | Interface de génération de contenu |
| `HashtagSuggestions` | Sélecteur de hashtags avec suggestions |
| `SentimentDashboard` | Dashboard d'analyse de sentiment |
| `OptimalTimePicker` | Sélecteur d'horaires optimaux avec calendrier |

---

---

## Edge Functions Supabase

Les Edge Functions sont des fonctions serverless exécutées côté Supabase. Elles gèrent les opérations sensibles (OAuth, publication, tokens).

### oauth-exchange

Échange le code d'autorisation OAuth contre des tokens d'accès.

```typescript
// Appel depuis le frontend
const response = await fetch(`${SUPABASE_URL}/functions/v1/oauth-exchange`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'apikey': SUPABASE_ANON_KEY,
    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
  },
  body: JSON.stringify({
    platform: 'linkedin',
    code: 'authorization_code',
    redirect_uri: 'https://basirapublishing.com/auth/callback/linkedin',
  }),
});

const tokens = await response.json();
// { access_token, refresh_token, expires_in, token_type }
```

**Plateformes supportées :** Twitter, TikTok, LinkedIn, Pinterest, Reddit, Threads

**Authentification :**
- Twitter, Reddit, Pinterest : Basic Auth (client_id:client_secret)
- Autres : client_id et client_secret dans le body

---

### oauth-profile

Récupère le profil utilisateur après authentification OAuth.

```typescript
const response = await fetch(`${SUPABASE_URL}/functions/v1/oauth-profile`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'apikey': SUPABASE_ANON_KEY,
  },
  body: JSON.stringify({
    platform: 'pinterest',
    access_token: 'token_xxx',
  }),
});

const profile = await response.json();
// Structure dépend de la plateforme
```

**Endpoints par plateforme :**

| Plateforme | Endpoint |
|------------|----------|
| Twitter | `api.twitter.com/2/users/me` |
| TikTok | `open.tiktokapis.com/v2/user/info/` |
| LinkedIn | `api.linkedin.com/v2/userinfo` |
| Pinterest | `api.pinterest.com/v5/user_account` |
| Reddit | `oauth.reddit.com/api/v1/me` |

---

### refresh-tokens

Rafraîchit automatiquement les tokens OAuth expirés ou sur le point d'expirer.

```typescript
// Appel manuel
const response = await fetch(`${SUPABASE_URL}/functions/v1/refresh-tokens`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
  },
  body: JSON.stringify({
    user_id: 'optional_user_uuid',        // Filtrer par utilisateur
    connection_id: 'optional_conn_uuid',  // Filtrer par connexion
    force: false,                         // Forcer même si non expiré
  }),
});
```

**Exécution automatique :**
- Cron Job Supabase toutes les 30 minutes
- Buffer de 5 minutes avant expiration

**Réponse :**
```json
{
  "success": true,
  "message": "Processed 5 connections",
  "refreshed": 3,
  "total": 5,
  "results": [
    { "connectionId": "...", "platform": "youtube", "success": true },
    { "connectionId": "...", "platform": "linkedin", "success": true, "error": "Token still valid, skipped" }
  ]
}
```

---

### publish-post

Publie du contenu sur les réseaux sociaux de manière sécurisée.

```typescript
const response = await fetch(`${SUPABASE_URL}/functions/v1/publish-post`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${USER_JWT}`,
  },
  body: JSON.stringify({
    connection_id: 'uuid',
    content: 'Mon contenu à publier',
    media_urls: ['https://...'],
  }),
});
```

---

### schedule-processor

Traite les publications programmées. Appelé automatiquement par pg_cron.

```sql
-- Exécution toutes les minutes
SELECT cron.schedule(
  'process-scheduled-posts',
  '* * * * *',
  $$SELECT invoke_schedule_processor()$$
);
```

---

## Service de Tokens

### TokenService.ts

Service de validation et rafraîchissement des tokens côté client.

```typescript
import { TokenService } from '@/services/TokenService';

// Vérifier les tokens expirés
const expiredTokens = await TokenService.checkExpiredTokens();

// Rafraîchir tous les tokens expirés
const result = await TokenService.refreshAllExpiredTokens();

// Rafraîchir un token spécifique
const success = await TokenService.refreshToken(connectionId);

// Obtenir le statut des tokens
const status = await TokenService.getTokenStatus();
// { total, valid, expired, expiringSoon, connections: [...] }
```

### useTokenRefresh Hook

Hook React pour la gestion automatique des tokens.

```typescript
import { useTokenRefresh } from '@/hooks/useTokenRefresh';

function MyComponent() {
  const {
    tokenStatus,
    isRefreshing,
    refreshAll,
    refreshToken
  } = useTokenRefresh({
    autoRefresh: true,       // Rafraîchissement automatique
    checkInterval: 5 * 60000 // Vérification toutes les 5 min
  });

  return (
    <div>
      {tokenStatus.expired > 0 && (
        <Alert>
          {tokenStatus.expired} token(s) expiré(s)
          <button onClick={refreshAll}>Rafraîchir</button>
        </Alert>
      )}
    </div>
  );
}
```

### TokenStatusAlert Component

Composant d'alerte pour afficher le statut des tokens.

```tsx
import { TokenStatusAlert } from '@/components/TokenStatusAlert';

<TokenStatusAlert
  autoRefresh={true}    // Rafraîchissement automatique activé
  showDetails={false}   // Masquer les détails par défaut
  className="mx-4 mt-2"
/>
```

---

## Voir Aussi

- [DATABASE-SCHEMA.md](./DATABASE-SCHEMA.md) - Schéma BDD
- [SECURITY.md](./SECURITY.md) - Sécurité
- [oauth-guides/](./oauth-guides/) - Guides OAuth détaillés
- [ARCHITECTURE.md](./ARCHITECTURE.md) - Architecture globale

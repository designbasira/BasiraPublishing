# Services et APIs

> Version 1.0 | Dernière mise à jour : 2025-11-19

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
└── services/             # Services métier
    ├── analytics/
    │   ├── FacebookAnalytics.ts
    │   └── InstagramAnalytics.ts
    ├── keywords/
    │   └── KeywordService.ts
    ├── oauth/
    │   └── OAuthManager.ts
    ├── publishers/
    │   └── FacebookPublisher.ts
    └── MediaService.ts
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

## Voir Aussi

- [DATABASE-SCHEMA.md](./DATABASE-SCHEMA.md) - Schéma BDD
- [SECURITY.md](./SECURITY.md) - Sécurité
- [oauth-guides/](./oauth-guides/) - Guides OAuth détaillés
- [ARCHITECTURE.md](./ARCHITECTURE.md) - Architecture globale

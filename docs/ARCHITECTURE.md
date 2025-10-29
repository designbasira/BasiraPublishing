# Architecture - Publication Multi-Réseaux Sociaux

## Vue d'ensemble du système

Ce document décrit l'architecture complète pour implémenter un système de publication multi-réseaux sociaux avec OAuth, queue de publication, et gestion de contenu adaptatif.

## 1. Architecture Globale

### Technologies Actuelles
- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **UI**: Radix UI + Tailwind CSS
- **Animations**: Motion (Framer Motion)

### Structure de Base

```
Frontend (React) → Backend API (Supabase Edge Functions) → Base de Données (PostgreSQL)
                                              ↓
                                         Services de Publication
                                              ↓
                        Instagram | TikTok | YouTube | Twitter | LinkedIn
```

### Flux Principal

1. **Authentification OAuth** : L'utilisateur connecte ses comptes sociaux
2. **Création de Post** : L'utilisateur crée un post avec texte et médias
3. **Validation** : Le système valide le contenu selon les contraintes de chaque plateforme
4. **Queue** : Le post est mis en queue pour publication
5. **Publication** : Publication simultanée sur tous les réseaux connectés
6. **Tracking** : Retour du statut de publication pour chaque plateforme

## 2. Système d'Authentification OAuth

### Gestion des Connexions

**Table `social_connections` (déjà créée)**

```sql
- id: uuid (PK)
- user_id: uuid (FK to auth.users)
- platform: text (Instagram, TikTok, YouTube, Twitter, etc.)
- username: text
- access_token: text (CHIFFRÉ)
- refresh_token: text (CHIFFRÉ)
- expires_at: timestamptz
- followers_count: text
- profile_data: jsonb
- connected: boolean
- last_sync_at: timestamptz
- created_at: timestamptz
- updated_at: timestamptz
```

**À Ajouter :**
- Fonction de chiffrement des tokens avec pgcrypto
- Trigger pour auto-refresh des tokens expirés
- Webhook pour les reconnexions nécessaires

### Workflow OAuth

```
1. User clicks "Connect Instagram"
2. Redirect to Instagram OAuth (ou flow équivalent)
3. Instagram redirects back with code
4. Exchange code for access_token + refresh_token
5. Store encrypted tokens in social_connections
6. Display "Connected" status
```

## 3. Adaptation du Contenu par Plateforme

### Contraintes par Plateforme

| Plateforme | Caractères Max | Format Image | Format Vidéo | Notes |
|------------|---------------|--------------|--------------|-------|
| Instagram | 2,200 | 1:1 ou 4:5 | 9:16 ou 1:1 | Nécessite FB Page |
| TikTok | 2200 | N/A | 9:16 verticale | Vidéos courtes |
| YouTube | 5000 | 16:9 | 16:9 ou 9:16 | Pour Shorts |
| Twitter | 280 | 16:9 | < 512MB | Avec abonnement |
| LinkedIn | 3000 | Any | Any | Professionnel |

### Logique d'Adaptation

**Services à créer :**
1. `ContentValidator` : Valide le contenu avant publication
2. `MediaProcessor` : Convertit/redimensionne les médias
3. `ContentAdapter` : Adapte le texte par plateforme

## 4. Système de File d'Attente

### Technologies Recommandées

Pour Supabase, options :
1. **Supabase Edge Functions** avec PostgreSQL LISTEN/NOTIFY
2. **pg_boss** (Job queue pour PostgreSQL)
3. **Backend externe** (Node.js + Bull/Redis)

### Implémentation avec pg_boss

```sql
-- Install pg_boss extension
CREATE EXTENSION pg_boss;

-- Créer une queue pour la publication
SELECT boss.create_queue('social_publishing');

-- Job structure
{
  "user_id": "uuid",
  "post_id": "uuid",
  "content": "text",
  "media_urls": ["url1", "url2"],
  "platforms": ["instagram", "tiktok"],
  "scheduled_at": "timestamp"
}
```

### Table `posts_status`

```sql
CREATE TABLE posts_status (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid REFERENCES posts(id),
  user_id uuid REFERENCES auth.users(id),
  platform text NOT NULL,
  status text CHECK (status IN ('pending', 'publishing', 'published', 'failed')),
  platform_post_id text,
  error_message text,
  published_at timestamptz,
  attempt_count int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);
```

## 5. Modules de Publication

### Structure Proposée

```typescript
// services/publishers/BasePublisher.ts
interface PublisherService {
  authenticate(credentials: Credentials): Promise<Tokens>;
  publish(content: PostContent, media: Media[]): Promise<PostResult>;
  validateContent(content: PostContent): ValidationResult;
  getStatus(postId: string): Promise<PostStatus>;
  delete(postId: string): Promise<boolean>;
}

// services/publishers/InstagramPublisher.ts
class InstagramPublisher implements PublisherService {
  // Utilise Instagram Graph API
}

// services/publishers/TikTokPublisher.ts
class TikTokPublisher implements PublisherService {
  // Utilise TikTok Business API
}
```

## 6. Gestion des Médias

### Upload et Stockage

**Utiliser Supabase Storage :**

```
storage/
  - users/{user_id}/
    - posts/{post_id}/
      - original.{ext}
      - instagram.{ext} (1080x1080)
      - tiktok.{ext} (1080x1920)
      - thumbnail.{ext}
```

### Optimisation Automatique

**Créer un Edge Function** pour le traitement :

```typescript
// supabase/functions/process-media/index.ts
import sharp from 'sharp';

const formats = {
  instagram: { width: 1080, height: 1080 },
  tiktok: { width: 1080, height: 1920 },
  thumbnail: { width: 300, height: 300 }
};
```

## 7. Planification de Posts

### Table `scheduled_posts`

```sql
CREATE TABLE scheduled_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id),
  content text,
  media_urls jsonb,
  platforms jsonb,
  scheduled_at timestamptz NOT NULL,
  status text CHECK (status IN ('scheduled', 'published', 'cancelled')),
  created_at timestamptz DEFAULT now()
);
```

### Cron Job avec pg_cron

```sql
-- Vérifier toutes les minutes les posts à publier
SELECT cron.schedule(
  'publish-scheduled-posts',
  '* * * * *',
  $$
  SELECT FROM publish_due_posts()
  $$
);
```

## 8. Security et Conformité

### Chiffrement des Tokens

```sql
-- Fonction pour chiffrer les tokens
CREATE OR REPLACE FUNCTION encrypt_token(token text)
RETURNS text AS $$
  SELECT pgp_sym_encrypt(token, current_setting('app.encryption_key'));
$$ LANGUAGE plpgsql;

-- Fonction pour déchiffrer
CREATE OR REPLACE FUNCTION decrypt_token(encrypted_token text)
RETURNS text AS $$
  SELECT pgp_sym_decrypt(encrypted_token::bytea, current_setting('app.encryption_key'));
$$ LANGUAGE plpgsql;
```

## 9. Prochaines Étapes d'Implémentation

### Phase 1: OAuth Flow Complet
- [ ] Créer Edge Function pour initier OAuth
- [ ] Créer Edge Function pour callback OAuth
- [ ] Implémenter le stockage sécurisé des tokens

### Phase 2: Publishers de Base
- [ ] Instagram Publisher (Graph API)
- [ ] TikTok Publisher (Business API)
- [ ] YouTube Publisher (Data API)

### Phase 3: Queue et Publication
- [ ] Installer pg_boss
- [ ] Créer jobs de publication
- [ ] Implémenter retry logic

### Phase 4: Médias
- [ ] Edge Function de traitement d'images
- [ ] Upload vers Supabase Storage
- [ ] Optimisation automatique

### Phase 5: UI/UX
- [ ] Preview par plateforme
- [ ] Personnalisation du contenu
- [ ] Dashboard de statuts

## 10. Architecture des Fichiers Frontend

### Structure Proposée

```
src/
├── services/
│   ├── publishers/
│   │   ├── BasePublisher.ts
│   │   ├── InstagramPublisher.ts
│   │   ├── TikTokPublisher.ts
│   │   └── YouTubePublisher.ts
│   ├── oauth/
│   │   ├── OAuthManager.ts
│   │   └── TokenRefresher.ts
│   ├── content/
│   │   ├── ContentValidator.ts
│   │   └── ContentAdapter.ts
│   └── media/
│       ├── MediaUploader.ts
│       └── MediaProcessor.ts
├── components/
│   ├── ConnectedAccountsPage.tsx
│   ├── CreatePostPage.tsx
│   └── ...
├── lib/
│   └── supabase.ts
└── types/
    └── social.ts
```

## 11. Conclusion

Cette architecture permet de :
- ✅ Gérer l'authentification OAuth pour chaque plateforme
- ✅ Adapter le contenu selon les contraintes de chaque réseau
- ✅ Publier de manière asynchrone avec gestion de queue
- ✅ Tracer le statut de chaque publication
- ✅ Gérer les médias avec optimisation automatique
- ✅ Planifier des posts à l'avance
- ✅ Maintenir la sécurité des tokens OAuth

L'implémentation se fera progressivement en commençant par les fonctionnalités de base (OAuth) puis en ajoutant les features avancées.


# Guide des Edge Functions Supabase

> Version 1.0 | Dernière mise à jour : 2025-11-28

## Vue d'Ensemble

Les Edge Functions sont des fonctions serverless exécutées sur l'infrastructure Supabase (Deno). Elles permettent d'exécuter du code côté serveur sans gérer de serveur, idéal pour :

- Opérations OAuth (éviter les problèmes CORS)
- Publication sécurisée sur les réseaux sociaux
- Gestion des tokens (refresh, rotation)
- Tâches programmées (Cron Jobs)

## Liste des Edge Functions

| Fonction | Description | Déclencheur |
|----------|-------------|-------------|
| `oauth-exchange` | Échange code OAuth → tokens | Appel HTTP |
| `oauth-profile` | Récupère le profil utilisateur | Appel HTTP |
| `refresh-tokens` | Rafraîchit les tokens expirés | Cron Job + HTTP |
| `publish-post` | Publie sur les réseaux sociaux | Appel HTTP |
| `schedule-processor` | Traite les publications programmées | Cron Job |
| `rotate-tokens` | Rotation sécurisée des tokens | Cron Job + HTTP |

---

## oauth-exchange

### Description
Échange le code d'autorisation OAuth contre des tokens d'accès. Contourne les restrictions CORS des APIs OAuth.

### Emplacement
```
supabase/functions/oauth-exchange/index.ts
```

### Endpoint
```
POST https://cyyahmwjvfnyqjbekaom.supabase.co/functions/v1/oauth-exchange
```

### Headers requis
```
Content-Type: application/json
apikey: <SUPABASE_ANON_KEY>
Authorization: Bearer <SUPABASE_ANON_KEY>
```

### Body
```json
{
  "platform": "linkedin",
  "code": "authorization_code_from_oauth",
  "redirect_uri": "https://basirapublishing.com/auth/callback/linkedin",
  "code_verifier": "optional_pkce_verifier"
}
```

### Plateformes supportées
- `twitter` - Basic Auth + PKCE
- `tiktok` - client_key au lieu de client_id
- `linkedin` - Standard OAuth 2.0
- `pinterest` - Basic Auth
- `reddit` - Basic Auth + User-Agent
- `threads` - Standard OAuth 2.0

### Réponse
```json
{
  "access_token": "token_xxx",
  "refresh_token": "refresh_xxx",
  "expires_in": 3600,
  "token_type": "Bearer",
  "scope": "read write"
}
```

### Secrets requis
```
TWITTER_CLIENT_ID, TWITTER_CLIENT_SECRET
TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET
LINKEDIN_CLIENT_ID, LINKEDIN_CLIENT_SECRET
PINTEREST_CLIENT_ID, PINTEREST_CLIENT_SECRET
REDDIT_CLIENT_ID, REDDIT_CLIENT_SECRET
```

---

## oauth-profile

### Description
Récupère le profil utilisateur après authentification OAuth.

### Emplacement
```
supabase/functions/oauth-profile/index.ts
```

### Endpoint
```
POST https://cyyahmwjvfnyqjbekaom.supabase.co/functions/v1/oauth-profile
```

### Body
```json
{
  "platform": "pinterest",
  "access_token": "access_token_xxx"
}
```

### Endpoints par plateforme

| Plateforme | API Endpoint |
|------------|--------------|
| twitter | `https://api.twitter.com/2/users/me?user.fields=profile_image_url,public_metrics` |
| tiktok | `https://open.tiktokapis.com/v2/user/info/?fields=open_id,union_id,avatar_url,display_name,follower_count,video_count` |
| linkedin | `https://api.linkedin.com/v2/userinfo` |
| pinterest | `https://api.pinterest.com/v5/user_account` |
| reddit | `https://oauth.reddit.com/api/v1/me` |
| threads | `https://graph.threads.net/me?fields=id,username,threads_profile_picture_url` |

### Réponse (exemple Pinterest)
```json
{
  "id": "123456789",
  "username": "moncompte",
  "business_name": "Ma Boutique",
  "profile_image": "https://...",
  "follower_count": 1500,
  "pin_count": 42,
  "account_type": "BUSINESS"
}
```

---

## refresh-tokens

### Description
Rafraîchit automatiquement les tokens OAuth avant leur expiration.

### Emplacement
```
supabase/functions/refresh-tokens/index.ts
supabase/functions/_shared/token-utils.ts
```

### Endpoint
```
POST https://cyyahmwjvfnyqjbekaom.supabase.co/functions/v1/refresh-tokens
```

### Headers
```
Authorization: Bearer <SERVICE_ROLE_KEY>
Content-Type: application/json
```

### Body (optionnel)
```json
{
  "user_id": "uuid",        // Filtrer par utilisateur
  "connection_id": "uuid",  // Filtrer par connexion
  "force": false            // Forcer même si non expiré
}
```

### Logique de refresh

1. Récupère toutes les connexions `connected = true`
2. Pour chaque connexion :
   - Vérifie si `expires_at` est dans les 5 prochaines minutes
   - Si oui, appelle la fonction de refresh appropriée
   - Met à jour `access_token`, `refresh_token`, `expires_at`

### Fonctions de refresh par plateforme

```typescript
// Facebook/Instagram - Token exchange
refreshFacebookToken(accessToken, clientId, clientSecret)

// Google/YouTube - Standard refresh
refreshGoogleToken(refreshToken, clientId, clientSecret)

// TikTok - Refresh avec client_key
refreshTikTokToken(refreshToken, clientKey, clientSecret)

// Twitter - Basic Auth + refresh_token
refreshTwitterToken(refreshToken, clientId, clientSecret)

// LinkedIn - Standard refresh
refreshLinkedInToken(refreshToken, clientId, clientSecret)

// Pinterest - Basic Auth
refreshPinterestToken(refreshToken, clientId, clientSecret)

// Reddit - Basic Auth + User-Agent
refreshRedditToken(refreshToken, clientId, clientSecret)

// Threads - Token exchange (comme Facebook)
refreshThreadsToken(accessToken)
```

### Cron Job
```sql
-- supabase/migrations/017_token_refresh_cron.sql
SELECT cron.schedule(
  'refresh-oauth-tokens',
  '*/30 * * * *',  -- Toutes les 30 minutes
  $$SELECT invoke_token_refresh()$$
);
```

---

## publish-post

### Description
Publie du contenu sur les réseaux sociaux de manière sécurisée.

### Emplacement
```
supabase/functions/publish-post/index.ts
```

### Endpoint
```
POST https://cyyahmwjvfnyqjbekaom.supabase.co/functions/v1/publish-post
```

### Headers
```
Authorization: Bearer <USER_JWT>
Content-Type: application/json
```

### Body
```json
{
  "connection_id": "uuid",
  "content": "Mon contenu à publier",
  "media_urls": ["https://example.com/image.jpg"],
  "options": {
    "schedule_at": "2025-12-01T10:00:00Z"
  }
}
```

### Flux de publication

1. Valide l'authentification utilisateur
2. Récupère la connexion sociale
3. Vérifie et rafraîchit le token si nécessaire
4. Appelle l'API de la plateforme
5. Retourne le résultat

---

## schedule-processor

### Description
Traite les publications programmées en attente.

### Emplacement
```
supabase/functions/schedule-processor/index.ts
```

### Cron Job
```sql
-- supabase/migrations/011_setup_cron_jobs.sql
SELECT cron.schedule(
  'process-scheduled-posts',
  '* * * * *',  -- Toutes les minutes
  $$SELECT invoke_schedule_processor()$$
);
```

### Logique

1. Récupère les posts avec `status = 'pending'` et `scheduled_at <= NOW()`
2. Pour chaque post :
   - Met à jour `status = 'publishing'`
   - Appelle `publish-post`
   - Met à jour `status = 'published'` ou `status = 'failed'`
   - Crée une notification

---

## Déploiement

### Prérequis
- Supabase CLI installé
- Projet lié : `npx supabase link --project-ref cyyahmwjvfnyqjbekaom`

### Déployer une fonction
```bash
npx supabase functions deploy oauth-exchange --project-ref cyyahmwjvfnyqjbekaom
npx supabase functions deploy oauth-profile --project-ref cyyahmwjvfnyqjbekaom
npx supabase functions deploy refresh-tokens --project-ref cyyahmwjvfnyqjbekaom
```

### Déployer toutes les fonctions
```bash
npx supabase functions deploy --project-ref cyyahmwjvfnyqjbekaom
```

### Configurer les secrets
```bash
npx supabase secrets set TWITTER_CLIENT_ID=xxx --project-ref cyyahmwjvfnyqjbekaom
npx supabase secrets set TWITTER_CLIENT_SECRET=xxx --project-ref cyyahmwjvfnyqjbekaom
npx supabase secrets set LINKEDIN_CLIENT_ID=xxx --project-ref cyyahmwjvfnyqjbekaom
npx supabase secrets set LINKEDIN_CLIENT_SECRET=xxx --project-ref cyyahmwjvfnyqjbekaom
npx supabase secrets set PINTEREST_CLIENT_ID=xxx --project-ref cyyahmwjvfnyqjbekaom
npx supabase secrets set PINTEREST_CLIENT_SECRET=xxx --project-ref cyyahmwjvfnyqjbekaom
```

### Lister les fonctions déployées
```bash
npx supabase functions list --project-ref cyyahmwjvfnyqjbekaom
```

---

## Monitoring

### Logs en temps réel
```bash
npx supabase functions logs oauth-exchange --project-ref cyyahmwjvfnyqjbekaom
```

### Dashboard Supabase
Accédez aux logs dans :
- **Supabase Dashboard** → **Edge Functions** → **Logs**

---

## Dépannage

### CORS Errors
Les Edge Functions incluent les headers CORS :
```typescript
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
```

### Missing Credentials
Vérifiez les secrets :
```bash
npx supabase secrets list --project-ref cyyahmwjvfnyqjbekaom
```

### Token Refresh Fails
1. Vérifiez que le `refresh_token` existe
2. Vérifiez les credentials de la plateforme
3. Consultez les logs de la fonction

---

## Voir Aussi

- [SERVICES-API.md](./SERVICES-API.md) - Documentation des services
- [SECURITY.md](./SECURITY.md) - Sécurité des tokens
- [DATABASE-SCHEMA.md](./DATABASE-SCHEMA.md) - Schéma de la base de données

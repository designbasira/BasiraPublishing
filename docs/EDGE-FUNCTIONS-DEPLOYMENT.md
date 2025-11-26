# Guide de Déploiement des Edge Functions Supabase

## Prérequis

1. **Supabase CLI** installé
   ```bash
   npm install -g supabase
   ```

2. **Accès au projet Supabase** avec les droits d'administration

3. **Variables d'environnement** configurées

---

## 1. Configuration des Secrets Supabase

Les Edge Functions ont besoin des secrets OAuth pour fonctionner. Configurez-les via le Dashboard Supabase ou la CLI.

### Via Supabase CLI

```bash
# Se connecter à Supabase
supabase login

# Lier le projet
supabase link --project-ref YOUR_PROJECT_REF

# Configurer les secrets OAuth
supabase secrets set FACEBOOK_APP_ID=your_facebook_app_id
supabase secrets set FACEBOOK_APP_SECRET=your_facebook_app_secret
supabase secrets set YOUTUBE_CLIENT_ID=your_youtube_client_id
supabase secrets set YOUTUBE_CLIENT_SECRET=your_youtube_client_secret
supabase secrets set TIKTOK_CLIENT_KEY=your_tiktok_client_key
supabase secrets set TIKTOK_CLIENT_SECRET=your_tiktok_client_secret
supabase secrets set TWITTER_CLIENT_ID=your_twitter_client_id
supabase secrets set TWITTER_CLIENT_SECRET=your_twitter_client_secret
supabase secrets set LINKEDIN_CLIENT_ID=your_linkedin_client_id
supabase secrets set LINKEDIN_CLIENT_SECRET=your_linkedin_client_secret
supabase secrets set PINTEREST_CLIENT_ID=your_pinterest_client_id
supabase secrets set PINTEREST_CLIENT_SECRET=your_pinterest_client_secret
supabase secrets set REDDIT_CLIENT_ID=your_reddit_client_id
supabase secrets set REDDIT_CLIENT_SECRET=your_reddit_client_secret
supabase secrets set SNAPCHAT_CLIENT_ID=your_snapchat_client_id
supabase secrets set SNAPCHAT_CLIENT_SECRET=your_snapchat_client_secret
```

### Via Dashboard Supabase

1. Aller dans **Project Settings** → **Edge Functions**
2. Cliquer sur **Manage Secrets**
3. Ajouter chaque secret OAuth

---

## 2. Déploiement des Edge Functions

### Déployer toutes les functions

```bash
cd supabase

# Déployer toutes les functions
supabase functions deploy

# Ou déployer une function spécifique
supabase functions deploy publish-post
supabase functions deploy refresh-tokens
supabase functions deploy schedule-processor
```

### Vérifier le déploiement

```bash
# Lister les functions déployées
supabase functions list
```

---

## 3. Configuration des Cron Jobs

### Activer les extensions nécessaires

1. Aller dans **Database** → **Extensions**
2. Activer **pg_cron** (pour les tâches planifiées)
3. Activer **pg_net** (pour les appels HTTP depuis PostgreSQL)

### Exécuter la migration

```bash
# Via npm script
npm run db:migrate

# Ou manuellement dans SQL Editor du Dashboard
```

### Configurer les settings pour le Cron Job

Dans le **SQL Editor** du Dashboard Supabase, exécutez :

```sql
-- Configurer l'URL Supabase (remplacer par votre URL)
ALTER DATABASE postgres SET app.settings.supabase_url = 'https://YOUR_PROJECT_REF.supabase.co';

-- Configurer la clé service role (à récupérer dans Project Settings → API)
ALTER DATABASE postgres SET app.settings.service_role_key = 'YOUR_SERVICE_ROLE_KEY';
```

### Vérifier le Cron Job

```sql
-- Voir les jobs planifiés
SELECT * FROM cron.job;

-- Voir l'historique des exécutions
SELECT * FROM cron.job_run_details ORDER BY start_time DESC LIMIT 10;
```

---

## 4. Test des Edge Functions

### Test manuel - refresh-tokens

```bash
curl -X POST 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/refresh-tokens' \
  -H 'Authorization: Bearer YOUR_ANON_KEY' \
  -H 'Content-Type: application/json' \
  -d '{"force": true}'
```

### Test manuel - publish-post

```bash
curl -X POST 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/publish-post' \
  -H 'Authorization: Bearer YOUR_ANON_KEY' \
  -H 'Content-Type: application/json' \
  -d '{
    "user_id": "YOUR_USER_ID",
    "connection_ids": ["CONNECTION_ID_1"],
    "content": {
      "text": "Test post from Edge Function"
    }
  }'
```

### Test manuel - schedule-processor

```bash
curl -X POST 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/schedule-processor' \
  -H 'Authorization: Bearer YOUR_SERVICE_ROLE_KEY' \
  -H 'Content-Type: application/json'
```

---

## 5. Monitoring et Logs

### Voir les logs des Edge Functions

```bash
# Logs en temps réel
supabase functions logs schedule-processor --follow

# Logs récents
supabase functions logs publish-post
```

### Via Dashboard

1. Aller dans **Edge Functions**
2. Cliquer sur une function
3. Onglet **Logs**

---

## 6. Troubleshooting

### Erreur: "No secrets found"

Vérifiez que les secrets sont correctement configurés :
```bash
supabase secrets list
```

### Erreur: "Token refresh failed"

1. Vérifiez que le refresh_token est stocké dans `social_connections`
2. Vérifiez que les credentials OAuth sont corrects
3. Consultez les logs pour plus de détails

### Erreur: "pg_cron not available"

1. Activez l'extension pg_cron dans le Dashboard
2. Redémarrez la base de données si nécessaire

### Le Cron Job ne s'exécute pas

1. Vérifiez que pg_cron est activé : `SELECT * FROM pg_extension WHERE extname = 'pg_cron';`
2. Vérifiez que pg_net est activé : `SELECT * FROM pg_extension WHERE extname = 'pg_net';`
3. Vérifiez les settings : `SELECT current_setting('app.settings.supabase_url', true);`

---

## 7. Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      FRONTEND (React)                        │
│  ┌─────────────────┐  ┌─────────────────┐                   │
│  │  TokenService   │  │  PublishService │                   │
│  └────────┬────────┘  └────────┬────────┘                   │
└───────────┼─────────────────────┼───────────────────────────┘
            │                     │
            ▼                     ▼
┌─────────────────────────────────────────────────────────────┐
│                   SUPABASE EDGE FUNCTIONS                    │
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐ │
│  │ refresh-tokens  │  │  publish-post   │  │  schedule-   │ │
│  │                 │  │                 │  │  processor   │ │
│  └────────┬────────┘  └────────┬────────┘  └──────┬───────┘ │
│           │                    │                   │         │
│           └────────────────────┴───────────────────┘         │
│                            │                                 │
│                   _shared/token-utils.ts                     │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                     SUPABASE DATABASE                        │
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐ │
│  │ social_         │  │ scheduled_      │  │ notifications│ │
│  │ connections     │  │ posts           │  │              │ │
│  └─────────────────┘  └─────────────────┘  └──────────────┘ │
│                                                              │
│  ┌─────────────────────────────────────────────────────────┐│
│  │                    pg_cron (Cron Job)                   ││
│  │         Appelle schedule-processor toutes les minutes   ││
│  └─────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    APIs RÉSEAUX SOCIAUX                      │
│  Facebook │ Instagram │ TikTok │ YouTube │ LinkedIn │ etc. │
└─────────────────────────────────────────────────────────────┘
```

---

## 8. Checklist de Déploiement

- [ ] Supabase CLI installé et connecté
- [ ] Secrets OAuth configurés
- [ ] Edge Functions déployées
- [ ] Extension pg_cron activée
- [ ] Extension pg_net activée
- [ ] Migration 011 exécutée
- [ ] Settings app.settings configurés
- [ ] Cron Job vérifié dans cron.job
- [ ] Tests manuels effectués
- [ ] Logs vérifiés

---

*Document créé par Claude Code - 26 Nov 2025*

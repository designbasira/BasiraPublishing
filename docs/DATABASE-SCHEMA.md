# Schéma de Base de Données

> Version 3.0 | Dernière mise à jour : 2025-11-28

## Vue d'Ensemble

BasiraPublishing utilise **Supabase** (PostgreSQL) comme base de données. Toutes les tables utilisent **Row Level Security (RLS)** pour garantir que les utilisateurs n'accèdent qu'à leurs propres données.

---

## Diagramme des Relations

```
┌──────────────────┐     ┌─────────────────────────┐
│   auth.users     │     │    user_profiles        │
│   (Supabase)     │◄────┤                         │
└────────┬─────────┘     └─────────────────────────┘
         │
         │
    ┌────┴────────────────────────┐
    │                             │
    ▼                             ▼
┌─────────────────┐     ┌─────────────────────────┐
│   projects      │     │   user_preferences      │
└────────┬────────┘     └─────────────────────────┘
         │
         │ project_id (FK)
         ▼
┌─────────────────────────────┐
│    social_connections       │  ◄─── Comptes indépendants par projet
└─────────────┬───────────────┘
              │
    ┌─────────┴─────────┐
    │                   │
    ▼                   ▼
┌────────────────┐  ┌─────────────────────────┐
│ token_rotation │  │ token_security_alerts   │
│    _history    │  │                         │
└────────────────┘  └─────────────────────────┘
```

---

## Architecture Comptes par Projet (v3.0)

**Nouvelle architecture** : Chaque projet possède ses propres comptes sociaux indépendants.

- Un même compte YouTube peut être connecté dans plusieurs projets séparément
- Déconnecter un compte dans un projet n'affecte pas les autres projets
- La colonne `project_id` dans `social_connections` remplace l'ancienne table `project_social_accounts`

---

## Tables Principales

### 1. `social_connections`

Stocke les connexions OAuth des utilisateurs vers les réseaux sociaux. **Chaque entrée appartient à un seul projet.**

```sql
CREATE TABLE social_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,  -- NOUVEAU v3.0
  platform TEXT NOT NULL,
  username TEXT,
  external_account_id TEXT,  -- ID unique du compte sur la plateforme
  access_token TEXT NOT NULL,
  refresh_token TEXT,
  expires_at TIMESTAMPTZ,
  connected BOOLEAN DEFAULT true,
  followers_count TEXT,
  posts_count TEXT,
  profile_data JSONB,
  last_sync_at TIMESTAMPTZ,
  -- Colonnes de sécurité des tokens (v3.0)
  tokens_encrypted BOOLEAN DEFAULT false,
  last_rotation_at TIMESTAMPTZ,
  rotation_count INTEGER DEFAULT 0,
  token_version INTEGER DEFAULT 1,
  last_used_at TIMESTAMPTZ,
  use_count INTEGER DEFAULT 0,
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

| Colonne | Type | Description |
|---------|------|-------------|
| `id` | UUID | Identifiant unique |
| `user_id` | UUID | Référence vers l'utilisateur |
| `project_id` | UUID | **NOUVEAU** - Projet propriétaire du compte |
| `platform` | TEXT | Nom de la plateforme (instagram, tiktok, etc.) |
| `username` | TEXT | Nom d'utilisateur sur la plateforme |
| `external_account_id` | TEXT | **NOUVEAU** - ID unique du compte sur la plateforme |
| `access_token` | TEXT | Token OAuth (chiffré si `tokens_encrypted=true`) |
| `refresh_token` | TEXT | Token de rafraîchissement |
| `expires_at` | TIMESTAMPTZ | Date d'expiration du token |
| `connected` | BOOLEAN | État de la connexion |
| `followers_count` | TEXT | Nombre d'abonnés |
| `posts_count` | TEXT | **NOUVEAU** - Nombre de publications |
| `profile_data` | JSONB | Données de profil supplémentaires |
| `last_sync_at` | TIMESTAMPTZ | Dernière synchronisation |
| `tokens_encrypted` | BOOLEAN | **NOUVEAU** - Tokens chiffrés |
| `last_rotation_at` | TIMESTAMPTZ | **NOUVEAU** - Dernière rotation |
| `rotation_count` | INTEGER | **NOUVEAU** - Nombre de rotations |
| `token_version` | INTEGER | **NOUVEAU** - Version du token |
| `last_used_at` | TIMESTAMPTZ | **NOUVEAU** - Dernière utilisation |
| `use_count` | INTEGER | **NOUVEAU** - Nombre d'utilisations |

**Indexes :**
```sql
CREATE INDEX idx_social_connections_user_id ON social_connections(user_id);
CREATE INDEX idx_social_connections_platform ON social_connections(platform);
CREATE INDEX idx_social_connections_project_id ON social_connections(project_id);

-- Contrainte unique: un compte par plateforme par projet
CREATE UNIQUE INDEX social_connections_unique_per_project
ON social_connections(user_id, platform, project_id, external_account_id)
WHERE external_account_id IS NOT NULL;

-- Fallback pour comptes sans external_account_id
CREATE UNIQUE INDEX social_connections_unique_per_project_username
ON social_connections(user_id, platform, project_id, username)
WHERE external_account_id IS NULL;
```

**RLS Policies :**
```sql
-- SELECT
CREATE POLICY "Users can view their own social connections"
  ON social_connections FOR SELECT
  USING (auth.uid() = user_id);

-- INSERT
CREATE POLICY "Users can insert their own social connections"
  ON social_connections FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- UPDATE
CREATE POLICY "Users can update their own social connections"
  ON social_connections FOR UPDATE
  USING (auth.uid() = user_id);

-- DELETE
CREATE POLICY "Users can delete their own social connections"
  ON social_connections FOR DELETE
  USING (auth.uid() = user_id);
```

---

### 2. `projects`

Gestion des projets thématiques pour regrouper les comptes sociaux.

```sql
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  color TEXT DEFAULT '#D4AF37',
  cover_image TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT projects_name_min_length CHECK (char_length(name) >= 2),
  CONSTRAINT projects_name_max_length CHECK (char_length(name) <= 100),
  CONSTRAINT projects_unique_name_per_user UNIQUE (user_id, name)
);
```

| Colonne | Type | Description |
|---------|------|-------------|
| `id` | UUID | Identifiant unique |
| `user_id` | UUID | Propriétaire du projet |
| `name` | TEXT | Nom du projet (2-100 caractères) |
| `description` | TEXT | Description optionnelle |
| `color` | TEXT | Couleur hex (défaut: or #D4AF37) |
| `cover_image` | TEXT | Image de couverture |
| `created_at` | TIMESTAMPTZ | Date de création |
| `updated_at` | TIMESTAMPTZ | Dernière modification |

---

### 3. `token_rotation_history` (NOUVEAU v3.0)

Historique des rotations de tokens pour audit et rollback.

```sql
CREATE TABLE token_rotation_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  connection_id UUID REFERENCES social_connections(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  platform TEXT NOT NULL,
  previous_access_token TEXT,
  previous_refresh_token TEXT,
  rotation_reason TEXT CHECK (rotation_reason IN (
    'scheduled', 'manual', 'refresh', 'security', 'expired', 'revoked'
  )),
  rotated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  expires_at TIMESTAMPTZ,
  is_valid BOOLEAN DEFAULT FALSE,
  invalidated_at TIMESTAMPTZ,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

| Colonne | Type | Description |
|---------|------|-------------|
| `connection_id` | UUID | Connexion concernée |
| `previous_access_token` | TEXT | Ancien token d'accès (chiffré) |
| `previous_refresh_token` | TEXT | Ancien refresh token (chiffré) |
| `rotation_reason` | TEXT | Raison de la rotation |
| `is_valid` | BOOLEAN | Token encore valide pour rollback |

---

### 4. `token_security_alerts` (NOUVEAU v3.0)

Alertes de sécurité liées aux tokens OAuth.

```sql
CREATE TABLE token_security_alerts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  connection_id UUID REFERENCES social_connections(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  alert_type TEXT NOT NULL CHECK (alert_type IN (
    'suspicious_activity', 'token_leak_detected', 'unusual_location',
    'multiple_failures', 'token_reuse', 'expired_token_use'
  )),
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  description TEXT,
  incident_data JSONB DEFAULT '{}',
  acknowledged BOOLEAN DEFAULT FALSE,
  acknowledged_at TIMESTAMPTZ,
  resolved BOOLEAN DEFAULT FALSE,
  resolved_at TIMESTAMPTZ,
  resolution_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

### 5. `scheduled_posts`

Publications planifiées.

```sql
CREATE TABLE scheduled_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  media_urls TEXT[],
  platforms TEXT[] NOT NULL,
  scheduled_at TIMESTAMPTZ NOT NULL,
  status TEXT DEFAULT 'scheduled' CHECK (status IN (
    'scheduled', 'publishing', 'published', 'failed', 'cancelled'
  )),
  publish_results JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

### 6. `drafts`

Brouillons de publications.

```sql
CREATE TABLE drafts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT,
  content TEXT NOT NULL,
  media_urls TEXT[],
  platforms TEXT[],
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

### 7. `notifications`

Système de notifications utilisateur.

```sql
CREATE TABLE notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT,
  data JSONB DEFAULT '{}',
  read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

### 8. `user_profiles`

Informations de profil étendues des utilisateurs.

```sql
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  first_name TEXT,
  last_name TEXT,
  company TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

### 9. `user_preferences`

Préférences utilisateur (langue, thème, notifications).

```sql
CREATE TABLE user_preferences (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  language TEXT DEFAULT 'fr',
  dark_mode BOOLEAN DEFAULT true,
  notifications JSONB DEFAULT '{
    "scheduledPosts": true,
    "newComments": true,
    "socialMentions": true,
    "weeklyReports": true,
    "appUpdates": true,
    "realtimeAlerts": true,
    "importantStats": true,
    "publicationReminders": true
  }'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## Vues

### `projects_with_stats`

Projets avec nombre de comptes connectés.

```sql
CREATE OR REPLACE VIEW projects_with_stats AS
SELECT
  p.id,
  p.user_id,
  p.name,
  p.description,
  p.color,
  p.cover_image,
  p.created_at,
  p.updated_at,
  COUNT(CASE WHEN sc.connected = true THEN 1 END) AS accounts_count
FROM projects p
LEFT JOIN social_connections sc ON p.id = sc.project_id
GROUP BY p.id, p.user_id, p.name, p.description, p.color, p.cover_image, p.created_at, p.updated_at;
```

---

### `token_security_dashboard`

Dashboard de sécurité des tokens par utilisateur.

```sql
CREATE OR REPLACE VIEW token_security_dashboard AS
SELECT
  sc.user_id,
  COUNT(*) AS total_connections,
  COUNT(*) FILTER (WHERE sc.tokens_encrypted = TRUE) AS encrypted_tokens,
  COUNT(*) FILTER (WHERE sc.tokens_encrypted = FALSE OR sc.tokens_encrypted IS NULL) AS unencrypted_tokens,
  COUNT(*) FILTER (WHERE sc.last_rotation_at > NOW() - INTERVAL '30 days') AS recently_rotated,
  COUNT(*) FILTER (WHERE sc.last_rotation_at IS NULL OR sc.last_rotation_at < NOW() - INTERVAL '30 days') AS needs_rotation,
  COUNT(*) FILTER (WHERE sc.expires_at IS NOT NULL AND sc.expires_at < NOW()) AS expired_tokens,
  AVG(sc.rotation_count)::INTEGER AS avg_rotations,
  (SELECT COUNT(*) FROM token_security_alerts tsa WHERE tsa.user_id = sc.user_id AND tsa.resolved = FALSE) AS pending_alerts
FROM social_connections sc
GROUP BY sc.user_id;
```

---

## Fonctions

### `get_project_accounts(UUID)`

Récupère les comptes sociaux d'un projet.

```sql
CREATE OR REPLACE FUNCTION get_project_accounts(p_project_id UUID)
RETURNS TABLE (
  id UUID,
  platform TEXT,
  username TEXT,
  connected BOOLEAN,
  followers_count TEXT,
  posts_count TEXT,
  profile_data JSONB,
  last_sync_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT
    sc.id, sc.platform, sc.username, sc.connected,
    sc.followers_count, sc.posts_count, sc.profile_data,
    sc.last_sync_at, sc.created_at
  FROM social_connections sc
  WHERE sc.project_id = p_project_id
  AND sc.user_id = auth.uid()
  ORDER BY sc.platform ASC, sc.created_at DESC;
END;
$$;
```

---

### `rotate_token()`

Effectue une rotation de token avec historisation.

```sql
CREATE OR REPLACE FUNCTION rotate_token(
  p_connection_id UUID,
  p_new_access_token TEXT,
  p_new_refresh_token TEXT DEFAULT NULL,
  p_new_expires_at TIMESTAMPTZ DEFAULT NULL,
  p_reason TEXT DEFAULT 'manual',
  p_ip_address INET DEFAULT NULL,
  p_user_agent TEXT DEFAULT NULL
)
RETURNS JSONB
```

---

### `rollback_token()`

Restaure un token précédent depuis l'historique.

```sql
CREATE OR REPLACE FUNCTION rollback_token(
  p_connection_id UUID,
  p_history_id UUID DEFAULT NULL
)
RETURNS JSONB
```

---

### `get_tokens_needing_rotation()`

Liste les tokens qui doivent être renouvelés.

```sql
CREATE OR REPLACE FUNCTION get_tokens_needing_rotation(
  p_max_age_days INTEGER DEFAULT 30
)
RETURNS TABLE (
  connection_id UUID,
  user_id UUID,
  platform TEXT,
  username TEXT,
  last_rotation_at TIMESTAMPTZ,
  days_since_rotation INTEGER,
  rotation_count INTEGER
)
```

---

## Migrations

Les migrations sont stockées dans `supabase/migrations/` :

| Fichier | Description |
|---------|-------------|
| `000_create_exec_sql_function.sql` | Fonction pour exécuter SQL (migrations auto) |
| `001_setup_encryption.sql` | Setup chiffrement pgcrypto |
| `002_*.sql` | Tables projets de base |
| `003_add_posts_count.sql` | Compteur de posts |
| `004_add_external_account_id.sql` | ID externe des comptes |
| `007_independent_accounts_per_project.sql` | **Comptes indépendants par projet** |
| `008_create_notifications_table.sql` | Table notifications |
| `009_create_scheduled_posts_table.sql` | Publications planifiées |
| `010_create_drafts_table.sql` | Brouillons |
| `011_setup_cron_jobs.sql` | Cron Jobs (schedule-processor) |
| `012_enable_token_encryption.sql` | Chiffrement des tokens |
| `013_token_rotation_system.sql` | **Système rotation tokens** |
| `014_analytics_cache_tables.sql` | Cache analytics |
| `015_media_library_tables.sql` | Bibliothèque média |
| `016_collaboration_system.sql` | Système de collaboration |
| `017_token_refresh_cron.sql` | **Cron Job refresh tokens** |
| `018_fix_project_accounts_view.sql` | Fix vue projets |

---

## Sécurité

### Row Level Security (RLS)
Toutes les tables ont RLS activé. Chaque politique vérifie `auth.uid()` pour s'assurer que l'utilisateur n'accède qu'à ses propres données.

### Chiffrement des Tokens

Les tokens OAuth peuvent être chiffrés avec pgcrypto. Voir la migration `012_enable_token_encryption.sql`.

```sql
-- Vérifier si les tokens sont chiffrés
SELECT tokens_encrypted FROM social_connections WHERE id = 'xxx';

-- Les fonctions encrypt_token() et decrypt_token() gèrent le chiffrement
```

---

## Table Supprimée

### ~~`project_social_accounts`~~ (SUPPRIMÉE v3.0)

Cette table de liaison many-to-many a été **supprimée** et remplacée par la colonne `project_id` directement dans `social_connections`.

Migration: `007_independent_accounts_per_project.sql`

---

## Requêtes Communes

### Récupérer les projets avec le nombre de comptes

```sql
SELECT * FROM projects_with_stats
WHERE user_id = auth.uid()
ORDER BY created_at DESC;
```

### Récupérer les comptes d'un projet

```sql
SELECT * FROM get_project_accounts('project-uuid-here');
```

### Récupérer toutes les connexions d'un utilisateur

```sql
SELECT * FROM social_connections
WHERE user_id = auth.uid()
AND connected = true
ORDER BY platform, username;
```

### Vérifier les tokens expirés

```sql
SELECT * FROM social_connections
WHERE user_id = auth.uid()
AND expires_at < NOW()
AND connected = true;
```

### Dashboard sécurité

```sql
SELECT * FROM token_security_dashboard
WHERE user_id = auth.uid();
```

---

## Storage Buckets

### `user-files`
Stockage des avatars et fichiers utilisateur.

**Structure des dossiers :**
```
user-files/
├── {user_id}/
│   ├── avatar.jpg
│   └── media/
│       ├── image1.jpg
│       └── video1.mp4
```

---

## Voir Aussi

- [ARCHITECTURE.md](./ARCHITECTURE.md) - Architecture globale
- [PROJECTS-SYSTEM.md](./PROJECTS-SYSTEM.md) - Système de projets détaillé
- [SECURITY.md](./SECURITY.md) - Guide de sécurité
- [EDGE-FUNCTIONS-GUIDE.md](./EDGE-FUNCTIONS-GUIDE.md) - Guide Edge Functions
- [supabase/migrations/](../supabase/migrations/) - Scripts de migration

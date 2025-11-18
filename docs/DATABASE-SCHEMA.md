# Schéma de Base de Données

> Version 2.0 | Dernière mise à jour : 2025-11-19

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
    ┌────┴────┐
    │         │
    ▼         ▼
┌─────────────────┐     ┌─────────────────────────┐
│   projects      │     │   user_preferences      │
└────────┬────────┘     └─────────────────────────┘
         │
         │
         ▼
┌─────────────────────────────┐
│ project_social_accounts     │
└──────────────┬──────────────┘
               │
               ▼
┌─────────────────────────────┐
│    social_connections       │
└─────────────────────────────┘
```

---

## Tables

### 1. `social_connections`

Stocke les connexions OAuth des utilisateurs vers les réseaux sociaux.

```sql
CREATE TABLE social_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  platform TEXT NOT NULL,
  username TEXT,
  access_token TEXT NOT NULL,
  refresh_token TEXT,
  expires_at TIMESTAMPTZ,
  followers_count TEXT,
  profile_data JSONB,
  connected BOOLEAN DEFAULT true,
  last_sync_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

| Colonne | Type | Description |
|---------|------|-------------|
| `id` | UUID | Identifiant unique |
| `user_id` | UUID | Référence vers l'utilisateur |
| `platform` | TEXT | Nom de la plateforme (instagram, tiktok, etc.) |
| `username` | TEXT | Nom d'utilisateur sur la plateforme |
| `access_token` | TEXT | Token OAuth (devrait être chiffré) |
| `refresh_token` | TEXT | Token de rafraîchissement |
| `expires_at` | TIMESTAMPTZ | Date d'expiration du token |
| `followers_count` | TEXT | Nombre d'abonnés |
| `profile_data` | JSONB | Données de profil supplémentaires |
| `connected` | BOOLEAN | État de la connexion |
| `last_sync_at` | TIMESTAMPTZ | Dernière synchronisation |

**Indexes :**
```sql
CREATE INDEX idx_social_connections_user_id ON social_connections(user_id);
CREATE INDEX idx_social_connections_platform ON social_connections(platform);
```

**RLS Policies :**
- SELECT : `auth.uid() = user_id`
- INSERT : `auth.uid() = user_id`
- UPDATE : `auth.uid() = user_id`
- DELETE : `auth.uid() = user_id`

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
| `created_at` | TIMESTAMPTZ | Date de création |
| `updated_at` | TIMESTAMPTZ | Dernière modification |

**Contraintes :**
- Nom entre 2 et 100 caractères
- Nom unique par utilisateur

**Indexes :**
```sql
CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_projects_created_at ON projects(created_at DESC);
```

**RLS Policies :**
```sql
-- SELECT
CREATE POLICY "Users can view their own projects"
  ON projects FOR SELECT
  USING (auth.uid() = user_id);

-- INSERT
CREATE POLICY "Users can create their own projects"
  ON projects FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- UPDATE
CREATE POLICY "Users can update their own projects"
  ON projects FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- DELETE
CREATE POLICY "Users can delete their own projects"
  ON projects FOR DELETE
  USING (auth.uid() = user_id);
```

---

### 3. `project_social_accounts`

Table de liaison many-to-many entre projets et comptes sociaux.

```sql
CREATE TABLE project_social_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  social_connection_id UUID NOT NULL REFERENCES social_connections(id) ON DELETE CASCADE,
  added_at TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT project_social_accounts_unique UNIQUE (project_id, social_connection_id)
);
```

| Colonne | Type | Description |
|---------|------|-------------|
| `id` | UUID | Identifiant unique |
| `project_id` | UUID | Référence vers le projet |
| `social_connection_id` | UUID | Référence vers la connexion sociale |
| `added_at` | TIMESTAMPTZ | Date d'ajout au projet |

**Indexes :**
```sql
CREATE INDEX idx_project_social_accounts_project_id
  ON project_social_accounts(project_id);
CREATE INDEX idx_project_social_accounts_social_connection_id
  ON project_social_accounts(social_connection_id);
```

**RLS Policies :**
```sql
-- SELECT : Via le projet parent
CREATE POLICY "Users can view their own project accounts"
  ON project_social_accounts FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_social_accounts.project_id
      AND projects.user_id = auth.uid()
    )
  );

-- INSERT : Vérifie propriété du projet ET du compte
CREATE POLICY "Users can add accounts to their projects"
  ON project_social_accounts FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_social_accounts.project_id
      AND projects.user_id = auth.uid()
    )
    AND EXISTS (
      SELECT 1 FROM social_connections
      WHERE social_connections.id = project_social_accounts.social_connection_id
      AND social_connections.user_id = auth.uid()
    )
  );

-- DELETE : Via le projet parent
CREATE POLICY "Users can remove accounts from their projects"
  ON project_social_accounts FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM projects
      WHERE projects.id = project_social_accounts.project_id
      AND projects.user_id = auth.uid()
    )
  );
```

---

### 4. `user_profiles`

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

| Colonne | Type | Description |
|---------|------|-------------|
| `id` | UUID | ID utilisateur (= auth.users.id) |
| `email` | TEXT | Email |
| `first_name` | TEXT | Prénom |
| `last_name` | TEXT | Nom |
| `company` | TEXT | Entreprise |
| `avatar_url` | TEXT | URL de l'avatar |

**Index :**
```sql
CREATE INDEX idx_user_profiles_email ON user_profiles(email);
```

**RLS Policies :** SELECT, INSERT, UPDATE limités à `auth.uid() = id`

---

### 5. `user_preferences`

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

| Colonne | Type | Description |
|---------|------|-------------|
| `id` | UUID | Identifiant unique |
| `user_id` | UUID | Référence utilisateur (unique) |
| `language` | TEXT | Code langue (fr, en, etc.) |
| `dark_mode` | BOOLEAN | Mode sombre activé |
| `notifications` | JSONB | Préférences de notifications |

**Structure des notifications :**
```json
{
  "scheduledPosts": true,
  "newComments": true,
  "socialMentions": true,
  "weeklyReports": true,
  "appUpdates": true,
  "realtimeAlerts": true,
  "importantStats": true,
  "publicationReminders": true
}
```

**RLS Policies :** SELECT, INSERT, UPDATE limités à `auth.uid() = user_id`

---

### 6. `keyword_queries`

Historique des recherches de mots-clés.

```sql
CREATE TABLE keyword_queries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  query TEXT NOT NULL,
  results JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## Fonctions et Triggers

### Mise à jour automatique de `updated_at`

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger pour chaque table avec updated_at
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_preferences_updated_at
  BEFORE UPDATE ON user_preferences
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

---

## Storage Buckets

### `user-files`
Stockage des avatars et fichiers utilisateur.

**Configuration :**
- Type : Public
- Politiques :
  - Upload : Utilisateurs authentifiés dans leur dossier
  - Lecture : Publique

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

## Migrations

Les migrations sont stockées dans `supabase/migrations/` :

| Fichier | Description |
|---------|-------------|
| `001_setup_encryption.sql` | Setup chiffrement pgcrypto |
| `002_create_projects.sql` | Création tables projets |
| `002_step1_tables.sql` | Tables projects et project_social_accounts |
| `002_step2_indexes.sql` | Indexes de performance |
| `002_step3_trigger.sql` | Triggers updated_at |
| `002_step4_rls.sql` | Politiques RLS |
| `002_step5_view.sql` | Vues |
| `002_step6_functions.sql` | Fonctions |
| `003_add_posts_count.sql` | Compteur de posts |
| `create_keyword_queries_table.sql` | Table mots-clés |

---

## Sécurité

### Row Level Security (RLS)
Toutes les tables ont RLS activé. Chaque politique vérifie `auth.uid()` pour s'assurer que l'utilisateur n'accède qu'à ses propres données.

### Chiffrement des Tokens (TODO)
Les tokens OAuth devraient être chiffrés avec pgcrypto :

```sql
-- À implémenter
UPDATE social_connections
SET access_token = pgp_sym_encrypt(access_token, 'encryption_key');
```

---

## Requêtes Communes

### Récupérer les projets avec le nombre de comptes
```sql
SELECT
  p.*,
  COUNT(psa.id) as accounts_count
FROM projects p
LEFT JOIN project_social_accounts psa ON p.id = psa.project_id
WHERE p.user_id = auth.uid()
GROUP BY p.id
ORDER BY p.created_at DESC;
```

### Récupérer un projet avec ses comptes
```sql
SELECT
  p.*,
  json_agg(sc.*) as accounts
FROM projects p
LEFT JOIN project_social_accounts psa ON p.id = psa.project_id
LEFT JOIN social_connections sc ON psa.social_connection_id = sc.id
WHERE p.id = $1 AND p.user_id = auth.uid()
GROUP BY p.id;
```

### Récupérer toutes les connexions d'un utilisateur
```sql
SELECT * FROM social_connections
WHERE user_id = auth.uid()
AND connected = true
ORDER BY platform, username;
```

---

## Voir Aussi

- [ARCHITECTURE.md](./ARCHITECTURE.md) - Architecture globale
- [PROJECTS-SYSTEM.md](./PROJECTS-SYSTEM.md) - Système de projets détaillé
- [SECURITY.md](./SECURITY.md) - Guide de sécurité
- [supabase/migrations/](../supabase/migrations/) - Scripts de migration

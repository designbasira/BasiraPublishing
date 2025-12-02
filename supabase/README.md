# Supabase - Structure des fichiers SQL

Ce dossier contient tous les fichiers de base de données pour BasiraPublishing.

## Structure

```
supabase/
├── migrations/          # Migrations ordonnées (exécutées séquentiellement)
├── scripts/            # Scripts utilitaires (exécution manuelle)
├── seeds/              # Données de test (optionnel)
├── functions/          # Edge Functions
└── config.toml         # Configuration Supabase
```

## Migrations (`/migrations`)

Les migrations sont numérotées et exécutées dans l'ordre. Chaque fichier doit être idempotent (`IF NOT EXISTS`, `IF EXISTS`).

| # | Fichier | Description |
|---|---------|-------------|
| 000 | `000_create_exec_sql_function.sql` | Fonction d'exécution SQL (prérequis) |
| 001 | `001_setup_encryption.sql` | Configuration du chiffrement des tokens |
| 002 | `002_create_projects.sql` | Système de projets multi-réseaux |
| 003 | `003_add_posts_count.sql` | Compteur de posts par projet |
| 004 | `004_add_external_account_id.sql` | Support multi-comptes par plateforme |
| 005 | `005_fix_get_project_accounts_filter_connected.sql` | Fix filtre comptes connectés |
| 006 | `006_fix_accounts_count_and_buttons_logic.sql` | Fix comptage et logique boutons |
| 007 | `007_independent_accounts_per_project.sql` | Comptes indépendants par projet |
| 008 | `008_create_notifications_table.sql` | Table notifications utilisateur |
| 009 | `009_create_scheduled_posts_table.sql` | Table posts programmés |
| 010 | `010_create_drafts_table.sql` | Table brouillons |
| 011 | `011_setup_cron_jobs.sql` | Configuration Cron Jobs |
| 012 | `012_enable_token_encryption.sql` | Activation chiffrement tokens |
| 013 | `013_token_rotation_system.sql` | Système rotation tokens |
| 014 | `014_analytics_cache_tables.sql` | Cache analytics |
| 015 | `015_media_library_tables.sql` | Bibliothèque média |
| 016 | `016_collaboration_system.sql` | Système collaboration |
| 017 | `017_token_refresh_cron.sql` | Cron refresh tokens |
| 018 | `018_fix_project_accounts_view.sql` | Fix vue project_accounts |
| 019 | `019_create_keyword_queries_table.sql` | Table recherches mots-clés |

### Exécuter les migrations

```bash
# Voir le statut
npm run db:status

# Appliquer les migrations
npm run db:migrate
```

**Note:** La migration `000` doit être exécutée manuellement via le Dashboard Supabase lors de la première installation.

## Scripts (`/scripts`)

Scripts utilitaires à exécuter manuellement selon les besoins :

| Fichier | Description |
|---------|-------------|
| `initial_setup.sql` | Configuration initiale de la BDD |
| `fix_rls_facebook.sql` | Fix RLS pour Facebook |
| `cleanup_before_external_account_id.sql` | Nettoyage avant migration 004 |
| `migrate_cover_image.sql` | Ajout colonne cover_image |
| `check_cover_image_column.sql` | Vérification colonne cover_image |
| `update_projects_view.sql` | MAJ vue projects_with_stats |

## Edge Functions (`/functions`)

| Fonction | Description |
|----------|-------------|
| `oauth-exchange` | Échange code OAuth contre tokens |
| `oauth-profile` | Récupération profil utilisateur |
| `refresh-tokens` | Rafraîchissement tokens expirés |
| `rotate-tokens` | Rotation sécurisée des tokens |
| `schedule-processor` | Traitement posts programmés |

### Déployer une Edge Function

```bash
npx supabase functions deploy <nom-fonction>
```

## Conventions

### Nommage des migrations

```
XXX_description_action.sql
```

- `XXX` : Numéro à 3 chiffres (000-999)
- `description` : Description courte en snake_case
- `action` : create, add, fix, update, etc.

### Structure d'une migration

```sql
-- ========================================
-- Migration XXX: Description
-- ========================================
-- Description détaillée

-- 1. Tables
CREATE TABLE IF NOT EXISTS ...

-- 2. Indexes
CREATE INDEX IF NOT EXISTS ...

-- 3. RLS
ALTER TABLE ... ENABLE ROW LEVEL SECURITY;
CREATE POLICY ...

-- 4. Functions
CREATE OR REPLACE FUNCTION ...

-- Vérification
SELECT 'Migration XXX terminée' AS status;
```

## Tables principales

| Table | Description |
|-------|-------------|
| `projects` | Projets thématiques |
| `social_connections` | Connexions OAuth réseaux sociaux |
| `project_social_accounts` | Liaison projets ↔ comptes |
| `scheduled_posts` | Posts programmés |
| `drafts` | Brouillons |
| `notifications` | Notifications utilisateur |
| `token_rotation_history` | Historique rotations tokens |
| `token_security_alerts` | Alertes sécurité tokens |
| `analytics_cache` | Cache données analytics |
| `media_library` | Bibliothèque médias |
| `keyword_queries` | Historique recherches mots-clés |

## Sécurité

- **RLS activé** sur toutes les tables
- **Tokens chiffrés** avec AES-256-GCM
- **Rotation automatique** des tokens (30 jours)
- **Audit trail** des accès tokens

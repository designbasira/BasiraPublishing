# Instructions pour Claude Code - BasiraPublishing

## Migrations Supabase Automatiques

Lorsque tu crées ou modifies des fonctionnalités nécessitant des changements de base de données:

### 1. Créer le fichier de migration
- Crée un fichier SQL dans `supabase/migrations/` avec le format: `XXX_description.sql`
- Numérotation croissante (ex: 011, 012, etc.)
- Inclure les commentaires, indexes, et politiques RLS

### 2. Appliquer les migrations
Après avoir créé les migrations, exécute:
```bash
npm run db:migrate
```

Ou pour voir le statut des migrations:
```bash
npm run db:status
```

### 3. Prérequis
La première migration `000_create_exec_sql_function.sql` doit être exécutée manuellement une seule fois via le Dashboard Supabase pour activer les migrations automatiques.

## Déploiement
1. Build: `npm run build`
2. Commit et push
3. Déployer: `vercel --prod --yes`

## Structure des migrations
```sql
-- ========================================
-- Migration: Description
-- ========================================

-- Créer les tables
CREATE TABLE IF NOT EXISTS ...

-- Indexes
CREATE INDEX IF NOT EXISTS ...

-- RLS
ALTER TABLE ... ENABLE ROW LEVEL SECURITY;
CREATE POLICY ...

-- Vérification
SELECT 'Table créée avec succès' AS status;
```

# Migration 003: Ajouter posts_count

## Description
Cette migration ajoute la colonne `posts_count` à la table `social_connections` pour stocker le nombre de publications/vidéos des comptes connectés.

## Pourquoi cette migration?
Pour afficher les statistiques réelles de TikTok (et autres plateformes) incluant:
- Nombre d'abonnés (followers_count) - ✅ Existe déjà
- **Nombre de publications/vidéos (posts_count) - 🆕 Nouveau champ**

## Comment appliquer cette migration

### Option 1: Via Supabase Dashboard (RECOMMANDÉ)

1. **Allez dans votre projet Supabase**
   - URL: https://supabase.com/dashboard/project/[votre-project-id]

2. **Ouvrez SQL Editor**
   - Menu gauche → SQL Editor
   - Ou allez directement à: https://supabase.com/dashboard/project/[votre-project-id]/sql/new

3. **Copiez le contenu du fichier**
   - Ouvrez le fichier: `supabase/migrations/003_add_posts_count.sql`
   - Copiez tout le contenu

4. **Exécutez la migration**
   - Collez le code dans SQL Editor
   - Cliquez sur "Run" (en bas à droite)
   - Attendez la confirmation: ✅ "Column posts_count added successfully"

### Option 2: Via CLI Supabase (pour développeurs)

```bash
# Si vous avez installé Supabase CLI
supabase db push

# Ou exécutez directement le fichier
psql $DATABASE_URL < supabase/migrations/003_add_posts_count.sql
```

## Vérification

Après avoir appliqué la migration, vérifiez que tout fonctionne:

### 1. Vérifier que la colonne existe

```sql
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_name = 'social_connections'
AND column_name = 'posts_count';
```

**Résultat attendu:**
```
column_name  | data_type | column_default
-------------|-----------|---------------
posts_count  | text      | '0'::text
```

### 2. Vérifier les données existantes

```sql
SELECT platform, username, followers_count, posts_count
FROM social_connections
WHERE user_id = auth.uid();
```

**Résultat attendu:**
- Toutes les connexions existantes auront `posts_count = '0'` (valeur par défaut)
- Les nouvelles connexions auront le vrai nombre de publications

### 3. Tester une mise à jour

```sql
UPDATE social_connections
SET posts_count = '42'
WHERE platform = 'tiktok' AND user_id = auth.uid();
```

## Après la migration

1. **Reconnectez vos comptes**
   - Allez sur https://basirapublishing.com/comptes
   - Cliquez sur "Déconnecter" pour TikTok
   - Cliquez sur "Connecter" pour TikTok
   - Les statistiques réelles (abonnés + publications) devraient s'afficher!

2. **Utilisez le bouton "Actualiser"**
   - Le bouton "Actualiser" mettra à jour les statistiques sans se déconnecter
   - Rafraîchit les données depuis l'API TikTok

## Rollback (en cas de problème)

Si vous devez annuler cette migration:

```sql
ALTER TABLE social_connections
DROP COLUMN IF EXISTS posts_count;
```

## Support

Si vous rencontrez des problèmes:
1. Vérifiez les logs dans Supabase Dashboard → Logs
2. Vérifiez que vous avez les permissions nécessaires
3. Vérifiez que la table `social_connections` existe

## Notes techniques

- **Type de données**: TEXT (pour compatibilité avec followers_count)
- **Valeur par défaut**: '0' (zéro en texte)
- **Nullable**: Non (NOT NULL implicite avec DEFAULT)
- **Index**: Aucun (pas nécessaire pour ce champ)

## Changements associés dans le code

Cette migration fait partie du test progressif `user.info.stats` pour TikTok:
- ✅ Scope `user.info.stats` ajouté dans oauth.ts
- ✅ Champ `video_count` demandé dans OAuthManager.ts
- ✅ Extraction de `video_count` dans OAuthCallback.tsx
- ✅ Sauvegarde de `posts_count` dans Supabase
- ✅ Affichage de `postsCount` dans ConnectedAccountsPage.tsx
- 🆕 Migration SQL pour ajouter la colonne en base de données

## Historique

- **13 nov. 2025** - Migration créée pour supporter les statistiques TikTok complètes

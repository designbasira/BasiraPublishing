# 🗄️ Configuration Environnement Dev Supabase

> Guide complet pour créer et configurer un environnement de développement/test Supabase séparé de la production

---

## 📋 Vue d'Ensemble

### Pourquoi Deux Environnements Supabase ?

| Aspect | Production | Dev/Test |
|--------|-----------|----------|
| **Stabilité** | ✅ Stable | 🧪 Expérimental |
| **Données** | 🔴 Réelles | 🟢 Fictives |
| **Tests** | ❌ Interdits | ✅ Autorisés |
| **Erreurs** | 🚨 Critiques | ✅ Tolérées |
| **Migrations** | ⚠️ Prudentes | 🔧 Rapides |

### Architecture Multi-Environnements

```
┌─────────────────────────────────────────────────────────────┐
│                     GITHUB BRANCHES                         │
├─────────────────────────────────────────────────────────────┤
│  main                    →  Supabase Production             │
│  Environement-Dev        →  Supabase Dev                    │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                   SUPABASE PROJECTS                         │
├─────────────────────────────────────────────────────────────┤
│  BasiraPublishing-Prod   →  Données réelles                │
│  BasiraPublishing-Dev    →  Données de test                │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                   VERCEL DEPLOYMENTS                        │
├─────────────────────────────────────────────────────────────┤
│  Production (main)       →  .env.production                 │
│  Preview (dev branch)    →  .env.development                │
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 Étape 1 : Créer le Projet Supabase Dev

### A. Accéder au Dashboard Supabase

1. Aller sur : https://supabase.com/dashboard
2. Se connecter avec votre compte
3. Cliquer sur **"New Project"**

### B. Configurer le Nouveau Projet

**Paramètres du projet** :

```
Name: BasiraPublishing-Dev
Database Password: [GÉNÉRER UN MOT DE PASSE FORT]
Region: Europe (West) - (ou même région que prod)
Pricing Plan: Free (pour dev/test)
```

**🔐 Important** : Sauvegarder le mot de passe de la base de données !

### C. Attendre la Création

- Temps d'attente : ~2-3 minutes
- ✅ Statut : "Project ready"

---

## 🔑 Étape 2 : Récupérer les Credentials Dev

### A. Accéder aux Settings

1. Sélectionner le projet **BasiraPublishing-Dev**
2. Cliquer sur **Settings** (icône ⚙️)
3. Cliquer sur **API**

### B. Copier les Credentials

Vous aurez besoin de :

```
Project URL:
└─ https://[PROJECT_ID].supabase.co

Project API Keys:
├─ anon / public key (pour le frontend)
└─ service_role key (pour le backend - GARDER SECRET)
```

**Exemple** :
```
SUPABASE_URL=https://abcdefghijklmnop.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### C. Copier la Database URL

1. Aller sur **Settings** → **Database**
2. Section **Connection string**
3. Mode : **URI**
4. Copier la chaîne de connexion

```
DATABASE_URL=postgresql://postgres.[PROJECT_ID]:[PASSWORD]@aws-0-eu-west-1.pooler.supabase.com:6543/postgres
```

---

## 📁 Étape 3 : Configurer les Variables d'Environnement

### A. Créer `.env.development` (Local)

Créer un fichier `.env.development` à la racine du projet :

```bash
# Supabase Dev Environment
VITE_SUPABASE_URL=https://[DEV_PROJECT_ID].supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (DEV KEY)

# App URL (local)
VITE_APP_URL=http://localhost:3000

# OAuth (utiliser les credentials de test)
VITE_YOUTUBE_CLIENT_ID=[DEV_CLIENT_ID].apps.googleusercontent.com
VITE_FACEBOOK_APP_ID=[DEV_APP_ID]

# API Keys (dev)
VITE_GOOGLE_API_KEY=[DEV_API_KEY]

# Environment
VITE_ENVIRONMENT=development
```

### B. Mettre à Jour `.env.production` (Production)

Vérifier que `.env.production` contient les credentials de production :

```bash
# Supabase Production Environment
VITE_SUPABASE_URL=https://[PROD_PROJECT_ID].supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (PROD KEY)

# App URL (production)
VITE_APP_URL=https://basirapublishing.com

# OAuth (credentials de production)
VITE_YOUTUBE_CLIENT_ID=[PROD_CLIENT_ID].apps.googleusercontent.com
VITE_FACEBOOK_APP_ID=[PROD_APP_ID]

# API Keys (production)
VITE_GOOGLE_API_KEY=[PROD_API_KEY]

# Environment
VITE_ENVIRONMENT=production
```

### C. Mettre à Jour `.gitignore`

Ajouter les fichiers d'environnement :

```gitignore
# Environment files
.env
.env.local
.env.development
.env.production
.env.*.local

# Supabase
supabase/.branches
supabase/.temp
```

---

## 🗂️ Étape 4 : Dupliquer le Schéma de Base de Données

### Option A : Export/Import depuis Production (Recommandé)

#### 1. Exporter le Schéma depuis Production

**Via Supabase Dashboard** :

1. Aller sur le projet **Production**
2. Menu **Database** → **Migrations**
3. Cliquer sur **New Migration**
4. Nom : `export_schema`
5. Copier le SQL généré

**Via Supabase CLI** :

```bash
# Installer Supabase CLI
npm install -g supabase

# Se connecter
supabase login

# Lier le projet production
supabase link --project-ref [PROD_PROJECT_ID]

# Générer les migrations
supabase db diff --use-migra > supabase/migrations/export_prod_schema.sql

# OU exporter directement
supabase db dump --file supabase/migrations/schema_dump.sql
```

#### 2. Importer dans Dev

**Via Dashboard** :

1. Aller sur le projet **Dev**
2. Menu **SQL Editor**
3. Copier le contenu de `schema_dump.sql`
4. Cliquer sur **Run**

**Via CLI** :

```bash
# Lier le projet dev
supabase link --project-ref [DEV_PROJECT_ID]

# Appliquer les migrations
supabase db push
```

### Option B : Migrations Manuelles (Si pas de CLI)

Exécuter les migrations dans l'ordre sur le projet Dev :

#### 1. Migration 001 : Setup Encryption

Fichier : `supabase/migrations/001_setup_encryption.sql`

```bash
# Via Dashboard Dev
1. Copier le contenu du fichier
2. SQL Editor → Coller → Run
```

#### 2. Migration 002 : Create Projects

Fichier : `supabase/migrations/002_create_projects.sql`

```bash
# Même processus
```

#### 3. Toutes les Autres Migrations

Exécuter dans l'ordre chronologique :
- `002_step1_tables.sql`
- `002_step2_indexes.sql`
- `002_step3_trigger.sql`
- `002_step4_rls.sql`
- `002_step5_view.sql`
- `002_step6_functions.sql`
- `003_add_posts_count.sql`
- `create_keyword_queries_table.sql`

---

## 🔒 Étape 5 : Configurer la Sécurité (RLS)

### Vérifier les Politiques RLS

Les politiques RLS doivent être identiques en Dev et Prod :

```sql
-- Vérifier que RLS est activé
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public';

-- Toutes les tables devraient avoir rowsecurity = true
```

### Politiques Importantes

Les politiques suivantes doivent exister sur **toutes les tables** :

```sql
-- social_connections
CREATE POLICY "Users can view their own connections"
  ON social_connections FOR SELECT
  USING (auth.uid() = user_id);

-- projects
CREATE POLICY "Users can view their own projects"
  ON projects FOR SELECT
  USING (auth.uid() = user_id);

-- etc.
```

---

## 👥 Étape 6 : Créer des Utilisateurs de Test

### A. Via Authentication → Users

1. Projet Dev → **Authentication** → **Users**
2. Cliquer sur **Add user** → **Create new user**

**Utilisateurs de test recommandés** :

```
User 1: test@basirapublishing.com / TestPassword123!
User 2: demo@basirapublishing.com / DemoPassword123!
User 3: dev@basirapublishing.com / DevPassword123!
```

### B. Via SQL (Automatisé)

```sql
-- Créer des utilisateurs de test
INSERT INTO auth.users (
  id,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_user_meta_data
) VALUES (
  gen_random_uuid(),
  'test@basirapublishing.com',
  crypt('TestPassword123!', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{"first_name": "Test", "last_name": "User"}'::jsonb
);
```

### C. Créer des Données de Test

**Projets de test** :

```sql
-- Insérer des projets de test
INSERT INTO projects (user_id, name, description, color)
VALUES
  ((SELECT id FROM auth.users WHERE email = 'test@basirapublishing.com'),
   'Projet Test 1', 'Description du projet test', '#D4AF37'),
  ((SELECT id FROM auth.users WHERE email = 'test@basirapublishing.com'),
   'Projet Test 2', 'Autre projet de test', '#EF4444');
```

**Connexions sociales de test** :

```sql
-- Insérer des connexions de test
INSERT INTO social_connections (user_id, platform, username, access_token, connected)
VALUES
  ((SELECT id FROM auth.users WHERE email = 'test@basirapublishing.com'),
   'youtube', 'TestChannel', 'fake_token_123', true),
  ((SELECT id FROM auth.users WHERE email = 'test@basirapublishing.com'),
   'instagram', 'test_insta', 'fake_token_456', true);
```

---

## ⚙️ Étape 7 : Configurer OAuth pour Dev

### Redirect URIs de Dev

Pour chaque plateforme OAuth, ajouter les URIs de développement :

#### YouTube Data API

**Google Cloud Console** → OAuth Client → Redirect URIs :

```
http://localhost:3000/auth/callback/youtube
https://basirapublishing-dev.vercel.app/auth/callback/youtube
```

#### Facebook App

**Facebook Developers** → App Settings → OAuth Redirect URIs :

```
http://localhost:3000/auth/callback/facebook
https://basirapublishing-dev.vercel.app/auth/callback/facebook
```

#### Autres Plateformes

Répéter pour :
- Instagram
- LinkedIn
- Twitter
- TikTok
- etc.

---

## 🌐 Étape 8 : Configurer Vercel pour Dev

### A. Variables d'Environnement Vercel (Dev)

1. Aller sur : https://vercel.com/dashboard
2. Sélectionner le projet **BasiraPublishing**
3. **Settings** → **Environment Variables**

**Pour l'environnement `Preview` (branch Environement-Dev)** :

```
VITE_SUPABASE_URL = https://[DEV_PROJECT_ID].supabase.co
VITE_SUPABASE_ANON_KEY = [DEV_ANON_KEY]
VITE_APP_URL = https://basirapublishing-dev.vercel.app
VITE_ENVIRONMENT = development
```

### B. Configurer Branch Deployments

**Vercel Dashboard** → **Settings** → **Git** :

```
Production Branch: main
Branch Deployment: All branches enabled
```

Cela créera automatiquement des previews pour `Environement-Dev`.

---

## 🧪 Étape 9 : Tester l'Environnement Dev

### A. Tester en Local

```bash
# 1. Se positionner sur la branche Dev
git checkout Environement-Dev

# 2. Installer les dépendances (si besoin)
npm install

# 3. Lancer en mode dev (utilisera .env.development)
npm run dev

# 4. Ouvrir le navigateur
# → http://localhost:3000
```

### B. Vérifier la Connexion Supabase

```typescript
// Test dans la console du navigateur
console.log('Supabase URL:', import.meta.env.VITE_SUPABASE_URL);
console.log('Environment:', import.meta.env.VITE_ENVIRONMENT);

// Tester l'authentification
const { data, error } = await supabase.auth.getSession();
console.log('Session:', data);
```

### C. Tester les Fonctionnalités

**Checklist de test** :

- [ ] ✅ Inscription d'un nouvel utilisateur
- [ ] ✅ Connexion avec email/password
- [ ] ✅ Connexion avec Google OAuth
- [ ] ✅ Création d'un projet
- [ ] ✅ Connexion d'un compte social (mode test)
- [ ] ✅ Upload d'un média
- [ ] ✅ Création d'une publication
- [ ] ✅ Déconnexion

---

## 📊 Étape 10 : Monitorer et Maintenir

### A. Dashboard Supabase Dev

**Surveillance recommandée** :

1. **Database** → **Tables** : Vérifier les données
2. **Authentication** → **Users** : Gérer les utilisateurs de test
3. **Storage** : Vérifier les uploads
4. **Logs** : Surveiller les erreurs

### B. Nettoyage Régulier

**Script de nettoyage des données de test** :

```sql
-- Supprimer les utilisateurs de test (sauf les principaux)
DELETE FROM auth.users
WHERE email LIKE '%test%'
AND email NOT IN ('test@basirapublishing.com', 'demo@basirapublishing.com');

-- Réinitialiser les projets
DELETE FROM projects WHERE created_at < NOW() - INTERVAL '7 days';

-- Nettoyer le storage
-- Via Dashboard: Storage → Buckets → Delete old files
```

### C. Synchroniser avec Production (Schéma)

**Périodiquement** (quand le schéma change en prod) :

```bash
# 1. Exporter depuis Production
supabase link --project-ref [PROD_PROJECT_ID]
supabase db dump --file prod_schema.sql

# 2. Importer dans Dev
supabase link --project-ref [DEV_PROJECT_ID]
supabase db reset
supabase db push
```

---

## 🔄 Workflow de Développement

### Développer une Nouvelle Fonctionnalité

```bash
# 1. Branche Git
git checkout Environement-Dev
git checkout -b feature/nouvelle-fonctionnalite

# 2. Développer localement (utilise Supabase Dev)
npm run dev

# 3. Tester avec données de test

# 4. Si besoin de modifier le schéma DB
# → Créer une migration dans supabase/migrations/
# → Appliquer sur Supabase Dev

# 5. Push et créer PR
git push -u origin feature/nouvelle-fonctionnalite

# 6. Vercel créera automatiquement un preview (avec Supabase Dev)

# 7. Après validation, merger dans Environement-Dev

# 8. Tester sur le preview Vercel de Environement-Dev

# 9. Si tout OK, merger vers main (Production)
```

### Migrer un Changement de Schéma vers Production

```bash
# 1. Migration testée et validée en Dev
# 2. Vérifier le fichier de migration

# 3. Appliquer sur Production
supabase link --project-ref [PROD_PROJECT_ID]
supabase db push

# OU via Dashboard Prod:
# SQL Editor → Exécuter la migration
```

---

## 🚨 Cas d'Usage et Exemples

### Cas 1 : Tester une Nouvelle Intégration OAuth

1. Utiliser les credentials OAuth de **test/développement**
2. Connecter un compte de test
3. Vérifier que le token est bien stocké dans `social_connections`
4. Tester la publication
5. Si OK → Déployer en production

### Cas 2 : Modifier une Politique RLS

1. Créer la migration SQL
2. Appliquer sur **Supabase Dev**
3. Tester avec plusieurs utilisateurs de test
4. Vérifier qu'il n'y a pas de fuite de données
5. Si OK → Appliquer sur Production

### Cas 3 : Tester une Montée en Charge

1. Créer 100+ utilisateurs de test (script)
2. Créer 1000+ projets (script)
3. Simuler des requêtes simultanées
4. Vérifier les performances
5. Optimiser si nécessaire

---

## 📋 Checklist de Configuration Complète

### Supabase

- [ ] ✅ Projet Dev créé
- [ ] ✅ Credentials copiés
- [ ] ✅ Schéma dupliqué
- [ ] ✅ RLS activé et configuré
- [ ] ✅ Utilisateurs de test créés
- [ ] ✅ Données de test créées
- [ ] ✅ Storage configuré

### Variables d'Environnement

- [ ] ✅ `.env.development` créé
- [ ] ✅ `.env.production` mis à jour
- [ ] ✅ Variables Vercel configurées
- [ ] ✅ `.gitignore` mis à jour

### OAuth

- [ ] ✅ Redirect URIs dev ajoutées (YouTube)
- [ ] ✅ Redirect URIs dev ajoutées (Facebook)
- [ ] ✅ Redirect URIs dev ajoutées (autres plateformes)
- [ ] ✅ Credentials de test créés

### Git & Vercel

- [ ] ✅ Branche `Environement-Dev` prête
- [ ] ✅ Branch deployments configurés
- [ ] ✅ Preview URL testée

### Tests

- [ ] ✅ Connexion Supabase Dev fonctionnelle
- [ ] ✅ Authentification testée
- [ ] ✅ CRUD opérations testées
- [ ] ✅ OAuth testée (au moins 1 plateforme)

---

## 📊 Comparaison Production vs Dev

| Fonctionnalité | Production | Dev |
|----------------|-----------|-----|
| **Supabase URL** | `xxxxx.supabase.co` | `yyyyy.supabase.co` |
| **Base de données** | Données réelles | Données de test |
| **Storage** | Médias réels | Médias de test |
| **Users** | Utilisateurs réels | Utilisateurs de test |
| **OAuth** | Credentials prod | Credentials dev |
| **Vercel URL** | basirapublishing.com | *-dev.vercel.app |
| **Git Branch** | `main` | `Environement-Dev` |
| **Tests** | ❌ Interdits | ✅ Autorisés |
| **Migrations** | ⚠️ Prudentes | 🔧 Rapides |

---

## 🔗 Liens Utiles

- **Supabase Dashboard** : https://supabase.com/dashboard
- **Supabase Docs** : https://supabase.com/docs
- **Vercel Dashboard** : https://vercel.com/dashboard
- **Google Cloud Console** : https://console.cloud.google.com/
- **Facebook Developers** : https://developers.facebook.com/

---

## 🆘 Problèmes Courants

### Erreur : "Invalid API Key"

**Cause** : Mauvaises credentials dans `.env.development`

**Solution** :
1. Vérifier le fichier `.env.development`
2. Comparer avec Dashboard Supabase Dev → Settings → API
3. Redémarrer le serveur : `npm run dev`

### Erreur : "Row Level Security Policy Violation"

**Cause** : Politiques RLS pas synchronisées

**Solution** :
1. Vérifier les politiques en Dev : `SELECT * FROM pg_policies;`
2. Réappliquer les migrations RLS
3. Vérifier `auth.uid()` dans les policies

### Données de Production Apparaissent en Dev

**Cause** : Mauvais projet Supabase utilisé

**Solution** :
1. Vérifier `VITE_SUPABASE_URL` dans `.env.development`
2. S'assurer que c'est bien l'URL du projet Dev
3. Redémarrer : `npm run dev`

---

**Dernière mise à jour** : 2025-11-21
**Version** : 1.0
**Projet** : BasiraPublishing
**Environnements** : Production + Dev/Test

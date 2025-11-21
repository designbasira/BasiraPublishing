# ⚡ Supabase Multi-Environnements - Référence Rapide

> Guide rapide pour gérer les environnements Supabase Production et Dev

---

## 🎯 Vue d'Ensemble

```
Production              Dev/Test
    ↓                      ↓
Données réelles    Données de test
Stable 🔴          Expérimental 🟢
main branch        Environement-Dev
```

---

## 🚀 Actions Rapides

### Créer le Projet Dev

```bash
1. https://supabase.com/dashboard
2. New Project
3. Name: BasiraPublishing-Dev
4. Same region as Prod
5. Free plan
```

### Copier les Credentials

```bash
Dashboard → Settings → API

VITE_SUPABASE_URL=https://[DEV_ID].supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

### Configurer `.env.development`

```bash
# Créer le fichier
cat > .env.development << EOF
VITE_SUPABASE_URL=https://[DEV_ID].supabase.co
VITE_SUPABASE_ANON_KEY=[DEV_KEY]
VITE_APP_URL=http://localhost:3000
VITE_ENVIRONMENT=development
EOF
```

### Dupliquer le Schéma

**Option 1: Via Script** (Recommandé)
```bash
# Configurer les Project IDs dans le script
nano docs/scripts/sync-supabase-schema.sh

# Exécuter
bash docs/scripts/sync-supabase-schema.sh
```

**Option 2: Manuellement**
```bash
# Dashboard Dev → SQL Editor
# Copier/Coller chaque migration:
# - 001_setup_encryption.sql
# - 002_create_projects.sql
# - etc.
```

### Tester en Local

```bash
git checkout Environement-Dev
npm run dev
# → Utilise automatiquement .env.development
```

---

## 📋 Checklist Rapide

### Configuration Initiale

- [ ] Projet Supabase Dev créé
- [ ] Credentials copiés
- [ ] `.env.development` créé
- [ ] `.env.production` vérifié
- [ ] `.gitignore` mis à jour
- [ ] Schéma dupliqué
- [ ] RLS vérifié
- [ ] Utilisateurs de test créés

### Vercel

- [ ] Variables d'environnement Dev ajoutées
- [ ] Branch deployments activés
- [ ] Preview URL testée

### OAuth

- [ ] Redirect URIs dev ajoutées (toutes les plateformes)
- [ ] Credentials de test créés

---

## 🔑 Credentials par Environnement

### Production

```
Project ID: [PROD_ID]
URL: https://[PROD_ID].supabase.co
Branch: main
Vercel: basirapublishing.com
```

### Dev/Test

```
Project ID: [DEV_ID]
URL: https://[DEV_ID].supabase.co
Branch: Environement-Dev
Vercel: basirapublishing-dev.vercel.app
```

---

## 🔄 Commandes Courantes

### Lancer en Dev (Local)

```bash
npm run dev
# Utilise .env.development
```

### Lancer en Prod (Local)

```bash
npm run build
npm run preview
# Utilise .env.production
```

### Synchroniser le Schéma

```bash
# Export Prod → Import Dev
bash docs/scripts/sync-supabase-schema.sh
```

### Créer une Migration

```bash
# 1. Créer le fichier
touch supabase/migrations/004_nouvelle_migration.sql

# 2. Écrire le SQL

# 3. Tester en Dev
# Dashboard Dev → SQL Editor → Exécuter

# 4. Si OK, appliquer en Prod
# Dashboard Prod → SQL Editor → Exécuter
```

---

## 🧪 Tests Recommandés

### Après Configuration Dev

```bash
✓ Connexion Supabase fonctionne
✓ Inscription utilisateur
✓ Login utilisateur
✓ Création projet
✓ Connexion compte social (test)
✓ Upload média
✓ Création publication
```

### Avant Merge vers Production

```bash
✓ Toutes les migrations appliquées en Dev
✓ Aucune erreur en console
✓ Tests manuels complets
✓ RLS vérifié
✓ Performances acceptables
```

---

## 🗂️ Structure des Fichiers

```
.
├── .env.development        # Dev (local)
├── .env.production         # Prod (local)
├── .gitignore              # Ignore .env*
├── supabase/
│   └── migrations/         # Migrations SQL
│       ├── 001_xxx.sql
│       ├── 002_xxx.sql
│       └── sync_*.sql      # Exports automatiques
└── docs/
    ├── SUPABASE_DEV_SETUP.md        # Guide complet
    ├── SUPABASE_QUICK_REFERENCE.md  # Ce fichier
    └── scripts/
        └── sync-supabase-schema.sh  # Script de sync
```

---

## 🚨 Problèmes Courants

### "Invalid API Key"

```bash
# Vérifier le fichier d'environnement
cat .env.development

# Comparer avec Dashboard
# Settings → API

# Redémarrer
npm run dev
```

### "RLS Policy Violation"

```bash
# Vérifier les policies
Dashboard → Database → Policies

# Réappliquer les migrations RLS
Dashboard → SQL Editor → Exécuter 002_step4_rls.sql
```

### Données de Prod en Dev

```bash
# Vérifier l'URL Supabase utilisée
console.log(import.meta.env.VITE_SUPABASE_URL);

# Doit afficher l'URL Dev, pas Prod
```

---

## 📊 Tableau Comparatif

| Aspect | Production | Dev |
|--------|-----------|-----|
| **Project Name** | BasiraPublishing-Prod | BasiraPublishing-Dev |
| **URL** | xxxxx.supabase.co | yyyyy.supabase.co |
| **Git Branch** | main | Environement-Dev |
| **Vercel URL** | basirapublishing.com | *-dev.vercel.app |
| **Tests** | ❌ Non | ✅ Oui |
| **Données** | Réelles | Fictives |
| **Migrations** | Prudentes | Rapides |

---

## 🔗 Liens Utiles

**Dashboards**
- Production: https://supabase.com/dashboard/project/[PROD_ID]
- Dev: https://supabase.com/dashboard/project/[DEV_ID]

**Documentation**
- [Guide Complet](SUPABASE_DEV_SETUP.md)
- [Supabase Docs](https://supabase.com/docs)
- [Vercel Dashboard](https://vercel.com/dashboard)

---

## 💡 Bonnes Pratiques

### ✅ À Faire

- Toujours tester en Dev avant Prod
- Créer des backups avant migrations
- Utiliser des utilisateurs de test en Dev
- Synchroniser le schéma régulièrement
- Nettoyer les données de test anciennes

### ❌ À Éviter

- Utiliser les credentials Prod en Dev
- Tester directement en Production
- Mélanger données réelles et test
- Oublier de synchroniser le schéma
- Ignorer les erreurs en Dev

---

## 🆘 Aide

**Guide complet** : [SUPABASE_DEV_SETUP.md](SUPABASE_DEV_SETUP.md)

**Problème non résolu ?**
1. Vérifier les logs: Dashboard → Logs
2. Consulter la documentation Supabase
3. Vérifier les variables d'environnement

---

**Dernière mise à jour** : 2025-11-21
**Version** : 1.0

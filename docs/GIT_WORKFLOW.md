# 🔀 Git Workflow - BasiraPublishing

> Guide de gestion des branches et du workflow Git pour le projet BasiraPublishing

---

## 📊 Structure des Branches

```
main (production)
 ├── Environement-Dev (développement)
 │   ├── feature/nouvelle-fonctionnalite
 │   ├── bugfix/correction-bug
 │   └── hotfix/correctif-urgent
```

---

## 🌳 Description des Branches

### `main` (Branche Principale)

**Statut** : 🔴 Protégée - Production
**URL** : https://basirapublishing.com

**Caractéristiques** :
- Code stable et testé en production
- Déployé automatiquement sur Vercel
- Uniquement des merges depuis `Environement-Dev`
- ⚠️ **Aucun commit direct autorisé**

**Quand utiliser** :
- Merge de `Environement-Dev` après validation complète
- Hotfix critiques (avec branche dédiée)

---

### `Environement-Dev` (Branche de Développement)

**Statut** : 🟢 Développement actif
**URL** : À configurer (preview Vercel)

**Caractéristiques** :
- Code en développement et test
- Tous les développements partent d'ici
- Merge réguliers vers `main` après validation
- Tests et expérimentations autorisés

**Quand utiliser** :
- Développement de nouvelles fonctionnalités
- Tests de nouvelles intégrations
- Corrections de bugs non urgents
- Expérimentations

**Créée le** : 2025-11-21

---

## 🔄 Workflow de Développement

### 1️⃣ Développer une Nouvelle Fonctionnalité

```bash
# 1. Se positionner sur Environement-Dev
git checkout Environement-Dev
git pull origin Environement-Dev

# 2. Créer une branche feature
git checkout -b feature/nom-de-la-fonctionnalite

# 3. Développer et commiter
git add .
git commit -m "feat: description de la fonctionnalité

Détails de l'implémentation...

🤖 Generated with Claude Code
Co-Authored-By: Claude <noreply@anthropic.com>"

# 4. Pousser vers GitHub
git push -u origin feature/nom-de-la-fonctionnalite

# 5. Créer une Pull Request vers Environement-Dev sur GitHub
# 6. Après validation, merger dans Environement-Dev
# 7. Supprimer la branche feature
```

---

### 2️⃣ Corriger un Bug

```bash
# 1. Se positionner sur Environement-Dev
git checkout Environement-Dev
git pull origin Environement-Dev

# 2. Créer une branche bugfix
git checkout -b bugfix/description-du-bug

# 3. Corriger et commiter
git add .
git commit -m "fix: correction du bug X

Description de la correction...

Fixes #123

🤖 Generated with Claude Code
Co-Authored-By: Claude <noreply@anthropic.com>"

# 4. Pousser et créer une PR
git push -u origin bugfix/description-du-bug
```

---

### 3️⃣ Hotfix Urgent en Production

```bash
# 1. Se positionner sur main
git checkout main
git pull origin main

# 2. Créer une branche hotfix
git checkout -b hotfix/correctif-urgent

# 3. Corriger rapidement
git add .
git commit -m "hotfix: correctif urgent pour X

Description du problème critique...

🤖 Generated with Claude Code
Co-Authored-By: Claude <noreply@anthropic.com>"

# 4. Merger dans main ET Environement-Dev
git checkout main
git merge hotfix/correctif-urgent
git push origin main

git checkout Environement-Dev
git merge hotfix/correctif-urgent
git push origin Environement-Dev

# 5. Supprimer la branche hotfix
git branch -d hotfix/correctif-urgent
git push origin --delete hotfix/correctif-urgent
```

---

### 4️⃣ Merger Environement-Dev vers main (Release)

```bash
# 1. S'assurer que Environement-Dev est à jour et stable
git checkout Environement-Dev
git pull origin Environement-Dev

# 2. Tester complètement l'application
npm run build
# Tests manuels et automatisés

# 3. Créer une Pull Request vers main sur GitHub
# Titre: "Release v2.X - Description des changements"

# 4. Après approbation, merger sur GitHub

# 5. Mettre à jour les branches locales
git checkout main
git pull origin main

git checkout Environement-Dev
git pull origin Environement-Dev
```

---

## 📝 Conventions de Commit

### Format Standard

```
<type>(<scope>): <sujet>

<corps optionnel>

<footer optionnel>

🤖 Generated with Claude Code
Co-Authored-By: Claude <noreply@anthropic.com>
```

### Types de Commit

| Type | Description | Exemple |
|------|-------------|---------|
| `feat` | Nouvelle fonctionnalité | `feat(auth): ajouter connexion Google OAuth` |
| `fix` | Correction de bug | `fix(oauth): corriger callback YouTube` |
| `docs` | Documentation | `docs: ajouter guide OAuth YouTube` |
| `style` | Style et formatage | `style: formater code avec Prettier` |
| `refactor` | Refactoring | `refactor(api): simplifier projectsApi` |
| `perf` | Performance | `perf(dashboard): optimiser chargement données` |
| `test` | Tests | `test(auth): ajouter tests unitaires` |
| `chore` | Maintenance | `chore: mettre à jour dépendances` |
| `ci` | Intégration continue | `ci: configurer GitHub Actions` |
| `hotfix` | Correctif urgent | `hotfix(auth): corriger erreur 500` |

### Exemples de Bons Commits

```bash
# Nouvelle fonctionnalité
git commit -m "feat(youtube): ajouter intégration OAuth YouTube

Implémentation complète du flux OAuth pour YouTube :
- Configuration du client OAuth
- Callback handler
- Stockage sécurisé des tokens
- Interface de connexion

🤖 Generated with Claude Code
Co-Authored-By: Claude <noreply@anthropic.com>"

# Correction de bug
git commit -m "fix(dashboard): corriger affichage des statistiques

Les statistiques n'étaient pas à jour après connexion d'un compte.
Ajout d'un refresh automatique après connexion réussie.

Fixes #42

🤖 Generated with Claude Code
Co-Authored-By: Claude <noreply@anthropic.com>"

# Documentation
git commit -m "docs: ajouter guide de vérification OAuth YouTube

Création de documentation complète pour aider à la vérification
OAuth YouTube auprès de Google :
- Guide étape par étape
- Script vidéo
- Template email
- Checklist de vérification

🤖 Generated with Claude Code
Co-Authored-By: Claude <noreply@anthropic.com>"
```

---

## 🔒 Protection des Branches

### Configuration Recommandée pour `main`

**Sur GitHub** : Settings → Branches → Branch protection rules

- ✅ **Require a pull request before merging**
  - Require approvals: 1
- ✅ **Require status checks to pass before merging**
  - Require branches to be up to date before merging
- ✅ **Require conversation resolution before merging**
- ✅ **Do not allow bypassing the above settings**
- ❌ Allow force pushes: **Disabled**
- ❌ Allow deletions: **Disabled**

### Configuration pour `Environement-Dev`

- ✅ **Require a pull request before merging** (optionnel)
- ⚠️ Moins restrictif que `main`
- ✅ Autoriser les commits directs pour développement rapide

---

## 🚀 Déploiement

### Déploiement Automatique

| Branche | Environnement | URL | Déploiement |
|---------|---------------|-----|-------------|
| `main` | Production | https://basirapublishing.com | Automatique (Vercel) |
| `Environement-Dev` | Preview | À configurer | Automatique (Vercel) |

### Configuration Vercel

1. **Production** (`main`)
   - Auto-deploy sur chaque push
   - Variables d'environnement production

2. **Preview** (`Environement-Dev`)
   - Auto-deploy sur chaque push
   - Variables d'environnement de dev
   - URL : `https://basirapublishing-dev.vercel.app` (à configurer)

---

## 📋 Checklist Avant Merge vers main

Avant de créer une PR de `Environement-Dev` → `main` :

- [ ] ✅ Tous les tests passent
- [ ] ✅ Application build sans erreurs (`npm run build`)
- [ ] ✅ Tests manuels effectués sur Environement-Dev
- [ ] ✅ Documentation mise à jour
- [ ] ✅ Changelog mis à jour
- [ ] ✅ Variables d'environnement vérifiées
- [ ] ✅ Pas de secrets exposés dans le code
- [ ] ✅ Code reviewé par au moins 1 personne
- [ ] ✅ Commits nettoyés et messages clairs

---

## 🛠️ Commandes Git Utiles

### Voir l'État Actuel

```bash
# Branche actuelle
git branch

# Branches distantes
git branch -r

# Toutes les branches
git branch -a

# Statut des fichiers
git status

# Historique des commits
git log --oneline --graph --all
```

### Synchroniser avec GitHub

```bash
# Récupérer les changements
git fetch origin

# Mettre à jour la branche actuelle
git pull origin nom-de-la-branche

# Pousser les changements
git push origin nom-de-la-branche

# Forcer le push (⚠️ DANGER)
git push -f origin nom-de-la-branche
```

### Gestion des Branches

```bash
# Créer une branche
git checkout -b nom-de-la-branche

# Changer de branche
git checkout nom-de-la-branche

# Supprimer une branche locale
git branch -d nom-de-la-branche

# Supprimer une branche distante
git push origin --delete nom-de-la-branche

# Lister les branches mergées
git branch --merged

# Lister les branches non mergées
git branch --no-merged
```

### Annuler des Changements

```bash
# Annuler les modifications non commitées
git restore nom-du-fichier

# Annuler le dernier commit (garde les changements)
git reset --soft HEAD~1

# Annuler le dernier commit (supprime les changements)
git reset --hard HEAD~1

# Annuler un commit spécifique
git revert <commit-hash>
```

---

## 🔍 Résolution de Problèmes

### Conflit lors du Merge

```bash
# 1. Git marque les fichiers en conflit
git status

# 2. Éditer les fichiers manuellement
# Rechercher les marqueurs: <<<<<<< HEAD

# 3. Après résolution
git add .
git commit -m "fix: résoudre conflits de merge"
```

### Branche Désynchronisée

```bash
# Récupérer les derniers changements
git fetch origin

# Rebaser sur origin/main
git rebase origin/main

# En cas de problème
git rebase --abort
```

### Commit sur la Mauvaise Branche

```bash
# 1. Annuler le commit (garde les changements)
git reset --soft HEAD~1

# 2. Changer de branche
git checkout bonne-branche

# 3. Recommiter
git add .
git commit -m "commit sur la bonne branche"
```

---

## 📊 Statistiques Git

### Voir les Contributeurs

```bash
git shortlog -sn
```

### Voir l'Activité

```bash
git log --all --graph --decorate --oneline
```

### Voir les Changements d'une Branche

```bash
git diff main..Environement-Dev
```

---

## 📚 Ressources

- **Documentation Git** : https://git-scm.com/doc
- **GitHub Guides** : https://guides.github.com/
- **Git Cheat Sheet** : https://education.github.com/git-cheat-sheet-education.pdf
- **Conventional Commits** : https://www.conventionalcommits.org/

---

## 🎯 Bonnes Pratiques

### ✅ À Faire

- ✅ Commiter souvent avec des messages clairs
- ✅ Créer des branches pour chaque fonctionnalité
- ✅ Synchroniser régulièrement avec `origin`
- ✅ Tester avant de merger vers `main`
- ✅ Documenter les changements importants
- ✅ Utiliser les Pull Requests pour les reviews
- ✅ Supprimer les branches après merge

### ❌ À Éviter

- ❌ Commiter directement sur `main`
- ❌ Force push sur `main` ou `Environement-Dev`
- ❌ Commits avec message "WIP" ou "test"
- ❌ Commiter des secrets ou tokens
- ❌ Laisser des branches abandonnées
- ❌ Merger sans tests
- ❌ Commits trop larges (>500 lignes)

---

## 📞 Aide

Si vous avez des questions sur le workflow Git :

1. Consulter cette documentation
2. Voir l'historique : `git log --graph --all`
3. Demander de l'aide à l'équipe
4. Consulter la documentation Git officielle

---

**Dernière mise à jour** : 2025-11-21
**Version** : 1.0
**Projet** : BasiraPublishing
**Branches principales** : `main`, `Environement-Dev`

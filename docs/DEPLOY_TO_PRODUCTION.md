# Guide : Déployer de l'Environnement de Dev vers Production

> Comment fusionner vos changements testés de `Environement-Dev` vers `main` (Production)

---

## Vue d'ensemble du Workflow

```
┌─────────────────────┐
│  Environement-Dev   │
│  (Développement)    │
│  ✅ Code testé      │
└──────────┬──────────┘
           │
           │ Pull Request
           ▼
┌─────────────────────┐
│  Review + Tests     │
│  ✅ Vérification    │
└──────────┬──────────┘
           │
           │ Merge
           ▼
┌─────────────────────┐
│  main (Production)  │
│  🚀 Déploiement auto│
└─────────────────────┘
```

---

## Méthode 1 : Via Pull Request (Recommandé) ⭐

### Étape 1 : S'assurer que tout est testé sur Environement-Dev

Avant de déployer en production, vérifiez :

✅ L'application fonctionne sur l'URL preview Vercel
✅ L'authentification Google fonctionne
✅ Aucune erreur dans la console
✅ Tous les tests passent (si vous en avez)

### Étape 2 : Créer une Pull Request

**Option A : Via GitHub CLI (gh)**

```bash
# Depuis votre terminal
gh pr create --base main --head Environement-Dev --title "fix: Ajouter sélecteur de compte Google OAuth" --body "## Changements

- Ajout du paramètre \`prompt: 'select_account'\` pour forcer Google à afficher l'écran de sélection de compte
- Configuration des variables d'environnement Vercel pour Preview
- Fix de l'écran noir sur les déploiements Preview

## Tests effectués

- ✅ Authentification Google testée sur Preview
- ✅ Sélection de compte fonctionne correctement
- ✅ Aucune erreur console

## Type de changement

- [x] Bug fix
- [ ] New feature
- [ ] Breaking change

🤖 Generated with [Claude Code](https://claude.com/claude-code)

Co-Authored-By: Claude <noreply@anthropic.com>"
```

**Option B : Via GitHub Interface Web**

1. Allez sur **GitHub** → Votre repo **BasiraPublishing**
2. Cliquez sur l'onglet **"Pull requests"**
3. Cliquez sur **"New pull request"**
4. Sélectionnez :
   - **Base** : `main` (vers où vous fusionnez)
   - **Compare** : `Environement-Dev` (d'où vient le code)
5. Cliquez sur **"Create pull request"**
6. Remplissez :
   - **Title** : `fix: Ajouter sélecteur de compte Google OAuth`
   - **Description** :
     ```markdown
     ## Changements

     - Ajout du paramètre `prompt: 'select_account'` pour Google OAuth
     - Configuration des variables d'environnement Vercel
     - Fix de l'écran noir sur Preview

     ## Tests effectués

     - ✅ Authentification Google testée sur Preview
     - ✅ Sélection de compte fonctionne
     - ✅ Aucune erreur console

     ## Type de changement

     - [x] Bug fix
     - [ ] New feature
     ```
7. Cliquez sur **"Create pull request"**

### Étape 3 : Review de la Pull Request

1. Vercel va automatiquement créer un **déploiement Preview** pour la PR
2. Le bot Vercel va commenter avec l'URL preview
3. Vous pouvez re-tester une dernière fois sur cette URL

### Étape 4 : Merger la Pull Request

**Option A : Via GitHub CLI**

```bash
# Merger la PR (remplacez 123 par le numéro de votre PR)
gh pr merge 123 --merge --delete-branch

# Ou pour un merge sans supprimer la branche
gh pr merge 123 --merge
```

**Option B : Via GitHub Interface**

1. Sur la page de la PR, scrollez vers le bas
2. Cliquez sur **"Merge pull request"**
3. Cliquez sur **"Confirm merge"**
4. (Optionnel) Cochez **"Delete branch"** si vous voulez supprimer `Environement-Dev` (⚠️ **NON recommandé** - gardez la branche de dev)

### Étape 5 : Vérifier le déploiement en Production

1. Vercel va **automatiquement détecter** le merge vers `main`
2. Un **déploiement Production** va se lancer
3. Allez sur **Vercel Dashboard** → **Deployments**
4. Vous verrez un nouveau déploiement avec l'environnement **"Production"**
5. Attendez qu'il soit **"Ready"** (1-2 minutes)
6. Votre site **https://basirapublishing.com** sera automatiquement mis à jour ! 🎉

---

## Méthode 2 : Merge Direct (Plus rapide, moins sûr)

⚠️ **Attention** : Cette méthode saute l'étape de review. Utilisez-la seulement si vous êtes sûr à 100%.

### Étape 1 : Se placer sur la branche main

```bash
git checkout main
```

### Étape 2 : Récupérer les dernières modifications

```bash
git pull origin main
```

### Étape 3 : Merger Environement-Dev dans main

```bash
git merge Environement-Dev
```

### Étape 4 : Résoudre les conflits (si nécessaire)

Si Git affiche des conflits :

```bash
# Voir les fichiers en conflit
git status

# Éditer les fichiers en conflit manuellement
# Puis ajouter les fichiers résolus
git add .

# Finaliser le merge
git commit -m "merge: Environement-Dev into main"
```

### Étape 5 : Pousser vers GitHub

```bash
git push origin main
```

### Étape 6 : Vercel déploie automatiquement

Vercel détecte le push sur `main` et déploie en production automatiquement ! 🚀

---

## Méthode 3 : Cherry-pick (Sélectif)

Si vous voulez déployer **seulement certains commits** de `Environement-Dev` :

### Étape 1 : Identifier les commits à déployer

```bash
# Voir l'historique de Environement-Dev
git log Environement-Dev --oneline

# Exemple de sortie :
# 3fddc89 chore: Force redeploy with all environment variables configured
# b6ddedf chore: Force redeploy with environment variables
# 292c5ed chore: Trigger redeploy after adding Preview environment variables
# ced66e1 fix(auth): forcer le sélecteur de compte Google OAuth
```

### Étape 2 : Se placer sur main

```bash
git checkout main
git pull origin main
```

### Étape 3 : Cherry-pick les commits voulus

```bash
# Cherry-pick UN commit spécifique
git cherry-pick ced66e1

# OU cherry-pick PLUSIEURS commits
git cherry-pick ced66e1 292c5ed 3fddc89
```

### Étape 4 : Pousser vers GitHub

```bash
git push origin main
```

---

## Après le Déploiement en Production

### ✅ Checklist Post-Déploiement

1. **Vérifier le site en production**
   - Ouvrir **https://basirapublishing.com**
   - Tester l'authentification Google
   - Vérifier qu'il n'y a pas d'erreurs console

2. **Vérifier Vercel Dashboard**
   - Aller sur **Deployments**
   - Confirmer que le déploiement Production est **"Ready"**
   - Pas d'erreurs dans les logs

3. **Tester les fonctionnalités critiques**
   - ✅ Connexion Google
   - ✅ Connexion autres réseaux sociaux
   - ✅ Navigation générale
   - ✅ Responsive mobile

4. **Surveiller les erreurs**
   - Vérifier les logs Vercel pendant 10-15 minutes
   - Vérifier Supabase Dashboard pour les erreurs d'API

---

## Workflow Complet Recommandé

```bash
# 1. Développer sur Environement-Dev
git checkout Environement-Dev
# ... faire des modifications ...
git add .
git commit -m "fix: Description du fix"
git push origin Environement-Dev

# 2. Tester sur Preview URL
# → Vérifier que tout fonctionne

# 3. Créer une Pull Request
gh pr create --base main --head Environement-Dev \
  --title "fix: Description du fix" \
  --body "Description détaillée des changements"

# 4. Review et Merge
gh pr merge <PR_NUMBER> --merge

# 5. Vérifier le déploiement Production
# → Aller sur Vercel Dashboard
# → Tester https://basirapublishing.com

# 6. Revenir sur Environement-Dev pour continuer
git checkout Environement-Dev
git pull origin Environement-Dev
```

---

## Rollback en cas de Problème 🚨

Si le déploiement en production cause des problèmes :

### Option 1 : Via Vercel Dashboard (Le plus rapide)

1. Allez sur **Vercel Dashboard** → **Deployments**
2. Trouvez le **dernier déploiement qui fonctionnait**
3. Cliquez sur les **3 points (...)** → **Promote to Production**
4. Confirmez → Le site revient à l'ancienne version immédiatement ! ✅

### Option 2 : Via Git Revert

```bash
# Annuler le dernier commit sur main
git checkout main
git revert HEAD
git push origin main

# Vercel déploie automatiquement la version "revert"
```

### Option 3 : Via Git Reset (Destructif ⚠️)

```bash
# ATTENTION : Supprime l'historique
git checkout main
git reset --hard HEAD~1
git push origin main --force

# Utiliser SEULEMENT en dernier recours
```

---

## Bonnes Pratiques

✅ **Toujours tester sur Preview avant de merger vers main**
✅ **Utiliser des Pull Requests pour garder une trace**
✅ **Écrire des descriptions claires de vos changements**
✅ **Tester en production immédiatement après le déploiement**
✅ **Garder la branche Environement-Dev active (ne pas supprimer)**
✅ **Faire des commits atomiques (un changement = un commit)**

❌ **Ne pas pousser directement sur main sans tester**
❌ **Ne pas merger plusieurs features non testées en une fois**
❌ **Ne pas oublier de vérifier les variables d'environnement Production**

---

## Résumé Rapide

**Le plus simple pour votre cas actuel** :

```bash
# 1. Créer la Pull Request
gh pr create --base main --head Environement-Dev \
  --title "fix: Ajouter sélecteur de compte Google OAuth"

# 2. Merger la PR (remplacez <PR_NUMBER> par le numéro affiché)
gh pr merge <PR_NUMBER> --merge

# 3. C'est tout ! Vercel déploie automatiquement en production 🚀
```

**Temps total** : 2-3 minutes + 1-2 minutes de build Vercel = **5 minutes max** ⏱️

---

## Questions Fréquentes

### Q : Est-ce que le merge vers main déploie automatiquement ?
**R** : OUI ! Vercel détecte automatiquement tout push/merge sur `main` et déploie en production.

### Q : Puis-je tester avant de déployer en production ?
**R** : OUI ! La Pull Request crée automatiquement une URL preview que vous pouvez tester avant de merger.

### Q : Que se passe-t-il si je merge par erreur ?
**R** : Vous pouvez faire un rollback via Vercel Dashboard en quelques clics (voir section Rollback ci-dessus).

### Q : Dois-je configurer les variables d'environnement Production ?
**R** : Elles sont déjà configurées ! Vous les avez mises en "All Environments", donc elles fonctionnent pour Production ET Preview.

### Q : Puis-je continuer à développer sur Environement-Dev après le merge ?
**R** : OUI ! Continuez à utiliser `Environement-Dev` pour tous vos développements futurs.

---

## Prochaines Étapes

Une fois votre fix Google OAuth déployé en production :

1. ✅ Tester sur **https://basirapublishing.com**
2. ✅ Vérifier que la sélection de compte Google fonctionne
3. ✅ Continuer à développer de nouvelles features sur `Environement-Dev`
4. ✅ Répéter ce workflow pour chaque nouvelle feature/fix

🎉 **Félicitations ! Vous maîtrisez maintenant le workflow de déploiement !**

# Guide de Tests

> Version 1.0 | Dernière mise à jour : 2025-11-19

## Vue d'Ensemble

Ce guide décrit les procédures de test pour BasiraPublishing. Actuellement, les tests sont principalement manuels. L'ajout de tests automatisés est prévu dans les prochaines versions.

---

## Tests Manuels

### 1. Test de la Landing Page

| Test | Étapes | Résultat attendu |
|------|--------|------------------|
| Affichage | Accéder à `/` | Page d'accueil affichée correctement |
| Responsive | Redimensionner la fenêtre | Layout adaptatif |
| Navigation | Cliquer sur les liens du header | Navigation fluide |
| Modal Auth | Cliquer "Commencer" | Modal de connexion s'ouvre |
| Footer links | Cliquer sur les liens du footer | Navigation vers les pages légales |

---

### 2. Test d'Authentification

| Test | Étapes | Résultat attendu |
|------|--------|------------------|
| Inscription | Email + mot de passe + confirmer | Compte créé, email de confirmation |
| Connexion | Email + mot de passe | Redirection vers `/dashboard` |
| Session persistante | Rafraîchir la page | Utilisateur reste connecté |
| Déconnexion | Paramètres → Déconnexion | Retour à `/` |
| Protection routes | Accéder à `/dashboard` sans auth | Redirection vers `/` |

---

### 3. Test OAuth (par plateforme)

#### Facebook

| Test | Étapes | Résultat attendu |
|------|--------|------------------|
| Connexion | Comptes → Connecter Facebook | Redirection OAuth Facebook |
| Autorisation | Accepter les permissions | Callback avec code |
| Stockage | - | Connexion sauvegardée en BDD |
| Affichage | - | Compte affiché dans la liste |

#### Instagram

| Test | Étapes | Résultat attendu |
|------|--------|------------------|
| Connexion | Via Facebook OAuth | Même flux que Facebook |
| Permissions | public_profile | Permissions accordées |

#### TikTok (Sandbox)

| Test | Étapes | Résultat attendu |
|------|--------|------------------|
| Connexion | Comptes → Connecter TikTok | Redirection vers TikTok |
| Sandbox | Utiliser compte de test | Connexion réussie |
| Scopes | user.info.basic, video.upload | Permissions accordées |

#### YouTube

| Test | Étapes | Résultat attendu |
|------|--------|------------------|
| Connexion | Comptes → Connecter YouTube | Redirection Google OAuth |
| Compte Google | Sélectionner/connecter | Autorisation YouTube |
| Channel | - | Informations de chaîne récupérées |

#### Twitter

| Test | Étapes | Résultat attendu |
|------|--------|------------------|
| Connexion | Comptes → Connecter Twitter | Redirection Twitter OAuth |
| PKCE | - | code_verifier généré |
| Plan Free | - | Lecture seule (pas de publication) |

---

### 4. Test du Système de Projets

| Test | Étapes | Résultat attendu |
|------|--------|------------------|
| Créer projet | Nom + couleur | Projet créé |
| Validation nom | Moins de 2 caractères | Erreur affichée |
| Nom unique | Nom existant | Erreur "nom déjà utilisé" |
| Associer compte | Ajouter un compte au projet | Association réussie |
| Retirer compte | Supprimer un compte du projet | Association supprimée |
| Supprimer projet | Confirmer suppression | Projet supprimé, associations aussi |

---

### 5. Test de la Création de Post

| Test | Étapes | Résultat attendu |
|------|--------|------------------|
| Rédaction | Écrire du texte | Texte affiché |
| Compteur | Saisir du texte | Compteur mis à jour |
| Limite | Dépasser la limite plateforme | Avertissement affiché |
| Sélection plateforme | Cocher/décocher | Plateformes sélectionnées |
| Ajout média | Sélectionner image/vidéo | Média ajouté à la publication |
| Prévisualisation | Cliquer prévisualiser | Aperçu par plateforme |

---

### 6. Test de l'Internationalisation

| Test | Étapes | Résultat attendu |
|------|--------|------------------|
| Changer langue | Sélecteur → autre langue | Interface traduite |
| Persistance | Rafraîchir la page | Langue conservée |
| 9 langues | Tester chaque langue | Traductions complètes |
| Fallback | Clé manquante | Fallback vers français |

---

### 7. Test des Analytics

| Test | Étapes | Résultat attendu |
|------|--------|------------------|
| Affichage | Accéder à `/analytics` | Page analytics affichée |
| Graphiques | - | Charts Recharts rendus |
| Sélection période | Changer la période | Données mises à jour |
| Compte connecté | - | Données du compte affichées |
| Sans compte | - | Message "connectez un compte" |

---

### 8. Test des Pages Légales

| Page | Route | Test |
|------|-------|------|
| Privacy Policy | `/privacy-policy` | Contenu affiché, traduit |
| Terms | `/terms-of-service` | Contenu affiché, traduit |
| Cookies | `/cookies` | Contenu affiché, traduit |
| Data Deletion | `/data-deletion-instructions` | Instructions claires |
| Support | `/support` | Formulaire/info contact |
| About | `/about` | Information entreprise |

---

### 9. Test du Cookie Consent Banner

| Test | Étapes | Résultat attendu |
|------|--------|------------------|
| Affichage | Première visite | Banner affiché |
| Accepter | Cliquer "Accepter" | Banner fermé, préférence sauvée |
| Refuser | Cliquer "Refuser" | Banner fermé, cookies non essentiels bloqués |
| Persistance | Revisiter le site | Banner ne réapparaît pas |

---

## Tests de Sécurité

### Row Level Security (RLS)

| Test | Requête | Résultat attendu |
|------|---------|------------------|
| Accès propres données | `SELECT * FROM projects` | Uniquement ses projets |
| Accès autres données | Requête avec autre user_id | Aucune donnée retournée |
| Création | `INSERT INTO projects` | Uniquement pour auth.uid() |

### Validation CSRF (OAuth)

| Test | Étapes | Résultat attendu |
|------|--------|------------------|
| State valide | Callback avec bon state | Connexion réussie |
| State invalide | Callback avec mauvais state | Erreur "state invalide" |
| State absent | Callback sans state | Erreur |

---

## Tests de Performance

### Temps de Chargement

| Page | Objectif | Comment tester |
|------|----------|----------------|
| Landing | < 3s | DevTools → Network |
| Dashboard | < 2s | Lighthouse |
| Analytics | < 2s | Avec données réelles |

### Bundle Size

```bash
npm run build
# Vérifier la taille dans build/assets/
```

Objectif : JS bundle < 500KB gzipped

---

## Procédure de Test Avant Déploiement

### Checklist Pré-déploiement

- [ ] Toutes les pages s'affichent correctement
- [ ] L'authentification fonctionne
- [ ] Les connexions OAuth fonctionnent
- [ ] Les projets peuvent être créés/modifiés/supprimés
- [ ] Les 9 langues sont fonctionnelles
- [ ] Le responsive est correct
- [ ] Pas d'erreurs console
- [ ] Build réussi sans warnings critiques

### Commandes de Vérification

```bash
# Build de production
npm run build

# Vérifier le build localement
npx serve build

# Tester les routes
# - Accéder à chaque route manuellement
# - Vérifier les redirections
```

---

## Tests Automatisés (Planifié)

### À Implémenter

1. **Tests Unitaires (Vitest)**
   - Services (OAuthManager, MediaService)
   - Utilitaires (validators, logger)
   - Hooks personnalisés

2. **Tests de Composants (React Testing Library)**
   - Composants UI isolés
   - Interactions utilisateur
   - États de chargement

3. **Tests E2E (Playwright)**
   - Parcours utilisateur complet
   - Flux OAuth (mocked)
   - CRUD projets

4. **Tests d'Intégration**
   - API Supabase
   - Storage

### Configuration Prévue

```json
// package.json
{
  "devDependencies": {
    "vitest": "^1.0.0",
    "@testing-library/react": "^14.0.0",
    "@playwright/test": "^1.40.0"
  },
  "scripts": {
    "test": "vitest",
    "test:e2e": "playwright test",
    "test:coverage": "vitest --coverage"
  }
}
```

---

## Outils de Débogage

### Console Supabase

- Vérifier les données en base
- Tester les politiques RLS
- Consulter les logs

### React DevTools

- Inspecter les composants
- Vérifier les props/state
- Profiler les performances

### Network Tab

- Vérifier les requêtes API
- Déboguer les erreurs OAuth
- Analyser les temps de réponse

---

## Rapporter un Bug

1. **Description claire** du problème
2. **Étapes de reproduction**
3. **Résultat attendu vs obtenu**
4. **Screenshots/logs** si pertinent
5. **Environnement** (navigateur, OS)

---

## Voir Aussi

- [SECURITY.md](./SECURITY.md) - Tests de sécurité
- [DEPLOYMENT-GUIDE.md](./DEPLOYMENT-GUIDE.md) - Déploiement
- [CODE-STANDARDS.md](./CODE-STANDARDS.md) - Standards de code

# Changelog - BasiraPublishing

## [Version 2.3] - 2025-11-11

### 🎨 Internationalisation de la Navigation et DashboardPage

#### Ajouté
- **Barre latérale entièrement traduite** (sidebar/navigation)
  - Menu de navigation (Dashboard, Créer, Média, Comptes, Analytics, Mots-Clés, Paramètres)
  - Section utilisateur (Pro Edition, nom utilisateur, email, bouton déconnexion)
  - Bouton d'action rapide "Nouvelle Publication"
- **DashboardPage complètement traduite**
  - Titre et sous-titre avec compteurs (comptes connectés, médias)
  - Sélecteurs de période (7 jours, 30 jours, 3 mois)
  - 4 cartes statistiques (Engagement Total, Portée Totale, Followers Totaux, Taux d'Engagement)
  - Graphique d'engagement sur 7 jours avec jours traduits
  - Graphique de répartition par plateforme
  - Section médias récents avec types (Vidéo/Image)
  - Messages d'état (aucune plateforme, aucun média)

#### Traductions Ajoutées (~160 clés par langue)
- **Layout (dashboard.layout)**: 4 clés
  - pro_edition, user, no_email, logout
- **DashboardPage (dashboard.pages.dashboard)**: 37 clés
  - Titres, statistiques, graphiques, médias, jours de la semaine
- **Total**: 1,440 traductions (160 × 9 langues)

#### Fichiers Modifiés
- `src/components/DashboardLayout.tsx`: Navigation complètement traduite avec useTranslation
- `src/components/DashboardPage.tsx`: Toute la page traduite (titres, stats, graphiques, médias)
- `src/locales/fr.json`: Ajout de dashboard.layout et dashboard.pages.dashboard
- `src/locales/en.json`: Traductions anglaises complètes
- `src/locales/es.json`: Traductions espagnoles complètes
- `src/locales/it.json`: Traductions italiennes complètes
- `src/locales/pt-BR.json`: Traductions portugaises (Brésil) complètes
- `src/locales/zh.json`: Traductions chinoises complètes
- `src/locales/ja.json`: Traductions japonaises complètes
- `src/locales/ko.json`: Traductions coréennes complètes
- `src/locales/id.json`: Traductions indonésiennes complètes

#### Fonctionnement
- **Changement en temps réel**: Navigation et DashboardPage changent instantanément
- **Synchronisation parfaite**: Modification de langue dans Settings se propage immédiatement
- **Navigation dynamique**: Labels du menu générés dynamiquement avec t()
- **Graphiques traduits**: Jours de la semaine et tous les labels traduits

#### Impact Utilisateur
- Expérience cohérente: Landing Page → Auth → Dashboard (navigation + page principale) → Settings
- La barre latérale change de langue en même temps que les paramètres
- Les statistiques et graphiques s'affichent dans la langue de l'utilisateur
- Navigation intuitive dans toutes les langues

#### Pages Traduites à ce Jour
- ✅ SettingsPage (Version 2.2)
- ✅ DashboardLayout (Navigation/Sidebar) (Version 2.3)
- ✅ DashboardPage (Page principale) (Version 2.3)

#### Pages Restantes à Traduire
- ⏳ CreatePostPage (Créer une publication)
- ⏳ MediaLibraryPage (Bibliothèque média)
- ⏳ ConnectedAccountsPage (Comptes connectés)
- ⏳ AnalyticsPage (Analytiques)
- ⏳ KeywordResearchPage (Recherche de mots-clés)

## [Version 2.2] - 2025-11-11

### 🌐 Internationalisation Complète du Dashboard

#### Ajouté
- **Page Paramètres entièrement traduite** dans les 9 langues
  - 🇫🇷 Français
  - 🇬🇧 Anglais
  - 🇪🇸 Espagnol
  - 🇮🇹 Italien
  - 🇧🇷 Portugais (Brésil)
  - 🇨🇳 Chinois
  - 🇯🇵 Japonais
  - 🇰🇷 Coréen
  - 🇮🇩 Indonésien

#### Traductions Ajoutées (112 clés par langue)
- **Onglet Profil**
  - Informations du profil (Prénom, Nom, Email, Entreprise)
  - Upload de photo de profil
  - Instructions et messages de validation
- **Onglet Préférences**
  - Mode sombre
  - Sélecteur de langue avec les 9 langues
  - Sauvegarde des préférences
- **Onglet Notifications**
  - Notifications par email (5 options)
  - Notifications push (3 options)
  - Labels et descriptions
- **Onglet Sécurité**
  - Changement de mot de passe
  - Authentification à deux facteurs (2FA)
  - Clés API
- **Onglet Abonnement**
  - Plan Premium
  - Historique de facturation
  - Gestion de l'abonnement
- **Messages système**
  - Succès (profil mis à jour, préférences sauvegardées, etc.)
  - Erreurs (image trop grande, mots de passe non correspondants, etc.)

#### Fichiers Modifiés
- `src/components/SettingsPage.tsx`: Remplacement de TOUS les textes hardcodés par `t()`
- `src/locales/fr.json`: Section `dashboard.settings` complète (112 clés)
- `src/locales/en.json`: Traductions anglaises
- `src/locales/es.json`: Traductions espagnoles
- `src/locales/it.json`: Traductions italiennes
- `src/locales/pt-BR.json`: Traductions portugaises (Brésil)
- `src/locales/zh.json`: Traductions chinoises
- `src/locales/ja.json`: Traductions japonaises
- `src/locales/ko.json`: Traductions coréennes
- `src/locales/id.json`: Traductions indonésiennes

#### Corrigé
- **Champ "Entreprise" ne sauvegardait pas**
  - Ajout de `company` dans les métadonnées utilisateur Supabase
  - Sauvegarde automatique dans localStorage comme backup
  - Support optionnel de la table `user_profiles` si elle existe
- **Langues incorrectes dans les paramètres**
  - Avant: ar (Arabe), de (Allemand), ru (Russe), pt (Portugal)
  - Après: ja (Japonais), ko (Coréen), id (Indonésien), pt-BR (Brésil)
  - Synchronisation parfaite avec les langues de la landing page
- **Dashboard restait en français malgré changement de langue**
  - Application immédiate de `i18n.changeLanguage()`
  - Toute l'interface se met à jour instantanément
  - Persistance de la langue dans localStorage

#### Fonctionnement
- Changement de langue en temps réel (pas besoin de rafraîchir)
- Synchronisation automatique entre tous les composants
- Aucun texte hardcodé, tout est traduit dynamiquement
- Fallback gracieux si une traduction manque

#### Organisation
- `supabase/setup.sql`: Script SQL déplacé du root vers dossier supabase
- Structure des fichiers maintenue propre et organisée

#### Impact Utilisateur
- Les utilisateurs peuvent utiliser le dashboard dans leur langue maternelle
- Expérience cohérente de bout en bout (landing → auth → dashboard)
- Toutes les langues de la landing page sont disponibles dans le dashboard
- Les préférences sont sauvegardées même sans configuration Supabase

## [Version 2.1] - 2025-11-11

### 🌍 Internationalisation de l'Authentification

#### Ajouté
- **Support multilingue complet pour AuthModal** (9 langues)
  - 🇫🇷 Français
  - 🇬🇧 Anglais
  - 🇪🇸 Espagnol
  - 🇮🇹 Italien
  - 🇧🇷 Portugais (Brésil)
  - 🇨🇳 Chinois
  - 🇯🇵 Japonais
  - 🇰🇷 Coréen
  - 🇮🇩 Indonésien

#### Traductions Ajoutées
- **Modal de connexion/inscription**
  - Titres et sous-titres (Login/Signup)
  - Bouton "Continuer avec Google"
  - Labels des champs (Prénom, Nom, Email, Mot de passe)
  - Placeholders des champs adaptés à chaque langue
  - Lien "Mot de passe oublié"
  - Texte d'acceptation CGU et politique de confidentialité
  - Boutons d'action (Se connecter / Créer mon compte)
  - Liens de navigation entre Login et Signup

#### Fichiers Modifiés
- `src/components/landing/AuthModal.tsx`: Intégration react-i18next
- `src/locales/fr.json`: Section "auth" complète
- `src/locales/en.json`: Traductions anglaises
- `src/locales/es.json`: Traductions espagnoles
- `src/locales/it.json`: Traductions italiennes
- `src/locales/pt-BR.json`: Traductions portugaises (Brésil)
- `src/locales/zh.json`: Traductions chinoises
- `src/locales/ja.json`: Traductions japonaises
- `src/locales/ko.json`: Traductions coréennes
- `src/locales/id.json`: Traductions indonésiennes

#### Fonctionnement
- Le modal de connexion/inscription change automatiquement de langue
- Synchronisation avec le sélecteur de langue du site
- Aucun texte hardcodé, tout est traduit dynamiquement
- Structure i18n cohérente avec le reste du site

#### Impact Utilisateur
- Les utilisateurs peuvent créer un compte dans leur langue maternelle
- Expérience utilisateur cohérente sur tout le site
- Meilleure accessibilité pour les marchés internationaux

## [Version 2.0] - 2025-11-10

### 🎨 Landing Page et Authentification

#### Ajouté
- **Landing Page complète** avec toutes les sections marketing
  - Header avec navigation
  - Hero section "1 publication = 12 plateformes"
  - Section Features
  - Visualisation multi-plateformes
  - Mockup du dashboard
  - Section Pricing (Gratuit, Premium, Entreprise)
  - Section Témoignages
  - Section FAQ
  - Section CTA finale
  - Footer avec liens légaux
- **Système d'authentification Supabase**
  - Modal AuthModal avec inscription/connexion
  - Intégration complète Supabase Auth
  - Gestion des erreurs en français
  - États de chargement
- **React Router Dom** pour le routing
  - Route `/` pour la landing page (publique)
  - Route `/dashboard` pour le dashboard (protégée)
  - Routes publiques : `/privacy`, `/terms`, `/data-deletion`
  - Route OAuth callback : `/auth/callback`
- **Composant ProtectedRoute** pour sécuriser les routes
  - Vérification de session Supabase
  - Redirection automatique si non authentifié
  - Écoute en temps réel des changements d'auth
- **DashboardLayout** séparé (ancien App.tsx)
  - Branding mis à jour : "SocialSync" → "BasiraPublishing"
  - Structure de navigation maintenue
  - Sidebar, topbar, navigation mobile

#### Modifié
- Structure de l'application avec routing
- Flux d'authentification complet
- Accès au dashboard uniquement pour utilisateurs authentifiés

#### Corrigé
- **Erreur RLS "Impossible de créer le projet"**
  - Cause: `auth.uid()` retournait NULL
  - Solution: Authentification obligatoire avant accès dashboard
  - Les projets sont maintenant créés avec un user_id valide ✅

#### Documentation
- `LANDING-PAGE-INTEGRATION.md`: Documentation complète de l'intégration
- Flux d'authentification détaillé
- Architecture de routing
- Tests à effectuer

### 🗂️ Système de Gestion des Projets

#### Ajouté
- **Tables Supabase**
  - Table `projects`: Organisation des comptes par thématiques
  - Table `project_social_accounts`: Liaison many-to-many
  - Indexes pour performance
  - RLS pour sécurité
  - Triggers pour mise à jour automatique
  - Vue `project_stats` pour statistiques
- **API TypeScript** (`src/api/projectsApi.ts`)
  - `getAllProjects()`: Récupérer tous les projets avec stats
  - `getProjectWithAccounts()`: Projet avec ses comptes
  - `createProject()`: Créer un projet
  - `updateProject()`: Modifier un projet
  - `deleteProject()`: Supprimer un projet
  - `addAccountToProject()`: Ajouter un compte à un projet
  - `removeAccountFromProject()`: Retirer un compte d'un projet
  - `getProjectsForAccount()`: Projets d'un compte
- **Composants UI**
  - `ProjectSelector`: Dropdown de sélection de projet
  - `ProjectManager`: Interface CRUD complète des projets
- **Types TypeScript** (`src/types/project.ts`)
  - `Project`: Type de base
  - `ProjectWithStats`: Avec nombre de comptes
  - `ProjectWithAccounts`: Avec liste des comptes

#### Intégration
- **Page "Comptes Connectés"**: ProjectManager intégré
- **Page "Créer une Publication"**: ProjectSelector pour publication ciblée
- Filtrage des comptes selon le projet sélectionné

#### Cas d'Usage
- Gestionnaire multi-entreprises
- Marque multi-thématiques (Parfums, Sport, Mode)
- Organisation par clients
- Publication ciblée par thématique

#### Documentation
- `PROJECTS-SYSTEM.md`: Documentation technique complète
- Architecture base de données détaillée
- API documentation
- Exemples d'utilisation
- Tests et benchmarks

### 🔧 Migration Base de Données

#### Ajouté
- **Migration 002 en 6 étapes**
  - `002_step1_tables.sql`: Création des tables
  - `002_step2_indexes.sql`: Indexes
  - `002_step3_rls.sql`: Politiques RLS
  - `002_step4_triggers.sql`: Triggers
  - `002_step5_views.sql`: Vues
  - `002_step6_functions.sql`: Fonctions helper

#### Corrigé
- Erreur "Failed to fetch" lors de l'exécution de migrations trop volumineuses
- Solution: Division en fichiers plus petits
- Résultat: ✅ Toutes les migrations exécutées avec succès

### 📦 Dépendances

#### Ajouté
- `react-router-dom@^7.1.3`: Routing client-side

## [Version 1.0] - 2025-01-30

### Ajouté
- Système de connexion aux comptes sociaux avec Supabase
- Table `social_connections` dans Supabase avec RLS
- Dialog élégant pour la connexion des comptes (remplace le prompt)
- Page "Comptes Connectés" fonctionnelle
- Documentation complète dans le dossier `/docs`
- Support de 5 plateformes: Instagram, TikTok, YouTube, Twitter, Telegram
- Mode démo si Supabase non configuré

### Modifié
- Amélioration du composant `Dialog` avec `React.forwardRef` pour corriger les erreurs de refs
- Refactoring de la logique UPSERT Supabase (insert/update séparés au lieu de upsert avec onConflict)
- Interface de connexion plus élégante avec overlay et animations

### Corrigé
- Erreur PostgreSQL 42P10 lors de la connexion des comptes
- Page blanche au lancement si Supabase non configuré (ajout d'un fallback)
- Dialog qui ne s'affichait pas (erreur de refs React)
- Erreur "Function components cannot be given refs"

### Améliorations UI/UX
- Dialog avec design cohérent au thème de l'application
- Champ de saisie avec placeholder contextuel
- Support du clavier (Entrée pour valider)
- États de chargement visuels
- Messages de confirmation après connexion

### Documentation
- Création du dossier `/docs`
- `SETUP.md`: Architecture et configuration
- `FEATURES.md`: Fonctionnalités détaillées
- `CHANGELOG.md`: Historique des changements

## [Initial] - 2025-01-29

### Ajouté
- Structure du projet React + Vite
- Composants UI avec Radix UI
- Thème sombre avec accents dorés
- Navigation sidebar avec 7 pages
- Configuration Supabase de base
- Déploiement Vercel
- README.md


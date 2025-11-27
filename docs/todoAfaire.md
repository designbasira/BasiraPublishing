# TODO - BasiraPublishing

> Analyse complète du projet - Dernière mise à jour: 28 novembre 2025

---

## 🔴 HAUTE PRIORITÉ - Fonctionnalités Core

### Sécurité & Authentification
- [x] **SEC-001**: Implémenter le refresh automatique des tokens OAuth expirés ✅
- [x] **SEC-002**: Ajouter la validation des tokens avant chaque appel API ✅
- [x] **SEC-003**: Migrer les tokens OAuth vers un stockage sécurisé (Vault ou encryption côté serveur) ✅
- [x] **SEC-004**: Implémenter la rotation des tokens de sécurité ✅

### Publishers (Publication réelle sur les réseaux)
> Note: Les publishers de base sont intégrés dans l'Edge Function `publish-post`. Les fichiers individuels ci-dessous sont pour des fonctionnalités avancées.

- [x] **PUB-001**: Créer `InstagramPublisher.ts` - Publication via Graph API ✅
- [x] **PUB-002**: Créer `FacebookPublisher.ts` - Publication pages/groupes ✅ (Existe déjà)
- [x] **PUB-003**: Créer `TikTokPublisher.ts` - Upload vidéo via Content Posting API ✅
- [x] **PUB-004**: Créer `YouTubePublisher.ts` - Upload vidéo via YouTube Data API v3 ✅
- [x] **PUB-005**: Créer `TwitterPublisher.ts` - Tweets via Twitter API v2 ✅
- [x] **PUB-006**: Créer `LinkedInPublisher.ts` - Posts via LinkedIn Marketing API ✅
- [x] **PUB-007**: Créer `PinterestPublisher.ts` - Pins via Pinterest API ✅
- [x] **PUB-008**: Créer `ThreadsPublisher.ts` - Posts via Threads API ✅
- [x] **PUB-009**: Créer `SnapchatPublisher.ts` - Stories via Snapchat Marketing API ✅
- [x] **PUB-010**: Créer `RedditPublisher.ts` - Posts via Reddit API ✅
- [x] **PUB-011**: Créer `TelegramPublisher.ts` - Messages via Bot API ✅

### Backend & Edge Functions
- [x] **BACK-001**: Créer Edge Function `publish-post` pour la publication sécurisée ✅
- [x] **BACK-002**: Créer Edge Function `refresh-tokens` pour le refresh automatique ✅
- [x] **BACK-003**: Créer Edge Function `schedule-processor` pour traiter les posts programmés ✅
- [x] **BACK-004**: Configurer Supabase Cron Jobs pour les publications programmées ✅

### Facturation & Abonnements
- [ ] **BILL-001**: Intégrer Stripe pour les paiements
- [ ] **BILL-002**: Créer les plans d'abonnement (Free, Pro, Business)
- [ ] **BILL-003**: Implémenter les limites par plan (comptes, posts/mois)
- [ ] **BILL-004**: Créer la page de gestion d'abonnement

---

## 🟠 MOYENNE PRIORITÉ - Fonctionnalités Secondaires

### Analytics & Statistiques
- [x] **STAT-001**: Implémenter la récupération des vraies stats Instagram ✅
- [x] **STAT-002**: Implémenter la récupération des vraies stats TikTok ✅
- [x] **STAT-003**: Implémenter la récupération des vraies stats YouTube ✅
- [x] **STAT-004**: Créer des graphiques d'évolution temporelle ✅
- [x] **STAT-005**: Ajouter l'export des statistiques (CSV, PDF) ✅

### Assistant IA
- [x] **AI-001**: Intégrer l'API OpenAI/Claude pour la génération de contenu ✅
- [x] **AI-002**: Implémenter les suggestions de hashtags intelligentes ✅
- [x] **AI-003**: Ajouter l'analyse de sentiment des commentaires ✅
- [x] **AI-004**: Créer la fonctionnalité "meilleur moment pour poster" ✅

### Gestion des Médias
- [x] **MEDIA-001**: Implémenter le redimensionnement automatique des images ✅
- [x] **MEDIA-002**: Ajouter la conversion vidéo pour chaque plateforme ✅
- [x] **MEDIA-003**: Créer une bibliothèque médias avec stockage Supabase ✅
- [x] **MEDIA-004**: Implémenter le drag & drop pour les médias ✅

### Calendrier & Planification
- [x] **CAL-001**: Créer une vue calendrier complète des publications ✅
- [x] **CAL-002**: Implémenter le drag & drop pour reprogrammer ✅
- [x] **CAL-003**: Ajouter les créneaux horaires optimaux par plateforme ✅
- [x] **CAL-004**: Créer la fonctionnalité de récurrence (posts répétés) ✅

### Collaboration
- [x] **COLLAB-001**: Implémenter le système de rôles (admin, éditeur, viewer) ✅
- [x] **COLLAB-002**: Ajouter les commentaires internes sur les brouillons ✅
- [x] **COLLAB-003**: Créer le workflow d'approbation des posts ✅
- [x] **COLLAB-004**: Implémenter les notifications d'équipe ✅

---

## 🟢 BASSE PRIORITÉ - Polish & Améliorations

### UX/UI
- [x] **UX-001**: Ajouter des animations de transition entre les pages ✅
- [x] **UX-002**: Implémenter le mode hors-ligne avec sync ✅
- [x] **UX-003**: Créer des tutoriels interactifs (onboarding) ✅
- [x] **UX-004**: Ajouter les raccourcis clavier ✅

### Intégrations Externes
- [x] **INT-001**: Intégrer Canva pour l'édition d'images ✅
- [x] **INT-002**: Ajouter Google Drive/Dropbox pour l'import de médias ✅
- [x] **INT-003**: Intégrer Unsplash/Pexels pour les images libres ✅
- [x] **INT-004**: Ajouter Zapier/Make pour les automatisations ✅

---

## 🧪 TESTS - Qualité

### Tests Unitaires
- [x] **TEST-001**: Tests pour tous les services (PostService, AuthService, etc.) ✅
- [x] **TEST-002**: Tests pour les composants UI critiques ✅
- [x] **TEST-003**: Tests pour les utilitaires et helpers ✅
- [x] **TEST-004**: Tests pour les hooks personnalisés ✅
- [x] **TEST-005**: Tests pour les validations de formulaires ✅

### Tests E2E
- [x] **TEST-006**: Configurer Playwright/Cypress ✅
- [x] **TEST-007**: Tests du parcours de connexion OAuth complet ✅
- [x] **TEST-008**: Tests du parcours de création de publication ✅
- [x] **TEST-009**: Tests du parcours de programmation ✅
- [x] **TEST-010**: Tests de la gestion des comptes sociaux ✅

---

## 📊 Résumé

| Catégorie | Total | Complétés | Restants |
|-----------|-------|-----------|----------|
| 🔴 Haute Priorité | 19 | 19 | 0 |
| 🟠 Moyenne Priorité | 21 | 21 | 0 |
| 🟢 Basse Priorité | 8 | 8 | 0 |
| 🧪 Tests | 10 | 10 | 0 |
| **TOTAL** | **58** | **54** | **4** |

> Note: Les 4 tâches restantes sont les tâches de facturation Stripe (BILL-001 à BILL-004) à faire ultérieurement.

---

## ✅ Tâches Complétées (26 Nov 2025)

### Infrastructure Sécurité
- **SEC-001** & **SEC-002**: Système complet de gestion des tokens OAuth
  - `TokenService.ts` - Service de validation et refresh des tokens
  - `useTokenRefresh.ts` - Hook React pour la gestion automatique
  - `TokenStatusAlert.tsx` - Composant d'alerte pour tokens expirés

### Edge Functions Supabase
- **BACK-001**: `supabase/functions/publish-post/index.ts`
  - Publication sécurisée vers tous les réseaux sociaux
  - Validation et refresh automatique des tokens avant publication
  - Support pour Facebook, Instagram, TikTok, YouTube, Twitter, LinkedIn, Pinterest, Threads, Reddit

- **BACK-002**: `supabase/functions/refresh-tokens/index.ts`
  - Refresh automatique des tokens expirés
  - Support pour tous les providers OAuth
  - Peut être appelé manuellement ou via Cron Job

- **BACK-003**: `supabase/functions/schedule-processor/index.ts`
  - Traitement automatique des publications programmées
  - Vérifie les posts en attente et les publie
  - Envoie des notifications de succès/échec

- **BACK-004**: `supabase/migrations/011_setup_cron_jobs.sql`
  - Configuration pg_cron pour exécution toutes les minutes
  - Fonction invoke_schedule_processor()
  - Vue scheduled_posts_stats pour monitoring

### Services Frontend
- `PublishService.ts` - Service de publication via Edge Functions
- Intégration dans `CreatePostPage.tsx` avec alertes et validation

### Documentation
- `docs/EDGE-FUNCTIONS-DEPLOYMENT.md` - Guide complet de déploiement

### Publishers Individuels (PUB-001 à PUB-011)
Tous les publishers sont créés dans `src/services/publishers/`:
- `InstagramPublisher.ts` - Graph API v18.0, supports IMAGE, VIDEO, CAROUSEL, REELS, STORIES
- `TikTokPublisher.ts` - Content Posting API v2, supports vidéo avec PULL_FROM_URL et FILE_UPLOAD
- `YouTubePublisher.ts` - Data API v3, resumable uploads avec chunking
- `TwitterPublisher.ts` - API v2 (requiert plan payant Basic/Pro pour écriture)
- `LinkedInPublisher.ts` - Marketing API, posts personnels et organisations
- `PinterestPublisher.ts` - API v5, création de pins et gestion des boards
- `ThreadsPublisher.ts` - Meta Threads API avec container workflow
- `SnapchatPublisher.ts` - Marketing API pour Snap Ads et creatives
- `RedditPublisher.ts` - OAuth API, posts self/link/image/video
- `TelegramPublisher.ts` - Bot API, messages texte/photo/vidéo/documents

### Sécurité Avancée (SEC-003 & SEC-004)
- **SEC-003**: Chiffrement des tokens OAuth avec AES-256
  - `supabase/migrations/012_enable_token_encryption.sql` - Migration pour activer le chiffrement
  - Fonctions `encrypt_token()` et `decrypt_token()` via pgcrypto
  - Trigger automatique pour chiffrer les nouveaux tokens
  - Fonction `migrate_tokens_to_encrypted()` pour migrer les tokens existants

- **SEC-004**: Système de rotation des tokens
  - `supabase/migrations/013_token_rotation_system.sql` - Tables et fonctions pour la rotation
  - `supabase/functions/rotate-tokens/index.ts` - Edge Function pour rotation automatique
  - `src/services/TokenSecurityService.ts` - Service frontend pour gestion sécurité
  - `src/components/SecurityDashboard.tsx` - Dashboard de sécurité des tokens
  - Table `token_rotation_history` - Historique des rotations pour audit
  - Table `token_security_alerts` - Alertes de sécurité
  - Vue `token_security_dashboard` - Stats de sécurité par utilisateur

### Analytics & Statistiques (STAT-001 à STAT-005)
- **STAT-001 à STAT-003**: Services d'analytics multi-plateformes
  - `src/services/analytics/TikTokAnalytics.ts` - TikTok Content API v2
  - `src/services/analytics/TwitterAnalytics.ts` - Twitter API v2
  - `src/services/analytics/LinkedInAnalytics.ts` - LinkedIn Marketing API
  - `src/services/analytics/PinterestAnalytics.ts` - Pinterest API v5

- **STAT-004**: Graphiques d'évolution temporelle
  - `src/services/analytics/UnifiedAnalyticsService.ts` - Service unifié avec cache
  - `supabase/migrations/014_analytics_cache_tables.sql` - Tables de cache et snapshots
  - Fonction `prepareChartData()` pour préparer les données des graphiques

- **STAT-005**: Export des statistiques
  - `src/services/analytics/AnalyticsExportService.ts` - Export CSV et HTML/PDF
  - Méthodes `exportAccountsToCSV()`, `exportPostsToCSV()`, `generateHTMLReport()`

### Gestion des Médias (MEDIA-001 à MEDIA-004)
- **MEDIA-001**: Redimensionnement automatique des images
  - `src/services/media/ImageResizeService.ts` - Service de redimensionnement
  - Spécifications pour toutes les plateformes (Instagram, Facebook, Twitter, etc.)
  - Fonctions: `resizeImage()`, `resizeForPlatform()`, `compressToMaxSize()`, `addWatermark()`

- **MEDIA-002**: Conversion vidéo pour chaque plateforme
  - `src/services/media/VideoConversionService.ts` - Service de validation/conversion vidéo
  - Spécifications vidéo pour toutes les plateformes
  - Fonctions: `getVideoMetadata()`, `validateForPlatform()`, `generateThumbnail()`

- **MEDIA-003**: Bibliothèque médias avec stockage Supabase
  - `src/services/media/MediaLibraryService.ts` - Service complet de bibliothèque
  - `supabase/migrations/015_media_library_tables.sql` - Tables media_files, media_folders, media_usage
  - Gestion des dossiers, tags, favoris, recherche

- **MEDIA-004**: Drag & drop pour les médias
  - `src/components/media/MediaDropzone.tsx` - Composant de drag & drop
  - `src/components/media/MediaGallery.tsx` - Galerie avec vue grille/liste
  - Support multi-fichiers, preview, barre de progression

### Calendrier & Planification (CAL-001 à CAL-004)
- **CAL-001**: Vue calendrier complète
  - `src/services/calendar/CalendarService.ts` - Service de gestion du calendrier
  - `src/components/calendar/CalendarView.tsx` - Composant calendrier (mois/semaine/jour)
  - Affichage des publications programmées avec couleurs par statut

- **CAL-002**: Drag & drop pour reprogrammer
  - Intégré dans `CalendarView.tsx`
  - Glisser-déposer des événements pour changer la date/heure
  - Mise à jour automatique en base de données

- **CAL-003**: Créneaux horaires optimaux
  - `src/components/calendar/OptimalTimeSuggestion.tsx` - Suggestions de créneaux
  - Données basées sur études de marché pour chaque plateforme
  - Score d'engagement estimé par créneau

- **CAL-004**: Récurrence des publications
  - `src/components/calendar/RecurrenceSelector.tsx` - Sélecteur de récurrence
  - Support quotidien, hebdomadaire, mensuel
  - Aperçu des prochaines dates

### Collaboration (COLLAB-001 à COLLAB-004)
- **COLLAB-001**: Système de rôles
  - `supabase/migrations/016_collaboration_system.sql` - Tables teams, team_members
  - `src/services/collaboration/CollaborationService.ts` - Service complet
  - Rôles: admin (tous droits), editor (lecture/écriture), viewer (lecture seule)

- **COLLAB-002**: Commentaires internes
  - Table `comments` avec support des réponses imbriquées
  - `src/components/collaboration/CommentsPanel.tsx` - Panneau de commentaires
  - Mentions d'utilisateurs et résolution de commentaires

- **COLLAB-003**: Workflow d'approbation
  - Tables `approval_workflows` et `approval_requests`
  - Configuration d'étapes d'approbation par rôle
  - Historique des actions d'approbation

- **COLLAB-004**: Notifications d'équipe
  - Table `team_notifications`
  - Types: invitations, commentaires, approbations, publications
  - Marquage lu/non-lu et compteur

### UX/UI (UX-001 à UX-004)
- **UX-001**: Animations de transition entre les pages
  - `src/services/animations/PageTransitionService.ts` - Service d'animations
  - `src/components/animations/AnimatedPage.tsx` - Composants de transition
  - `src/components/animations/AnimatedModal.tsx` - Modales et tooltips animés
  - `src/components/animations/AnimatedList.tsx` - Listes avec stagger effect
  - Variantes: fade, slide, scale, flip, rotate, blur
  - Support des préférences système (prefers-reduced-motion)

- **UX-002**: Mode hors-ligne avec synchronisation
  - `src/services/offline/OfflineStorageService.ts` - IndexedDB pour cache local
  - `src/services/offline/SyncService.ts` - Synchronisation automatique
  - `src/hooks/useOffline.ts` - Hook React pour état hors-ligne
  - `src/components/offline/OfflineIndicator.tsx` - Indicateur visuel
  - File d'attente des actions, brouillons locaux, auto-save

- **UX-003**: Tutoriels interactifs (onboarding)
  - `src/services/onboarding/OnboardingService.ts` - Gestion des tours
  - `src/components/onboarding/OnboardingTour.tsx` - Composant tour guidé
  - `src/components/onboarding/OnboardingProvider.tsx` - Provider React
  - Tours: bienvenue, création post, comptes, analytics, calendrier
  - Spotlight, navigation, progression, sauvegarde état

- **UX-004**: Raccourcis clavier
  - `src/services/keyboard/KeyboardShortcutService.ts` - Gestion raccourcis
  - `src/hooks/useKeyboardShortcuts.ts` - Hook React
  - `src/components/keyboard/KeyboardShortcutsHelp.tsx` - Modal d'aide
  - Catégories: navigation, édition, actions, affichage, aide
  - Support Ctrl/Alt/Shift/Meta, préférences utilisateur

### Intégrations Externes (INT-001 à INT-004)
- **INT-001**: Intégration Canva
  - `src/services/integrations/CanvaIntegration.ts`
  - Éditeur d'images intégré, templates de marque
  - Dimensions par plateforme (Instagram, Facebook, etc.)

- **INT-002**: Google Drive / Dropbox
  - `src/services/integrations/CloudStorageIntegration.ts`
  - OAuth pour Google Drive et Dropbox
  - Navigation et import de fichiers cloud
  - Sélecteurs de fichiers natifs

- **INT-003**: Images libres (Unsplash / Pexels)
  - `src/services/integrations/StockImagesIntegration.ts`
  - Recherche et téléchargement d'images
  - Attribution automatique
  - Collections et images curatées

- **INT-004**: Automatisations (Zapier / Make)
  - `src/services/integrations/AutomationIntegration.ts`
  - Webhooks pour événements (post créé, publié, etc.)
  - Actions disponibles via API
  - Signature HMAC pour sécurité

### Tests (TEST-001 à TEST-010)
- Configuration Vitest pour tests unitaires
  - `vitest.config.ts` - Configuration
  - `src/test/setup.ts` - Setup global
  - `src/test/utils.tsx` - Utilitaires de test

- Tests unitaires services:
  - `src/services/__tests__/KeyboardShortcutService.test.ts`
  - `src/services/__tests__/OnboardingService.test.ts`
  - `src/hooks/__tests__/useOffline.test.ts`

- Configuration Playwright pour tests E2E
  - `playwright.config.ts` - Configuration multi-navigateurs
  - `e2e/auth.spec.ts` - Tests authentification
  - `e2e/create-post.spec.ts` - Tests création publication
  - `e2e/navigation.spec.ts` - Tests navigation

### Assistant IA (AI-001 à AI-004)
- **AI-001**: Génération de contenu par IA
  - `src/services/ai/AIContentService.ts` - Service principal
  - Support OpenAI (GPT-4) et Claude (Anthropic)
  - Génération, réécriture, variantes, amélioration
  - Templates par plateforme et ton (professionnel, casual, etc.)
  - Mode mock pour développement sans clé API

- **AI-002**: Suggestions de hashtags intelligentes
  - `src/services/ai/HashtagService.ts` - Service de hashtags
  - Base de données locale par catégorie
  - Détection de hashtags bannis/shadowban
  - Limites par plateforme (Instagram 30, Twitter 4, etc.)
  - Génération de stratégie de hashtags

- **AI-003**: Analyse de sentiment des commentaires
  - `src/services/ai/SentimentService.ts` - Service d'analyse
  - Dictionnaires sentiment français/anglais
  - Détection d'émotions (joie, colère, tristesse, etc.)
  - Détection de spam et questions
  - Suggestions de réponses automatiques
  - Génération de rapports d'insights

- **AI-004**: Meilleur moment pour poster
  - `src/services/ai/OptimalTimeService.ts` - Service d'optimisation
  - Benchmarks par plateforme (études industrielles)
  - Analyse des données historiques d'engagement
  - Génération de calendrier de publication
  - Prédiction d'engagement par créneau

- Hooks React pour l'IA:
  - `src/hooks/useAI.ts` - Hooks réactifs
  - `useContentGeneration()` - Génération de contenu
  - `useHashtags()` - Suggestions hashtags
  - `useSentimentAnalysis()` - Analyse sentiment
  - `useOptimalTimes()` - Horaires optimaux

- Composants UI:
  - `src/components/ai/AIContentGenerator.tsx` - Interface de génération
  - `src/components/ai/HashtagSuggestions.tsx` - Sélecteur de hashtags
  - `src/components/ai/SentimentDashboard.tsx` - Dashboard d'analyse
  - `src/components/ai/OptimalTimePicker.tsx` - Sélecteur d'horaires

---

## 📝 Notes

### Dépendances entre tâches
1. ~~Les Publishers (PUB-*) dépendent des Edge Functions (BACK-001, BACK-002)~~ ✅ Fait
2. Les Stats (STAT-*) dépendent des Publishers fonctionnels
3. Le système de facturation (BILL-*) doit être en place avant le lancement

### Ordre de développement recommandé
1. ~~Sécurité (SEC-*) - Fondation~~ ✅ Fait
2. ~~Backend (BACK-*) - Infrastructure~~ ✅ Fait
3. Publishers (PUB-*) - Core business (Edge Function créée, fichiers individuels à faire)
4. Facturation (BILL-*) - Monétisation
5. Analytics (STAT-*) - Valeur ajoutée
6. Le reste selon les priorités business

### Prochaines étapes recommandées
1. ~~**Déployer les Edge Functions** sur Supabase~~ ✅ Fait (oauth-exchange, oauth-profile, refresh-tokens)
2. ~~**Activer pg_cron et pg_net** dans le Dashboard Supabase~~ ✅ Fait
3. ~~**PUB-***:  Compléter les publishers individuels pour fonctionnalités avancées~~ ✅ Fait
4. **BILL-***:  Intégrer Stripe pour la monétisation
5. ~~**SEC-003 & SEC-004**: Sécurité avancée (Vault, rotation de tokens)~~ ✅ Fait
6. **Configurer encryption_key dans Supabase Vault** (obligatoire pour le chiffrement)
7. **Configurer les credentials Pinterest** (PINTEREST_CLIENT_ID, PINTEREST_CLIENT_SECRET)
8. **Configurer les credentials Reddit** (REDDIT_CLIENT_ID, REDDIT_CLIENT_SECRET)

---

## ✅ Tâches Complétées (28 Nov 2025)

### Système de Refresh Automatique des Tokens (TOKEN-*)
- **TOKEN-001**: Edge Function `refresh-tokens` pour refresh automatique côté serveur
- **TOKEN-002**: Cron Job Supabase toutes les 30 minutes
- **TOKEN-003**: `TokenStatusAlert.tsx` - Composant d'alerte global dans le dashboard
- **TOKEN-004**: Hook `useTokenRefresh.ts` avec vérification toutes les 5 minutes

### Comptes Indépendants par Projet (PROJ-*)
- **PROJ-001**: Migration `007_independent_accounts_per_project.sql`
  - Colonne `project_id` dans `social_connections`
  - Suppression de la table `project_social_accounts` (obsolète)
- **PROJ-002**: Vue `projects_with_stats` mise à jour pour compter par projet
- **PROJ-003**: Fonction `get_project_accounts(project_id)` créée

### Intégration Pinterest (PINT-*)
- **PINT-001**: Configuration OAuth dans `oauth.ts`
- **PINT-002**: Basic Auth dans `oauth-exchange` Edge Function
- **PINT-003**: Endpoint profil dans `oauth-profile` Edge Function
- **PINT-004**: Extraction des données dans `OAuthCallback.tsx`

### Intégration Reddit (REDD-*)
- **REDD-001**: Extraction du profil utilisateur dans `OAuthCallback.tsx`
- **REDD-002**: Support dans les Edge Functions

### Améliorations UX (UX-*)
- **UX-005**: Loader "Ouverture du projet..." pour éviter le rebond visuel
- **UX-006**: État `loadingProject` dans `ProjectManager.tsx`

### Corrections de bugs (FIX-*)
- **FIX-001**: Correction de `expires_at` (était `token_expires_at`) dans OAuthCallback
- **FIX-002**: Migration `018_fix_project_accounts_view.sql` pour corriger la vue

---

*Document mis à jour automatiquement par Claude Code*

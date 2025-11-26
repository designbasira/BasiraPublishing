# TODO - BasiraPublishing

> Analyse complète du projet - Dernière mise à jour: 26 novembre 2025

---

## 🔴 HAUTE PRIORITÉ - Fonctionnalités Core

### Sécurité & Authentification
- [x] **SEC-001**: Implémenter le refresh automatique des tokens OAuth expirés ✅
- [x] **SEC-002**: Ajouter la validation des tokens avant chaque appel API ✅
- [ ] **SEC-003**: Migrer les tokens OAuth vers un stockage sécurisé (Vault ou encryption côté serveur)
- [ ] **SEC-004**: Implémenter la rotation des tokens de sécurité

### Publishers (Publication réelle sur les réseaux)
> Note: Les publishers de base sont intégrés dans l'Edge Function `publish-post`. Les fichiers individuels ci-dessous sont pour des fonctionnalités avancées.

- [ ] **PUB-001**: Créer `InstagramPublisher.ts` - Publication via Graph API
- [x] **PUB-002**: Créer `FacebookPublisher.ts` - Publication pages/groupes ✅ (Existe déjà)
- [ ] **PUB-003**: Créer `TikTokPublisher.ts` - Upload vidéo via Content Posting API
- [ ] **PUB-004**: Créer `YouTubePublisher.ts` - Upload vidéo via YouTube Data API v3
- [ ] **PUB-005**: Créer `TwitterPublisher.ts` - Tweets via Twitter API v2
- [ ] **PUB-006**: Créer `LinkedInPublisher.ts` - Posts via LinkedIn Marketing API
- [ ] **PUB-007**: Créer `PinterestPublisher.ts` - Pins via Pinterest API
- [ ] **PUB-008**: Créer `ThreadsPublisher.ts` - Posts via Threads API
- [ ] **PUB-009**: Créer `SnapchatPublisher.ts` - Stories via Snapchat Marketing API
- [ ] **PUB-010**: Créer `RedditPublisher.ts` - Posts via Reddit API
- [ ] **PUB-011**: Créer `TelegramPublisher.ts` - Messages via Bot API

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
- [ ] **STAT-001**: Implémenter la récupération des vraies stats Instagram
- [ ] **STAT-002**: Implémenter la récupération des vraies stats TikTok
- [ ] **STAT-003**: Implémenter la récupération des vraies stats YouTube
- [ ] **STAT-004**: Créer des graphiques d'évolution temporelle
- [ ] **STAT-005**: Ajouter l'export des statistiques (CSV, PDF)

### Assistant IA
- [ ] **AI-001**: Intégrer l'API OpenAI/Claude pour la génération de contenu
- [ ] **AI-002**: Implémenter les suggestions de hashtags intelligentes
- [ ] **AI-003**: Ajouter l'analyse de sentiment des commentaires
- [ ] **AI-004**: Créer la fonctionnalité "meilleur moment pour poster"

### Gestion des Médias
- [ ] **MEDIA-001**: Implémenter le redimensionnement automatique des images
- [ ] **MEDIA-002**: Ajouter la conversion vidéo pour chaque plateforme
- [ ] **MEDIA-003**: Créer une bibliothèque médias avec stockage Supabase
- [ ] **MEDIA-004**: Implémenter le drag & drop pour les médias

### Calendrier & Planification
- [ ] **CAL-001**: Créer une vue calendrier complète des publications
- [ ] **CAL-002**: Implémenter le drag & drop pour reprogrammer
- [ ] **CAL-003**: Ajouter les créneaux horaires optimaux par plateforme
- [ ] **CAL-004**: Créer la fonctionnalité de récurrence (posts répétés)

### Collaboration
- [ ] **COLLAB-001**: Implémenter le système de rôles (admin, éditeur, viewer)
- [ ] **COLLAB-002**: Ajouter les commentaires internes sur les brouillons
- [ ] **COLLAB-003**: Créer le workflow d'approbation des posts
- [ ] **COLLAB-004**: Implémenter les notifications d'équipe

---

## 🟢 BASSE PRIORITÉ - Polish & Améliorations

### UX/UI
- [ ] **UX-001**: Ajouter des animations de transition entre les pages
- [ ] **UX-002**: Implémenter le mode hors-ligne avec sync
- [ ] **UX-003**: Créer des tutoriels interactifs (onboarding)
- [ ] **UX-004**: Ajouter les raccourcis clavier

### Intégrations Externes
- [ ] **INT-001**: Intégrer Canva pour l'édition d'images
- [ ] **INT-002**: Ajouter Google Drive/Dropbox pour l'import de médias
- [ ] **INT-003**: Intégrer Unsplash/Pexels pour les images libres
- [ ] **INT-004**: Ajouter Zapier/Make pour les automatisations

---

## 🧪 TESTS - Qualité

### Tests Unitaires
- [ ] **TEST-001**: Tests pour tous les services (PostService, AuthService, etc.)
- [ ] **TEST-002**: Tests pour les composants UI critiques
- [ ] **TEST-003**: Tests pour les utilitaires et helpers
- [ ] **TEST-004**: Tests pour les hooks personnalisés
- [ ] **TEST-005**: Tests pour les validations de formulaires

### Tests E2E
- [ ] **TEST-006**: Configurer Playwright/Cypress
- [ ] **TEST-007**: Tests du parcours de connexion OAuth complet
- [ ] **TEST-008**: Tests du parcours de création de publication
- [ ] **TEST-009**: Tests du parcours de programmation
- [ ] **TEST-010**: Tests de la gestion des comptes sociaux

---

## 📊 Résumé

| Catégorie | Total | Complétés | Restants |
|-----------|-------|-----------|----------|
| 🔴 Haute Priorité | 19 | 7 | 12 |
| 🟠 Moyenne Priorité | 17 | 0 | 17 |
| 🟢 Basse Priorité | 8 | 0 | 8 |
| 🧪 Tests | 10 | 0 | 10 |
| **TOTAL** | **54** | **7** | **47** |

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
1. **Déployer les Edge Functions** sur Supabase (voir `docs/EDGE-FUNCTIONS-DEPLOYMENT.md`)
2. **Activer pg_cron et pg_net** dans le Dashboard Supabase
3. **PUB-***:  Compléter les publishers individuels pour fonctionnalités avancées
4. **BILL-***:  Intégrer Stripe pour la monétisation

---

*Document mis à jour automatiquement par Claude Code*

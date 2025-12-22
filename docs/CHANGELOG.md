# Changelog - BasiraPublishing

Toutes les modifications notables de ce projet seront documentées dans ce fichier.

Le format est basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.0.0/).

---

## [2.1.0] - 2025-12-23

### ✨ Nouvelles Fonctionnalités

#### Système de Calendrier Unifié
- **Publications récurrentes** : Support complet pour posts quotidiens, hebdomadaires, mensuels
- **Gestion timezone** : 47 timezones organisés par région (America, Europe, Asia, Pacific, Africa)
- **Analytics de planification** : Statistiques en temps réel (total planifié, cette semaine, ce mois, récurrents, batches)
- **Interface calendrier** : CalendarPage avec vue calendrier et analytics
- **RecurrenceSelector** : Interface utilisateur pour configurer la récurrence
- **TimezoneSelector** : Sélecteur de timezone avec recherche et détection automatique

### 🗄️ Base de Données

#### Migration 032 - Support Récurrence et Batch
- Ajout de 4 colonnes à `scheduled_posts` :
  - `recurrence_rule` (JSONB) : Règle de récurrence
  - `parent_post_id` (UUID) : Liaison posts récurrents
  - `timezone` (TEXT) : Timezone utilisateur
  - `batch_id` (UUID) : Groupement de posts
- Nouvelle table `scheduled_post_batches` : Gestion des batches
- 5 fonctions SQL helper : `get_recurring_series_posts()`, `get_batch_posts()`, `get_batch_stats()`, `cancel_batch()`, `update_batch_post_count()`
- 2 vues analytics : `recurring_posts_view`, `batch_stats_view`
- Indexes et RLS policies pour performance et sécurité

### 🎨 Interface Utilisateur

#### Nouveaux Composants
- `CalendarPage.tsx` (20.16 kB) : Page calendrier principale avec tabs Calendar/Analytics
- `TimezoneSelector.tsx` (240 lignes) : Sélecteur de timezone avec 47 zones organisées par région
- `ScheduleAnalytics.tsx` : Dashboard de statistiques de planification

#### Modifications
- `CreatePostPage.tsx` (+5.46 kB) : Ajout RecurrenceSelector et TimezoneSelector
- `DashboardLayout.tsx` : Ajout navigation vers /calendrier avec icône Calendar
- `App.tsx` : Route /calendrier ajoutée
- `PostService.ts` (+65 lignes) : Méthode `getScheduleStats()` avec données réelles Supabase

### 📊 Performances

- Build réussi : 42.94s
- CreatePostPage : 90.77 kB (inclut timezone et récurrence)
- CalendarPage : 20.16 kB
- Total bundle : 948.19 kB

### 🔧 Améliorations Techniques

- Détection automatique du timezone navigateur avec `Intl.DateTimeFormat().resolvedOptions().timeZone`
- Fallback timezone sur timezone par défaut si non défini
- Statistiques calculées en temps réel depuis Supabase (thisWeek, thisMonth, recurring, batches)
- Support complet des séries de posts récurrents avec parent_post_id
- Limitation à 100 posts max par récurrence pour sécurité
- Génération de dates de récurrence avec CalendarService.generateRecurrenceDates()

### 🐛 Corrections

- Fix missing `useProjects` hook : remplacement par `useParams` dans CalendarPage
- Fix broken import dans CalendarView.tsx : logger import déplacé
- Fix colonne `project_id` inexistante dans `recurring_posts_view`
- Fix colonne `media_urls` → `image_urls` dans les vues

### 📁 Fichiers Ajoutés/Modifiés

**Nouveaux fichiers :**
- `src/components/CalendarPage.tsx`
- `src/components/calendar/TimezoneSelector.tsx`
- `supabase/migrations/032_add_recurrence_support.sql` (488 lignes)

**Fichiers modifiés :**
- `src/components/CreatePostPage.tsx`
- `src/components/DashboardLayout.tsx`
- `src/App.tsx`
- `src/services/PostService.ts`
- `src/services/calendar/CalendarService.ts`
- `README.md` (documentation système calendrier)

---

## [Décembre 2025] - Conformité Facebook App Review

### Ajouté

#### Page Mentions Légales (Legal Notice)
- **Nouvelle page** `/legal-notice` avec informations légales complètes
- **Éditeur du site** : Baraka Digital Web
- **Directeur de publication** : Saidou Soule
- **Informations d'hébergement** : Vercel + Supabase
- **Propriété intellectuelle** et limitations de responsabilité
- **Traductions complètes** dans les 9 langues

#### Edge Functions Supabase
- **create-test-user** : Création d'utilisateur test pour Facebook App Review
- **delete-user** : Suppression complète des données utilisateur (RGPD)

### Modifié

#### Informations de l'entreprise (`company-info.ts`)
- **Nom légal** : Ajout de "Baraka Digital Web"
- **Propriétaire** : Ajout de "Saidou Soule"
- **Téléphone** : Mise à jour vers +33757750439

#### Footer
- Ajout du lien "Mentions légales" en première position
- Copyright mis à jour : "© 2025 BasiraPublishing - Baraka Digital Web (Saidou Soule)"

#### Fichiers de traduction
- Ajout des clés `legal.legal_notice.*` dans toutes les langues
- Mise à jour des `legal_links` du footer
- Mise à jour du numéro de téléphone

### Corrigé

#### Page Paramètres (Settings)
- Fix du chargement infini sur la page Settings
- Correction des traductions pour le toggle de thème
- Synchronisation du sélecteur de langue avec la langue active

---

## [Novembre 2025] - Dernières mises à jour

### Ajouté

#### Page Paramètres - Notifications Fonctionnelles
- **Sauvegarde automatique** des préférences de notifications (debounce 500ms)
- **Synchronisation Supabase** : les préférences sont stockées dans la table `user_preferences`
- **Fallback localStorage** : fonctionne même si Supabase est indisponible
- **Toast notifications** : feedback visuel "Préférences sauvegardées"
- **Indicateur de statut** : affiche l'état de sauvegarde en temps réel
- **Traductions complètes** : 9 langues (FR, EN, ES, IT, PT-BR, ZH, JA, KO, ID)

#### Page Recherche de Mots-Clés
- **Sélection multiple** de hashtags/mots-clés avec cases à cocher
- **Bouton "Tout sélectionner"** pour les hashtags
- **Intégration CreatePost** : bouton "Utiliser dans un post"
- **Navigation avec state** : transfert des hashtags vers la page de création
- **Barre de recherche blanche** en mode clair pour meilleure lisibilité

#### Page Création de Post
- **Réception des hashtags** depuis la page Mots-Clés
- **Affichage des hashtags reçus** avec possibilité de les ajouter au contenu
- **Fix z-index ProjectSelector** : menu déroulant au-dessus des cards

### Corrigé

#### ProjectSelector (Menu Déroulant)
- **Z-index dynamique** : `isOpen ? 9999 : 50` sur le conteneur
- **Backdrop z-index** : 9998 pour fermeture au clic extérieur
- **Fix dans CreatePostPage** : z-index 100 sur la section du sélecteur

#### Facebook Analytics
- **Page Access Token** : utilisation correcte du token de page au lieu du token utilisateur
- **API Graph v21.0** : mise à jour vers la dernière version
- **Récupération automatique** du token via `/me/accounts`

### Modifié

#### Fichiers de traduction (locales/*.json)
- Ajout des clés `notifications.saved_auto`, `notifications.saving_auto`, `notifications.auto_save_info`
- Support complet dans les 9 langues

---

## Structure des fichiers modifiés

### Composants React
```
src/components/
├── SettingsPage.tsx          # Notifications auto-save + sync Supabase
├── KeywordResearchPage.tsx   # Sélection multiple + envoi vers CreatePost
├── CreatePostPage.tsx        # Réception hashtags + z-index fix
└── ProjectSelector.tsx       # Z-index dynamique
```

### Services
```
src/services/
└── analytics/
    └── FacebookAnalytics.ts  # Page Access Token fix
```

### Traductions
```
src/locales/
├── fr.json    # Français
├── en.json    # Anglais
├── es.json    # Espagnol
├── it.json    # Italien
├── pt-BR.json # Portugais (Brésil)
├── zh.json    # Chinois
├── ja.json    # Japonais
├── ko.json    # Coréen
└── id.json    # Indonésien
```

---

## Commits récents

- `feat: Notifications auto-save avec synchronisation Supabase`
- `feat: Keyword Research to CreatePost integration`
- `fix: ProjectSelector z-index dynamique`
- `fix: Facebook Analytics Page Access Token`
- `style: Barre recherche blanche mode clair`

---

## Prochaines fonctionnalités prévues

- [ ] Envoi réel de notifications email
- [ ] Notifications push via Service Worker
- [ ] 2FA (Authentification à deux facteurs)
- [ ] Gestion des abonnements/facturation
- [ ] Export PDF des analytics

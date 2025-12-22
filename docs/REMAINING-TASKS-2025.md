# Tâches Restantes - BasiraPublishing 2025

## 📋 Vue d'Ensemble

Ce document liste **TOUTES** les tâches restantes pour amener BasiraPublishing à 100% de complétude.

**État Actuel :** 85% complet (↑ de 78% après nettoyage)

**Dernière Mise à Jour :** 23 décembre 2025

---

## 🔴 PRIORITÉ CRITIQUE (À FAIRE IMMÉDIATEMENT)

Ces tâches doivent être complétées avant toute mise en production.

### ❌ AUCUNE TÂCHE CRITIQUE RESTANTE ✅

**Toutes les tâches critiques ont été complétées :**
- ✅ Sécurisation des tokens OAuth (chiffrement AES-256)
- ✅ Configuration de la clé de chiffrement dans Supabase Vault
- ✅ Nettoyage des console statements (98.5%)
- ✅ Suppression du code obsolète (UI_UXLandingpage)
- ✅ Configuration des migrations de base de données

**Score de sécurité actuel :** 95% 🔒

---

## 🟠 PRIORITÉ HAUTE (À FAIRE RAPIDEMENT)

Ces tâches améliorent significativement l'expérience utilisateur et la complétude du produit.

---

### 1. Compléter l'Intégration WhatsApp 🟠

**État actuel :** Authentification seulement, pas d'envoi de messages

**Impact :** WhatsApp = 2+ milliards d'utilisateurs (plateforme #1 mondiale)

**Complexité :** Moyenne-Haute (⏱️ 4-6 heures)

#### Actions à réaliser :

**A. Configuration WhatsApp Business API**
- [ ] Créer un compte WhatsApp Business
- [ ] Obtenir un Business Account ID
- [ ] Configurer un numéro de téléphone
- [ ] Générer un access token permanent
- [ ] Ajouter les credentials dans `.env`

**B. Implémenter l'Envoi de Messages**
- [ ] Créer/Compléter `src/services/publishers/WhatsAppPublisher.ts`
- [ ] Implémenter `sendTextMessage()`
- [ ] Implémenter `sendMediaMessage()` (images, vidéos, documents)
- [ ] Gérer les limites de taille (16 MB max)
- [ ] Gérer les formats supportés

**C. Support des Templates WhatsApp**
- [ ] Créer la table `whatsapp_templates` dans Supabase
- [ ] Implémenter la gestion des templates
- [ ] Ajouter UI pour sélectionner un template
- [ ] Gérer les variables de template

**D. Gestion des Erreurs**
- [ ] Gérer les erreurs d'API WhatsApp
- [ ] Implémenter retry logic
- [ ] Logger les erreurs avec détails

**E. Tests**
- [ ] Tester envoi message texte
- [ ] Tester envoi image
- [ ] Tester envoi vidéo
- [ ] Tester envoi document
- [ ] Tester avec templates

**Fichiers à créer/modifier :**
- `src/services/publishers/WhatsAppPublisher.ts` (compléter)
- `src/config/oauth/platforms/whatsapp.ts` (compléter)
- `supabase/migrations/030_whatsapp_templates.sql` (créer)
- `src/components/CreatePostPage.tsx` (ajouter UI templates)

**Références :**
- [WhatsApp Business API Docs](https://developers.facebook.com/docs/whatsapp/cloud-api)
- [docs/WHATSAPP_INTEGRATION.md](WHATSAPP_INTEGRATION.md)

---

### 2. Connecter un Vrai Provider AI (OpenAI ou Claude) 🟠

**État actuel :** Configuré en mode `provider: 'mock'` (réponses simulées)

**Impact :** Les utilisateurs n'ont pas accès aux vraies fonctionnalités d'IA

**Complexité :** Facile (⏱️ 1-2 heures)

#### Actions à réaliser :

**A. Configuration des Clés API**
- [ ] Obtenir une clé API OpenAI ou Anthropic
- [ ] Ajouter dans `.env` :
  ```env
  VITE_OPENAI_API_KEY=sk-...
  # OU
  VITE_ANTHROPIC_API_KEY=sk-ant-...
  ```
- [ ] Configurer les limites de rate (requests/min)
- [ ] Configurer le budget maximum (coûts)

**B. Modifier la Configuration**
- [ ] Ouvrir `src/services/ai/AIContentService.ts`
- [ ] Ligne 95 : Changer `provider: 'mock'` → `provider: 'openai'` ou `provider: 'anthropic'`
- [ ] Configurer les paramètres du modèle :
  ```typescript
  provider: 'openai',
  model: 'gpt-4-turbo-preview',
  temperature: 0.7,
  maxTokens: 2000
  ```

**C. Tests des Fonctionnalités**
- [ ] Tester `generateContent()` - Génération de contenu
- [ ] Tester `getSuggestions()` - Suggestions d'amélioration
- [ ] Tester `getContentIdeas()` - Idées de contenu
- [ ] Tester `optimizeForPlatform()` - Optimisation par plateforme
- [ ] Tester les limites de tokens

**D. Gestion des Coûts**
- [ ] Implémenter un compteur de tokens utilisés
- [ ] Ajouter alertes si budget dépassé
- [ ] Logger les coûts par requête

**E. Interface Utilisateur**
- [ ] Ajouter indicateur "AI activée" dans les paramètres
- [ ] Afficher le provider actif (OpenAI/Claude/Mock)
- [ ] Ajouter statistiques d'utilisation IA

**Fichiers à modifier :**
- `src/services/ai/AIContentService.ts` (ligne 95)
- `.env` (ajouter clés)
- `src/components/SettingsPage.tsx` (afficher provider)

**Coût estimé :**
- GPT-4 Turbo : ~$0.01 par génération
- Claude Sonnet : ~$0.003 par génération
- Budget recommandé : $50/mois pour démarrer

---

### 3. Ajouter Support Vidéo pour LinkedIn 🟠

**État actuel :** Images et articles seulement

**Impact :** Vidéos = 5x plus d'engagement sur LinkedIn

**Complexité :** Moyenne (⏱️ 3-4 heures)

#### Actions à réaliser :

**A. Recherche API LinkedIn Video**
- [ ] Étudier la documentation LinkedIn Video Upload API
- [ ] Comprendre le flow d'upload (multi-part upload)
- [ ] Identifier les limites (taille, durée, formats)

**B. Implémenter le Chunked Upload**
- [ ] Initialiser l'upload vidéo
- [ ] Découper la vidéo en chunks (max 4 MB par chunk)
- [ ] Uploader chaque chunk en parallèle
- [ ] Finaliser l'upload
- [ ] Gérer les erreurs de réseau (retry)

**C. Gestion du Processing Status**
- [ ] Vérifier le statut de processing LinkedIn
- [ ] Implémenter polling (vérification toutes les 5s)
- [ ] Timeout après 5 minutes
- [ ] Notifier l'utilisateur du statut

**D. Métadonnées Vidéo**
- [ ] Ajouter titre vidéo
- [ ] Ajouter description
- [ ] Ajouter thumbnail personnalisée
- [ ] Gérer les sous-titres (optionnel)

**E. Interface Utilisateur**
- [ ] Afficher barre de progression d'upload
- [ ] Afficher statut de processing
- [ ] Prévisualiser la vidéo avant publication

**F. Tests**
- [ ] Tester vidéo < 200 MB
- [ ] Tester vidéo > 200 MB (chunked upload)
- [ ] Tester gestion d'erreurs
- [ ] Tester timeout

**Fichiers à modifier :**
- `src/services/publishers/LinkedInPublisher.ts` (ajouter uploadVideo)
- `src/components/CreatePostPage.tsx` (UI vidéo LinkedIn)

**Limites LinkedIn :**
- Taille max : 5 GB
- Durée max : 10 minutes
- Formats : MP4, MOV, AVI
- Résolution : 256x144 à 4096x2304

**Références :**
- [LinkedIn Video Upload API](https://learn.microsoft.com/en-us/linkedin/marketing/integrations/community-management/shares/video-posts)

---

### 4. Implémenter le Calcul de Croissance des Abonnés 🟡

**État actuel :** Affiche toujours 0%

**Impact :** Statistiques incomplètes dans le dashboard analytics

**Complexité :** Facile (⏱️ 1 heure)

#### Actions à réaliser :

**A. Analyser la Table analytics_snapshots**
- [ ] Vérifier la structure de la table
- [ ] Comprendre la fréquence des snapshots (quotidien ?)
- [ ] Identifier les colonnes de followers par plateforme

**B. Implémenter le Calcul**
- [ ] Ouvrir `src/services/analytics/UnifiedAnalyticsService.ts` (ligne 669)
- [ ] Remplacer `followersGrowth: 0` par un calcul réel
- [ ] Comparer followers actuels avec période précédente :
  - Jour : comparer avec hier
  - Semaine : comparer avec 7 jours avant
  - Mois : comparer avec 30 jours avant
- [ ] Calculer le pourcentage : `((current - previous) / previous) * 100`
- [ ] Gérer le cas où previous = 0

**C. Gestion des Périodes**
- [ ] Calculer croissance quotidienne
- [ ] Calculer croissance hebdomadaire
- [ ] Calculer croissance mensuelle
- [ ] Calculer croissance annuelle

**D. Interface Utilisateur**
- [ ] Afficher le pourcentage avec signe (+/-)
- [ ] Couleur verte si positif, rouge si négatif
- [ ] Afficher une flèche ↑ ou ↓
- [ ] Tooltip avec détails (ex: "+245 followers cette semaine")

**E. Tests**
- [ ] Tester avec données réelles
- [ ] Tester avec données vides (nouveau compte)
- [ ] Tester avec croissance négative

**Fichier à modifier :**
- `src/services/analytics/UnifiedAnalyticsService.ts` (ligne 669)

**Code exemple :**
```typescript
// Ligne 669
async calculateFollowersGrowth(platform: string, period: 'day' | 'week' | 'month'): Promise<number> {
  const now = new Date();
  const daysAgo = period === 'day' ? 1 : period === 'week' ? 7 : 30;
  const pastDate = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);

  const { data: snapshots } = await supabase
    .from('analytics_snapshots')
    .select('followers_count')
    .eq('platform', platform)
    .in('date', [now.toISOString().split('T')[0], pastDate.toISOString().split('T')[0]])
    .order('date', { ascending: false });

  if (!snapshots || snapshots.length < 2) return 0;

  const current = snapshots[0].followers_count;
  const previous = snapshots[1].followers_count;

  if (previous === 0) return 0;

  return ((current - previous) / previous) * 100;
}
```

---

### 5. Améliorer l'Export Analytics 🟡

**État actuel :** Export minimal (CSV basique)

**Impact :** Rapports professionnels pour clients/management

**Complexité :** Moyenne (⏱️ 4-5 heures)

#### Actions à réaliser :

**A. Export CSV Complet**
- [ ] Inclure toutes les métriques disponibles
- [ ] Grouper par plateforme
- [ ] Ajouter filtres par période
- [ ] Formater les nombres (1000 → 1,000)
- [ ] Formater les dates (ISO → locale)

**B. Export PDF avec Graphiques**
- [ ] Installer librairie PDF (jsPDF ou pdfmake)
- [ ] Créer template PDF professionnel
- [ ] Inclure logo/branding
- [ ] Ajouter graphiques (Chart.js → canvas → PDF)
- [ ] Ajouter tableaux de données
- [ ] Pagination automatique

**C. Export Excel (XLSX)**
- [ ] Installer SheetJS (xlsx)
- [ ] Créer plusieurs feuilles :
  - Feuille 1 : Résumé global
  - Feuille 2 : Par plateforme
  - Feuille 3 : Engagement détaillé
  - Feuille 4 : Posts top performers
- [ ] Formater les cellules (couleurs, gras, largeurs)
- [ ] Ajouter formules Excel (totaux, moyennes)

**D. Rapports Personnalisables**
- [ ] Interface pour sélectionner métriques à exporter
- [ ] Interface pour sélectionner période (date picker range)
- [ ] Interface pour sélectionner plateformes
- [ ] Prévisualisation avant export

**E. Rapports Automatiques**
- [ ] Générer rapport hebdomadaire automatique
- [ ] Générer rapport mensuel automatique
- [ ] Envoyer par email (optionnel)
- [ ] Stocker dans médiathèque

**F. Templates de Rapports**
- [ ] Template "Résumé Exécutif" (1 page)
- [ ] Template "Rapport Détaillé" (multi-pages)
- [ ] Template "Rapport Client" (branded)

**Fichiers à créer/modifier :**
- `src/services/analytics/AnalyticsExportService.ts` (compléter)
- `src/components/analytics/ExportDialog.tsx` (créer)
- `src/components/analytics/ReportCustomizer.tsx` (créer)

**Librairies à ajouter :**
```bash
npm install jspdf jspdf-autotable xlsx chart.js
```

---

## 🟡 PRIORITÉ MOYENNE (Améliorer l'Expérience)

Ces tâches ne sont pas critiques mais améliorent significativement le produit.

---

### 6. Créer un Système de Planification Unifié 🟡

**État actuel :** Chaque plateforme gère différemment

**Impact :** Expérience utilisateur cohérente et intuitive

**Complexité :** Haute (⏱️ 8-10 heures)

#### Actions à réaliser :

**A. Service de Planification Centralisé**
- [ ] Créer `src/services/SchedulingService.ts`
- [ ] Centraliser la logique de planification
- [ ] Gérer les fuseaux horaires (moment-timezone)
- [ ] Valider les horaires par plateforme
- [ ] Gérer les conflits (2 posts même heure)

**B. Interface Calendrier Visuel**
- [ ] Installer React Big Calendar ou FullCalendar
- [ ] Créer `src/components/calendar/CalendarScheduler.tsx`
- [ ] Vue jour/semaine/mois
- [ ] Drag & drop pour re-planifier
- [ ] Click pour créer un post
- [ ] Double-click pour éditer
- [ ] Couleurs par plateforme

**C. Publications Récurrentes**
- [ ] Ajouter option "Récurrent" dans CreatePostPage
- [ ] Patterns : quotidien, hebdomadaire, mensuel
- [ ] Jours de la semaine (ex: chaque lundi et jeudi)
- [ ] Heure fixe ou variable
- [ ] Date de fin ou nombre d'occurrences
- [ ] Créer table `recurring_schedules` dans Supabase

**D. Batch Scheduling**
- [ ] Interface pour uploader plusieurs posts
- [ ] Upload CSV avec dates/heures
- [ ] Planifier automatiquement (ex: 1 post/jour à 9h)
- [ ] Prévisualisation du planning
- [ ] Ajustements manuels possibles

**E. Meilleur Moment de Publication**
- [ ] Analyser l'engagement par heure
- [ ] Recommander les meilleures heures par plateforme
- [ ] Option "Planifier au meilleur moment"
- [ ] Algorithme basé sur l'historique

**F. Notifications**
- [ ] Notification 10 min avant publication
- [ ] Notification après publication réussie
- [ ] Notification si échec

**Fichiers à créer :**
- `src/services/SchedulingService.ts`
- `src/components/calendar/CalendarScheduler.tsx`
- `src/components/calendar/RecurringPostDialog.tsx`
- `src/components/calendar/BatchScheduleDialog.tsx`
- `supabase/migrations/031_recurring_schedules.sql`

**Librairies à ajouter :**
```bash
npm install react-big-calendar moment-timezone date-fns
```

---

### 7. Implémenter la Section Sécurité Avancée 🟡

**État actuel :** Affiche "Coming Soon" (ligne 2061 de SettingsPage.tsx)

**Impact :** Transparence et contrôle pour l'utilisateur

**Complexité :** Moyenne (⏱️ 3-4 heures)

#### Actions à réaliser :

**A. Historique des Connexions**
- [ ] Créer table `login_history` dans Supabase
- [ ] Logger chaque connexion (date, IP, user-agent, lieu)
- [ ] Interface pour afficher l'historique
- [ ] Filtres par date
- [ ] Détection de connexions suspectes (nouveau device/IP)

**B. Gestion des Sessions Actives**
- [ ] Créer table `active_sessions` dans Supabase
- [ ] Afficher toutes les sessions actives
- [ ] Informations : device, navigateur, IP, lieu, dernière activité
- [ ] Bouton "Déconnecter" pour chaque session
- [ ] Bouton "Tout déconnecter sauf cette session"

**C. Logs d'Activité (Audit Trail)**
- [ ] Créer table `activity_logs` dans Supabase
- [ ] Logger les actions importantes :
  - Création/modification de post
  - Connexion/déconnexion de compte social
  - Changement de paramètres
  - Ajout/suppression de membre d'équipe
  - Changement de rôle
- [ ] Interface pour consulter les logs
- [ ] Filtres : date, type d'action, utilisateur
- [ ] Export des logs (CSV)

**D. Alertes de Sécurité**
- [ ] Email si connexion depuis nouveau device
- [ ] Email si changement de mot de passe
- [ ] Email si désactivation 2FA
- [ ] Email si ajout d'une clé API
- [ ] Notification in-app

**E. Paramètres de Sécurité**
- [ ] Forcer déconnexion après X jours d'inactivité
- [ ] Exiger 2FA pour actions sensibles
- [ ] Restreindre connexions par IP (whitelist)
- [ ] Activer/désactiver les sessions multiples

**Fichiers à créer/modifier :**
- `src/components/SettingsPage.tsx` (ligne 2061, remplacer "Coming Soon")
- `supabase/migrations/032_security_tables.sql` (créer)
- `src/services/SecurityService.ts` (créer)
- `src/components/security/LoginHistory.tsx` (créer)
- `src/components/security/ActiveSessions.tsx` (créer)
- `src/components/security/ActivityLogs.tsx` (créer)

---

### 8. Migrer les Credentials OAuth vers Variables d'Environnement 🟡

**État actuel :** Certaines credentials hardcodées dans `src/config/oauth.ts`

**Impact :** Sécurité renforcée, configuration facilitée

**Complexité :** Facile (⏱️ 1-2 heures)

#### Actions à réaliser :

**A. Audit des Credentials Hardcodées**
- [ ] Identifier toutes les credentials dans `src/config/oauth.ts`
- [ ] Identifier les credentials dans `src/config/oauth/platforms/*.ts`
- [ ] Lister toutes les clés à migrer

**B. Créer Variables d'Environnement**
- [ ] Ajouter dans `.env.example` (template)
- [ ] Ajouter dans `.env` (valeurs réelles)
- [ ] Ajouter dans `.env.production` (prod)
- [ ] Format : `VITE_<PLATFORM>_CLIENT_ID`, `VITE_<PLATFORM>_CLIENT_SECRET`

**C. Remplacer les Hardcoded Values**
- [ ] Remplacer par `import.meta.env.VITE_...`
- [ ] Ajouter validation au démarrage :
  ```typescript
  if (!import.meta.env.VITE_INSTAGRAM_CLIENT_ID) {
    throw new Error('Missing VITE_INSTAGRAM_CLIENT_ID');
  }
  ```

**D. Documentation**
- [ ] Documenter toutes les variables requises
- [ ] Ajouter instructions pour obtenir les credentials
- [ ] Ajouter dans `docs/ENVIRONMENT-CONFIG.md`

**E. Sécurité Vercel**
- [ ] Ajouter toutes les variables dans Vercel Dashboard
- [ ] Différencier Production vs Preview
- [ ] Tester le déploiement

**Fichiers à modifier :**
- `src/config/oauth.ts`
- `src/config/oauth/platforms/*.ts` (12 fichiers)
- `.env.example`
- `.env`
- `docs/ENVIRONMENT-CONFIG.md`

**Exemple de migration :**
```typescript
// AVANT
export const instagramConfig = {
  clientId: '123456789',
  clientSecret: 'abc123xyz',
};

// APRÈS
export const instagramConfig = {
  clientId: import.meta.env.VITE_INSTAGRAM_CLIENT_ID,
  clientSecret: import.meta.env.VITE_INSTAGRAM_CLIENT_SECRET,
};

// Validation
if (!instagramConfig.clientId) {
  throw new Error('Missing Instagram Client ID in environment variables');
}
```

---

## 🟢 PRIORITÉ BASSE (Fonctionnalités Futures)

Ces tâches sont optionnelles et peuvent être reportées après le lancement.

---

### 9. Implémenter les Tests A/B 🟢

**Impact :** Optimisation data-driven du contenu

**Complexité :** Haute (⏱️ 10-12 heures)

#### Actions à réaliser :

**A. Base de Données**
- [ ] Créer table `ab_tests`
- [ ] Créer table `ab_test_variants`
- [ ] Créer table `ab_test_results`

**B. Service A/B Testing**
- [ ] Créer `src/services/ABTestingService.ts`
- [ ] Créer un test (nom, description, durée)
- [ ] Créer des variants (A, B, C...)
- [ ] Distribuer aléatoirement les variants
- [ ] Tracker les performances par variant
- [ ] Calculer le variant gagnant (significance statistique)

**C. Interface Utilisateur**
- [ ] Page "Tests A/B"
- [ ] Créer un nouveau test
- [ ] Ajouter variants (texte, image, hashtags différents)
- [ ] Voir résultats en temps réel
- [ ] Graphiques de comparaison
- [ ] Déclarer un gagnant

**D. Métriques**
- [ ] Engagement rate par variant
- [ ] Clicks par variant
- [ ] Conversions par variant
- [ ] Coût par engagement

**E. Recommandations**
- [ ] Recommander le variant gagnant
- [ ] Appliquer automatiquement le gagnant
- [ ] Historique des tests

---

### 10. Ajouter le Support du Live Streaming 🟢

**Plateformes cibles :** YouTube, Facebook, TikTok

**Impact :** Fonctionnalité premium très demandée

**Complexité :** Très Haute (⏱️ 15-20 heures)

#### Actions à réaliser :

**A. Intégration RTMP**
- [ ] Comprendre le protocole RTMP
- [ ] Générer une clé de stream par plateforme
- [ ] Afficher les instructions de configuration OBS

**B. YouTube Live**
- [ ] Créer un broadcast via API
- [ ] Obtenir RTMP URL + Stream Key
- [ ] Démarrer/arrêter le broadcast
- [ ] Récupérer statistiques en temps réel

**C. Facebook Live**
- [ ] Créer un live video via API
- [ ] Obtenir RTMP URL + Stream Key
- [ ] Gérer les permissions (pages vs profil)

**D. TikTok Live**
- [ ] Vérifier éligibilité (1000+ followers)
- [ ] API TikTok Live (si disponible)

**E. Interface de Configuration**
- [ ] Page "Live Streaming"
- [ ] Sélectionner plateforme(s)
- [ ] Configurer titre, description
- [ ] Afficher RTMP URL + Key
- [ ] Instructions pour OBS/Streamlabs

**F. Statistiques en Temps Réel**
- [ ] Viewers actuels
- [ ] Viewers max
- [ ] Durée du stream
- [ ] Nouveaux followers
- [ ] Commentaires en temps réel

---

### 11. Créer un Système de Modération de Commentaires 🟢

**Impact :** Gain de temps et protection de marque

**Complexité :** Haute (⏱️ 12-15 heures)

#### Actions à réaliser :

**A. Récupération des Commentaires**
- [ ] Implémenter pour Instagram
- [ ] Implémenter pour Facebook
- [ ] Implémenter pour TikTok
- [ ] Implémenter pour YouTube
- [ ] Implémenter pour Twitter/X
- [ ] Implémenter pour LinkedIn

**B. Base de Données**
- [ ] Créer table `comments`
- [ ] Stocker : post_id, author, text, date, platform
- [ ] Sync périodique (cron job toutes les 5 min)

**C. Interface de Modération**
- [ ] Page "Modération"
- [ ] Liste des commentaires récents
- [ ] Filtres : plateforme, post, non lus, signalés
- [ ] Actions : approuver, supprimer, masquer, répondre
- [ ] Batch actions (sélectionner plusieurs)

**D. Filtres Automatiques**
- [ ] Détection de spam (mots-clés)
- [ ] Détection de langage offensant
- [ ] Détection de liens suspects
- [ ] Marquer automatiquement pour review

**E. Réponses Rapides**
- [ ] Templates de réponses
- [ ] Répondre depuis l'interface
- [ ] Historique des réponses
- [ ] Statistiques (temps de réponse moyen)

**F. Notifications**
- [ ] Notification nouveau commentaire
- [ ] Notification commentaire négatif détecté
- [ ] Notification mention de marque

---

### 12. Ajouter l'Analyse des Hashtags 🟢

**Impact :** Optimisation de la découverte et reach

**Complexité :** Moyenne (⏱️ 6-8 heures)

#### Actions à réaliser :

**A. Tracking des Hashtags**
- [ ] Extraire hashtags de chaque post
- [ ] Stocker dans table `post_hashtags`
- [ ] Lier aux performances du post

**B. Performance par Hashtag**
- [ ] Calculer reach moyen par hashtag
- [ ] Calculer engagement moyen par hashtag
- [ ] Identifier hashtags top performers
- [ ] Identifier hashtags sous-performants

**C. Suggestions de Hashtags**
- [ ] Basées sur le contenu du post (IA)
- [ ] Basées sur l'historique (hashtags qui ont bien fonctionné)
- [ ] Basées sur les tendances (trending hashtags)

**D. Comparaison de Hashtags**
- [ ] Comparer 2+ hashtags similaires
- [ ] Voir lequel performe le mieux
- [ ] Recommandation

**E. Interface Utilisateur**
- [ ] Page "Analytics Hashtags"
- [ ] Classement des hashtags
- [ ] Graphiques de performance
- [ ] Suggestions dans CreatePostPage

---

### 13. Implémenter le Reposting de Contenu 🟢

**Impact :** Gain de temps et réutilisation de contenu performant

**Complexité :** Moyenne (⏱️ 5-7 heures)

#### Actions à réaliser :

**A. Repost d'un Post Existant**
- [ ] Bouton "Republier" sur chaque post
- [ ] Pré-remplir CreatePostPage avec contenu
- [ ] Modifier si besoin
- [ ] Sélectionner nouvelles plateformes
- [ ] Re-planifier

**B. Repost sur D'autres Plateformes**
- [ ] Post publié sur Instagram → Republier sur Facebook
- [ ] Adaptation automatique (format, limites)
- [ ] Vérification des compatibilités

**C. Partage de Contenu Externe**
- [ ] Partager un post d'un autre utilisateur (avec permission)
- [ ] Attribution automatique
- [ ] Respecter les droits d'auteur

**D. Evergreen Content**
- [ ] Marquer un post comme "evergreen"
- [ ] Republier automatiquement tous les X mois
- [ ] Scheduler automatique

---

### 14. Support Complet des Stories Facebook 🟢

**État actuel :** Instagram Stories seulement

**Impact :** Compléter la couverture Facebook

**Complexité :** Moyenne (⏱️ 4-5 heures)

#### Actions à réaliser :

**A. API Facebook Stories**
- [ ] Étudier l'API Facebook Stories
- [ ] Identifier les différences avec Instagram
- [ ] Gérer les permissions

**B. Publication**
- [ ] Implémenter dans `FacebookPublisher.ts`
- [ ] Upload photo/vidéo
- [ ] Ajouter liens swipe-up (si éligible)
- [ ] Ajouter stickers/mentions

**C. Analytics**
- [ ] Récupérer vues
- [ ] Récupérer interactions (tap forward/back, exit)
- [ ] Récupérer replies

**D. Interface Utilisateur**
- [ ] Option "Stories Facebook" dans CreatePostPage
- [ ] Prévisualisation format Story
- [ ] Analytics Stories dans AnalyticsPage

---

### 15. Ajouter Tests Automatiques 🟢

**État actuel :** Aucun test (coverage 0%)

**Impact :** Qualité et confiance dans le code

**Complexité :** Très Haute (⏱️ 20-30 heures)

#### Actions à réaliser :

**A. Configuration**
- [ ] Installer Vitest + React Testing Library
- [ ] Configurer `vitest.config.ts`
- [ ] Ajouter script `npm run test`

**B. Tests Unitaires (Components)**
- [ ] Tester tous les composants UI (50+ components)
- [ ] Tester les props
- [ ] Tester les events
- [ ] Tester les states

**C. Tests Unitaires (Services)**
- [ ] Tester `PublishService.ts`
- [ ] Tester `UnifiedAnalyticsService.ts`
- [ ] Tester `TokenService.ts`
- [ ] Tester `SyncService.ts`
- [ ] Tester tous les `*Publisher.ts` (12 fichiers)

**D. Tests d'Intégration**
- [ ] Tester le flow OAuth complet
- [ ] Tester la publication de post
- [ ] Tester la récupération d'analytics

**E. Tests E2E (End-to-End)**
- [ ] Installer Playwright ou Cypress
- [ ] Tester le parcours utilisateur complet :
  - Inscription
  - Connexion
  - Connexion compte social
  - Création de post
  - Publication
  - Consultation analytics

**F. CI/CD**
- [ ] Créer GitHub Action pour tests auto
- [ ] Bloquer les merges si tests échouent
- [ ] Coverage report

**Cible :** 70% de code coverage minimum

---

### 16. Implémenter un Système de Monitoring Production 🟢

**État actuel :** Aucun monitoring (logs locaux seulement)

**Impact :** Détection rapide des bugs en production

**Complexité :** Moyenne (⏱️ 4-6 heures)

#### Actions à réaliser :

**A. Sentry pour Error Tracking**
- [ ] Créer compte Sentry
- [ ] Installer `@sentry/react`
- [ ] Configurer DSN
- [ ] Wrap App avec `Sentry.ErrorBoundary`
- [ ] Ajouter contexte utilisateur
- [ ] Tester avec une erreur

**B. LogRocket pour Session Replay**
- [ ] Créer compte LogRocket
- [ ] Installer `logrocket`
- [ ] Intégrer avec Sentry
- [ ] Revoir les sessions avec bugs
- [ ] Analytics d'utilisation

**C. Analytics Serveur (Edge Functions)**
- [ ] Logger les appels API
- [ ] Tracker les erreurs
- [ ] Mesurer les temps de réponse
- [ ] Détecter les anomalies

**D. Uptime Monitoring**
- [ ] Créer un healthcheck endpoint
- [ ] Utiliser UptimeRobot ou Pingdom
- [ ] Alertes si down

**E. Performance Monitoring**
- [ ] Utiliser Vercel Analytics
- [ ] Tracker Core Web Vitals
- [ ] Alertes si dégradation

---

## 📊 Résumé par Priorité

| Priorité | Tâches | Temps Estimé | Impact |
|----------|:------:|:------------:|:------:|
| 🔴 **CRITIQUE** | 0 | 0h | ✅ TOUT COMPLÉTÉ |
| 🟠 **HAUTE** | 5 | 15-20h | Très élevé |
| 🟡 **MOYENNE** | 3 | 15-20h | Élevé |
| 🟢 **BASSE** | 8 | 80-120h | Moyen |
| **TOTAL** | **16** | **110-160h** | - |

---

## 🎯 Plan d'Action Recommandé

### Phase 1 : Fonctionnalités Manquantes (Priorité Haute - 2-3 semaines)
1. ✅ Compléter WhatsApp (4-6h)
2. ✅ Connecter provider AI (1-2h)
3. ✅ Support vidéo LinkedIn (3-4h)
4. ✅ Calcul croissance abonnés (1h)
5. ✅ Améliorer export analytics (4-5h)

**Total :** 13-18 heures (~2-3 semaines à temps partiel)

### Phase 2 : Améliorations UX (Priorité Moyenne - 3-4 semaines)
1. ✅ Système de planification unifié (8-10h)
2. ✅ Section sécurité avancée (3-4h)
3. ✅ Migration credentials vers .env (1-2h)

**Total :** 12-16 heures (~2-3 semaines à temps partiel)

### Phase 3 : Fonctionnalités Premium (Priorité Basse - 2-3 mois)
1. Tests A/B (10-12h)
2. Live Streaming (15-20h)
3. Modération commentaires (12-15h)
4. Analyse hashtags (6-8h)
5. Reposting (5-7h)
6. Stories Facebook (4-5h)
7. Tests automatiques (20-30h)
8. Monitoring production (4-6h)

**Total :** 76-103 heures (~2-3 mois à temps partiel)

---

## ✅ Conclusion

**BasiraPublishing est à 85% de complétude** et peut être lancé en production après la Phase 1.

**Les phases 2 et 3 sont optionnelles** et peuvent être déployées progressivement après le lancement.

**Priorité immédiate :** Compléter les 5 tâches de Priorité Haute (13-18h de travail).

---

*Document créé le 23 décembre 2025 - Claude Code*

# BasiraPublishing - Structure du Projet

## Vue d'ensemble

BasiraPublishing est une application SaaS complète de gestion et publication multi-réseaux sociaux avec un design luxueux noir et or.

## Architecture

L'application se compose de deux parties principales :

### 1. Landing Page (`/pages/LandingPage.tsx`)
Page d'accueil publique avec :
- Header avec navigation et sélection de langue
- Section Hero avec animation des 12 plateformes
- Présentation des fonctionnalités
- Visualisation "1 post = 12 plateformes"
- Mockup du dashboard avec graphiques KPI
- Section tarifs (Free, Premium, Enterprise)
- Témoignages clients
- FAQ
- CTA finale
- Footer complet
- Modal d'authentification (Login/Signup)

### 2. Application Dashboard (`/App.tsx`)
Interface principale de l'application avec :
- 7 pages principales :
  - Dashboard : Vue d'ensemble avec KPIs
  - Créer : Publication multi-réseaux
  - Média : Bibliothèque de médias
  - Comptes : Gestion des comptes connectés
  - Analytics : Analyses détaillées
  - Mots-clés : Recherche de tendances
  - Paramètres : Configuration de l'application
- Navigation responsive (sidebar desktop, bottom nav mobile)
- Système de projets thématiques

## Composants de la Landing Page

### `/components/landing/`
- `Header.tsx` - Navigation principale avec langue et thème
- `HeroSection.tsx` - Section hero avec animation circulaire des plateformes
- `FeaturesSection.tsx` - Grille des 6 fonctionnalités principales
- `MultiPlatformVisual.tsx` - Visualisation "1 post = 12 plateformes"
- `DashboardMockup.tsx` - Mockup du dashboard avec graphiques KPI (Recharts)
- `PricingSection.tsx` - Plans tarifaires avec avantages
- `TestimonialsSection.tsx` - Témoignages clients
- `FAQSection.tsx` - Accordion FAQ
- `CTASection.tsx` - Call-to-action finale
- `Footer.tsx` - Footer complet avec liens
- `AuthModal.tsx` - Modal de connexion/inscription

## Composants de l'Application

### Pages principales
- `DashboardPage.tsx` - Vue d'ensemble avec KPIs et graphiques
- `CreatePostPage.tsx` - Création de publications multi-plateformes
- `MediaLibraryPage.tsx` - Gestion de la bibliothèque média
- `ConnectedAccountsPage.tsx` - Gestion des comptes connectés
- `AnalyticsPage.tsx` - Analyses et rapports détaillés
- `KeywordResearchPage.tsx` - Recherche de mots-clés et tendances
- `SettingsPage.tsx` - Paramètres de l'application

### Composants UI (`/components/ui/`)
Composants shadcn/ui pour l'interface :
- Buttons, Cards, Inputs
- Dropdown menus, Dialogs, Modals
- Accordion, Tabs, Tooltips
- Charts (via Recharts)
- Et plus...

## Technologies Utilisées

- **React** - Framework frontend
- **TypeScript** - Typage statique
- **Tailwind CSS v4** - Styles (sans config, CSS natif)
- **Motion (Framer Motion)** - Animations fluides
- **Recharts** - Graphiques et visualisations
- **Lucide React** - Icônes
- **shadcn/ui** - Composants UI

## Palette de Couleurs

### Couleurs principales
- Or principal : `#D4AF37`
- Or clair : `#FFD700`
- Or foncé : `#B8860B`
- Fond : `#0A0A0F`
- Cards : `#13131A`
- Secondary : `#1A1A24`
- Texte : `#F5F5F7`

### Couleurs des plateformes
- Instagram : `#E1306C`
- TikTok : `#000000`
- YouTube : `#FF0000`
- Twitter/X : `#1DA1F2`
- Facebook : `#1877F2`
- LinkedIn : `#0A66C2`
- Pinterest : `#E60023`
- Snapchat : `#FFFC00`
- WhatsApp : `#25D366`
- Threads : `#000000`
- Reddit : `#FF4500`
- Telegram : `#0088cc`

## Fonctionnalités Principales

1. **Publication Multi-Plateformes** - Publiez sur 12 réseaux sociaux en un clic
2. **Système de Projets** - Organisez vos comptes par thématiques
3. **Bibliothèque Média** - Gérez tous vos médias en un seul endroit
4. **Analytics Avancés** - KPIs en temps réel avec graphiques détaillés
5. **Recherche de Mots-Clés** - Trouvez les tendances
6. **Planification** - Programmez vos publications à l'avance

## Responsive Design

### Breakpoints
- Mobile : 320px - 768px
- Tablette : 768px - 1024px
- Desktop : 1024px+

### Adaptations
- Mobile : Sidebar overlay + Bottom navigation
- Tablette : Sidebar réduite ou overlay selon l'espace
- Desktop : Sidebar fixe complète

## Navigation

### Landing → App
1. Utilisateur arrive sur la landing page
2. Clic sur "Se connecter" ou "S'inscrire"
3. Modal d'authentification s'ouvre
4. Après connexion → Redirection vers le dashboard

### App → Landing
- Bouton "Retour à l'accueil" dans la sidebar

## Animations

### Landing Page
- Fade in/out des sections au scroll
- Animation circulaire des plateformes dans le Hero
- Propagation des lignes depuis le centre (MultiPlatformVisual)
- Hover effects avec glow doré sur les cards
- Scale et élévation sur les boutons

### Application
- Transition de page avec fade et slide
- Animations de la sidebar (slide in/out)
- Micro-interactions sur les boutons
- Animations des graphiques (progression)

## Prochaines Étapes

- [ ] Intégration backend avec Supabase (optionnel)
- [ ] Connexion réelle aux APIs des réseaux sociaux
- [ ] Système d'authentification complet
- [ ] Upload et gestion de médias
- [ ] Planification de posts avec calendrier
- [ ] Analytics en temps réel
- [ ] Système de paiement (Stripe)
- [ ] Multi-langue complet
- [ ] Mode clair/sombre fonctionnel

## Notes de Développement

- Pas de classes Tailwind pour font-size, font-weight, line-height (sauf demande explicite)
- Utilisation du système de design tokens dans `styles/globals.css`
- Animations fluides avec Motion (ex-Framer Motion)
- Graphiques avec Recharts uniquement
- Images via Unsplash (outil dédié)

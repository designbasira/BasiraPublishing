# Référence des Composants

> Version 1.0 | Dernière mise à jour : 2025-11-19

## Vue d'Ensemble

BasiraPublishing utilise une bibliothèque de composants basée sur **Radix UI** et **shadcn/ui**, avec 49 composants UI de base et des composants métier personnalisés.

---

## Structure des Composants

```
src/components/
├── ui/              # 49 composants shadcn/radix
├── landing/         # Composants de la landing page
├── figma/           # Composants Figma
└── [métier]         # Composants métier (pages, layouts)
```

---

## Composants UI (shadcn/radix)

### Composants de Base

| Composant | Fichier | Description |
|-----------|---------|-------------|
| Button | `ui/button.tsx` | Bouton avec variantes |
| Input | `ui/input.tsx` | Champ de saisie |
| Textarea | `ui/textarea.tsx` | Zone de texte |
| Label | `ui/label.tsx` | Label de formulaire |
| Checkbox | `ui/checkbox.tsx` | Case à cocher |
| Radio Group | `ui/radio-group.tsx` | Groupe de boutons radio |
| Switch | `ui/switch.tsx` | Interrupteur on/off |
| Slider | `ui/slider.tsx` | Curseur |
| Select | `ui/select.tsx` | Menu déroulant |

### Navigation

| Composant | Fichier | Description |
|-----------|---------|-------------|
| Navigation Menu | `ui/navigation-menu.tsx` | Menu de navigation |
| Menubar | `ui/menubar.tsx` | Barre de menu |
| Breadcrumb | `ui/breadcrumb.tsx` | Fil d'Ariane |
| Tabs | `ui/tabs.tsx` | Onglets |
| Pagination | `ui/pagination.tsx` | Pagination |
| Sidebar | `ui/sidebar.tsx` | Barre latérale |

### Feedback

| Composant | Fichier | Description |
|-----------|---------|-------------|
| Alert | `ui/alert.tsx` | Message d'alerte |
| Alert Dialog | `ui/alert-dialog.tsx` | Dialogue d'alerte |
| Toast | `ui/toast.tsx` | Notification temporaire |
| Sonner | `ui/sonner.tsx` | Système de toasts avancé |
| Progress | `ui/progress.tsx` | Barre de progression |
| Skeleton | `ui/skeleton.tsx` | Placeholder de chargement |

### Overlays

| Composant | Fichier | Description |
|-----------|---------|-------------|
| Dialog | `ui/dialog.tsx` | Fenêtre modale |
| Drawer | `ui/drawer.tsx` | Tiroir latéral |
| Sheet | `ui/sheet.tsx` | Panneau coulissant |
| Popover | `ui/popover.tsx` | Popup contextuel |
| Tooltip | `ui/tooltip.tsx` | Infobulle |
| Hover Card | `ui/hover-card.tsx` | Carte au survol |
| Context Menu | `ui/context-menu.tsx` | Menu contextuel |
| Dropdown Menu | `ui/dropdown-menu.tsx` | Menu déroulant |

### Layout

| Composant | Fichier | Description |
|-----------|---------|-------------|
| Card | `ui/card.tsx` | Carte conteneur |
| Separator | `ui/separator.tsx` | Séparateur |
| Scroll Area | `ui/scroll-area.tsx` | Zone scrollable |
| Resizable | `ui/resizable.tsx` | Panneaux redimensionnables |
| Aspect Ratio | `ui/aspect-ratio.tsx` | Ratio d'aspect |
| Collapsible | `ui/collapsible.tsx` | Section pliable |
| Accordion | `ui/accordion.tsx` | Accordéon |

### Data Display

| Composant | Fichier | Description |
|-----------|---------|-------------|
| Table | `ui/table.tsx` | Tableau de données |
| Badge | `ui/badge.tsx` | Badge/étiquette |
| Avatar | `ui/avatar.tsx` | Avatar utilisateur |
| Calendar | `ui/calendar.tsx` | Calendrier |
| Chart | `ui/chart.tsx` | Graphiques |
| Carousel | `ui/carousel.tsx` | Carrousel d'images |

### Formulaires

| Composant | Fichier | Description |
|-----------|---------|-------------|
| Form | `ui/form.tsx` | Formulaire avec validation |
| Input OTP | `ui/input-otp.tsx` | Saisie de code OTP |
| Command | `ui/command.tsx` | Palette de commandes |
| Toggle | `ui/toggle.tsx` | Bouton toggle |
| Toggle Group | `ui/toggle-group.tsx` | Groupe de toggles |

### Utilitaires

| Fichier | Description |
|---------|-------------|
| `ui/utils.ts` | Utilitaire `cn()` pour fusionner les classes |
| `ui/use-mobile.ts` | Hook pour détecter mobile |

---

## Composants Landing Page

Situés dans `src/components/landing/` :

| Composant | Description |
|-----------|-------------|
| `Header.tsx` | En-tête avec navigation |
| `HeroSection.tsx` | Section hero principale |
| `FeaturesSection.tsx` | Section fonctionnalités |
| `MultiPlatformVisual.tsx` | Visuel multi-plateformes |
| `DashboardMockup.tsx` | Mockup du dashboard |
| `PricingSection.tsx` | Section tarification |
| `TestimonialsSection.tsx` | Témoignages |
| `FAQSection.tsx` | FAQ |
| `CTASection.tsx` | Call to action |
| `Footer.tsx` | Pied de page |
| `AuthModal.tsx` | Modal d'authentification |

---

## Composants Métier

### Layout et Navigation

| Composant | Fichier | Description |
|-----------|---------|-------------|
| DashboardLayout | `components/DashboardLayout.tsx` | Layout principal du dashboard |
| ProtectedRoute | `components/ProtectedRoute.tsx` | Route protégée (auth) |
| ScrollToTop | `components/ScrollToTop.tsx` | Retour en haut de page |

### Pages Dashboard

| Composant | Fichier | Description |
|-----------|---------|-------------|
| DashboardPage | `components/DashboardPage.tsx` | Page d'accueil dashboard |
| CreatePostPage | `components/CreatePostPage.tsx` | Création de publication |
| MediaLibraryPage | `components/MediaLibraryPage.tsx` | Bibliothèque média |
| ConnectedAccountsPage | `components/ConnectedAccountsPage.tsx` | Gestion comptes |
| AnalyticsPage | `components/AnalyticsPage.tsx` | Analytics |
| KeywordResearchPage | `components/KeywordResearchPage.tsx` | Recherche mots-clés |
| SettingsPage | `components/SettingsPage.tsx` | Paramètres |

### Projets

| Composant | Fichier | Description |
|-----------|---------|-------------|
| ProjectSelector | `components/ProjectSelector.tsx` | Sélecteur de projet |
| ProjectManager | `components/ProjectManager.tsx` | Gestionnaire de projets |

### Auth et OAuth

| Composant | Fichier | Description |
|-----------|---------|-------------|
| OAuthCallback | `components/OAuthCallback.tsx` | Callback OAuth |

### Médias

| Composant | Fichier | Description |
|-----------|---------|-------------|
| MediaSelector | `components/MediaSelector.tsx` | Sélecteur de médias |

### Légal et Cookies

| Composant | Fichier | Description |
|-----------|---------|-------------|
| CookieConsentBanner | `components/CookieConsentBanner.tsx` | Banner cookies |
| PrivacyPolicyPage | `components/PrivacyPolicyPage.tsx` | (legacy) |
| TermsOfServicePage | `components/TermsOfServicePage.tsx` | (legacy) |
| DataDeletionPage | `components/DataDeletionPage.tsx` | Suppression données |

### Internationalisation

| Composant | Fichier | Description |
|-----------|---------|-------------|
| LanguageSelector | `components/LanguageSelector.tsx` | Sélecteur de langue |

---

## Pages

Situées dans `src/pages/` :

### Pages Principales

| Page | Fichier | Route |
|------|---------|-------|
| LandingPage | `pages/LandingPage.tsx` | `/` |
| RoadmapPage | `pages/RoadmapPage.tsx` | `/roadmap` |
| ChangelogPage | `pages/ChangelogPage.tsx` | `/changelog` |
| DocumentationPage | `pages/DocumentationPage.tsx` | `/documentation` |
| GuidesPage | `pages/GuidesPage.tsx` | `/guides` |
| APIPage | `pages/APIPage.tsx` | `/api` |
| DataDeletionCallbackPage | `pages/DataDeletionCallbackPage.tsx` | `/data-deletion` |

### Pages Légales

| Page | Fichier | Route |
|------|---------|-------|
| PrivacyPolicyPage | `pages/legal/PrivacyPolicyPage.tsx` | `/privacy-policy` |
| TermsOfServicePage | `pages/legal/TermsOfServicePage.tsx` | `/terms-of-service` |
| CookiePolicyPage | `pages/legal/CookiePolicyPage.tsx` | `/cookies` |
| DataDeletionInstructionsPage | `pages/legal/DataDeletionInstructionsPage.tsx` | `/data-deletion-instructions` |
| SupportPage | `pages/legal/SupportPage.tsx` | `/support` |
| AboutPage | `pages/legal/AboutPage.tsx` | `/about` |

---

## Patterns d'Utilisation

### Import des Composants UI

```tsx
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
```

### Utilitaire `cn()`

Fusionner les classes CSS avec tailwind-merge :

```tsx
import { cn } from "@/components/ui/utils";

<div className={cn(
  "base-class",
  isActive && "active-class",
  className
)} />
```

### Internationalisation

```tsx
import { useTranslation } from 'react-i18next';

function MyComponent() {
  const { t } = useTranslation();
  return <h1>{t('page.title')}</h1>;
}
```

### Protection de Route

```tsx
import { ProtectedRoute } from "@/components/ProtectedRoute";

<Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <DashboardLayout />
    </ProtectedRoute>
  }
/>
```

---

## Figma

### ImageWithFallback

Composant pour afficher des images avec fallback :

```tsx
import { ImageWithFallback } from "@/components/figma/ImageWithFallback";

<ImageWithFallback
  src="/image.jpg"
  alt="Description"
  fallback="/placeholder.jpg"
/>
```

---

## Thème et Styling

### Couleurs Principales

| Variable | Valeur | Usage |
|----------|--------|-------|
| `--background` | Noir | Fond principal |
| `--foreground` | Blanc | Texte principal |
| `--gold` | #D4AF37 | Accent principal |
| `--border` | Gris | Bordures |
| `--muted` | Gris clair | Texte secondaire |

### Classes Tailwind Communes

```tsx
// Fond
"bg-background"
"bg-card"
"bg-muted"

// Texte
"text-foreground"
"text-muted-foreground"
"text-gold"

// Bordures
"border-border"
"border-gold"
```

---

## Bonnes Pratiques

1. **Toujours utiliser les composants UI** plutôt que du HTML natif
2. **Utiliser `cn()`** pour combiner les classes
3. **Préférer les traductions i18n** aux textes en dur
4. **Lazy loading** pour les composants lourds
5. **Accessibilité** : utiliser les props ARIA des composants Radix

---

## Voir Aussi

- [INTERNATIONALIZATION.md](./INTERNATIONALIZATION.md) - Système i18n
- [FEATURES.md](./FEATURES.md) - Liste des fonctionnalités
- [CODE-STANDARDS.md](./CODE-STANDARDS.md) - Standards de code

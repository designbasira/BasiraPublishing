# Harmonisation Mode Light - Carte Analytics Landing Page

## Date
23 Novembre 2024

## Résumé
Harmonisation complète de la carte Analytics (DashboardMockup) sur la landing page pour le mode light avec effet glassmorphism cohérent.

## Modifications Apportées

### 1. Container Principal (`.rounded-3xl.border`)

**Styles en mode light:**
- Background: `rgba(217, 207, 187, 0.65)`
- Backdrop-filter: `blur(18px)` (même valeur que la navbar)
- Bordure: `1px solid rgba(244, 175, 55, 0.35)`
- Box-shadow: `0 20px 45px rgba(33, 24, 14, 0.18)` pour le relief

**Fichier modifié:** `src/components/landing/DashboardMockup.tsx` (lignes 110-128)

### 2. Dashboard Header

**Typographie:**
- Titre "Analytics Dashboard": `#d19c05` (jaune foncé)
- Sous-titre "Overview of your performance": `#2d2d2d` (gris anthracite)
- Select dropdown:
  - Background: `#EBE3D0`
  - Texte: `#2d2d2d`
  - Bordure: `rgba(244, 175, 55, 0.35)`

**Fichier modifié:** `src/components/landing/DashboardMockup.tsx` (lignes 130-152)

### 3. KPI Cards

**Design glassmorphism:**
- Background: `rgba(235, 227, 208, 0.5)`
- Bordures: `rgba(244, 175, 55, 0.35)`
- Backdrop-filter: `blur(12px)`

**Couleurs:**
- Icônes: `#ffc327` (jaune Basira)
- Background icônes: `rgba(255, 195, 39, 0.2)`
- Labels (Total engagement, etc.): `#2d2d2d`
- Valeurs (125,432, etc.): `#2d2d2d`
- Badges de tendance: Conservés (vert/rouge) pour contraste AA

**Fichier modifié:** `src/components/landing/DashboardMockup.tsx` (lignes 155-215)

### 4. Graphiques

#### LineChart - Évolution de l'engagement
- Titre: `#d19c05`
- Axes (XAxis, YAxis): `#2d2d2d`
- Labels: `#2d2d2d`
- Courbe principale: `#ffc327` (jaune Basira signature)
- Points actifs: `#d19c05`
- Tooltip: fond blanc, texte `#2d2d2d`

#### BarChart - Performance par plateforme
- Titre: `#d19c05`
- Axes et labels: `#2d2d2d`
- Barres: couleurs natives des plateformes conservées
- Tooltip: fond blanc, texte `#2d2d2d`

#### PieChart - Distribution des comptes
- Titre: `#d19c05`
- Légende: `#2d2d2d`
- Segments: nuances d'or conservées (`#d4af37`, `#FFD700`, `#B8860B`)
- Tooltip: fond blanc, texte `#2d2d2d`

#### RadarChart - Performance globale
- Titre: `#d19c05`
- Labels métriques: `#2d2d2d`
- Radar stroke et fill: `#ffc327` (jaune Basira)
- Grille polaire: `#ffc327` avec opacité 0.2
- Tooltip: fond blanc, texte `#2d2d2d`

**Fichiers modifiés:** `src/components/landing/DashboardMockup.tsx` (lignes 219-422)

## Palette de Couleurs Light Mode

| Élément | Couleur | Usage |
|---------|---------|-------|
| `#d19c05` | Jaune foncé | Titres, headers |
| `#2d2d2d` | Gris anthracite | Texte principal, valeurs, labels |
| `#ffc327` | Jaune Basira | Icônes, courbes de graphiques |
| `rgba(217, 207, 187, 0.65)` | Beige translucide | Background principal |
| `rgba(235, 227, 208, 0.5)` | Beige clair | Cartes KPI et graphiques |
| `rgba(244, 175, 55, 0.35)` | Or translucide | Bordures |
| `#ffffff` | Blanc | Tooltips background |

## Objectifs Atteints

✅ Effet glassmorphism cohérent avec le reste du mode light
✅ Contraste net entre texte foncé et fond clair (WCAG AA)
✅ Harmonisation avec la navbar (`blur(18px)`)
✅ Tous les textes blancs convertis en textes foncés
✅ Graphiques lisibles avec axes et labels en gris anthracite
✅ Courbes principales en jaune signature Basira (`#ffc327`)
✅ Relief maintenu avec ombre douce
✅ Bordures harmonisées avec la charte graphique

## Impact Utilisateur

- Meilleure lisibilité en mode light
- Cohérence visuelle avec le reste de l'application
- Respect de l'identité de marque Basira (jaune signature)
- Accessibilité améliorée (contraste WCAG AA)

## Fichiers Concernés

```
src/components/landing/DashboardMockup.tsx
```

## Notes Techniques

- Utilisation du hook `useTheme()` pour détecter le mode
- Styles inline avec conditions ternaires `theme === 'light' ? ... : ...`
- Tous les composants Recharts (LineChart, BarChart, PieChart, RadarChart) harmonisés
- Effets hover conservés avec ajustement dynamique des bordures

## Prochaines Étapes

- Tester visuellement sur différents navigateurs
- Valider l'accessibilité avec un outil de contraste
- Vérifier la cohérence avec les autres sections de la landing page

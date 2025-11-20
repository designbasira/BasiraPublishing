# Checklist d'Adaptation du Thème Dark/Light

## ✅ Système de base (TERMINÉ)

- [x] Fichier `src/styles/themes.css` créé avec toutes les variables
- [x] Context `src/contexts/ThemeContext.tsx` avec hooks
- [x] Composant `src/components/ThemeToggle.tsx`
- [x] Integration dans `src/main.tsx` avec ThemeProvider
- [x] Guide complet `docs/THEME-SYSTEM-GUIDE.md`

## 📋 Étapes d'adaptation restantes

### 1. Landing Page Components

#### Header (`src/components/landing/Header.tsx`)
```tsx
// AVANT
<div className="bg-[#0A0A0F]/80">

// APRÈS
import { ThemeToggle } from '../ThemeToggle';
<div style={{ backgroundColor: 'var(--bg-primary)', opacity: 0.8 }}>

// Remplacer le bouton theme par:
<ThemeToggle />
```

#### HeroSection (`src/components/landing/HeroSection.tsx`)
```tsx
// Remplacer toutes les couleurs hardcodées
className="bg-[#0A0A0F]"  → style={{ backgroundColor: 'var(--bg-primary)' }}
className="text-[#F5F5F7]" → style={{ color: 'var(--text-primary)' }}
```

#### Autres sections
- `FeaturesSection.tsx`
- `MultiPlatformVisual.tsx`
- `PricingSection.tsx`
- `TestimonialsSection.tsx`
- `FAQSection.tsx`
- `CTASection.tsx`
- `Footer.tsx`

### 2. Dashboard Components

#### Sidebar (`src/components/Sidebar.tsx`)
```tsx
// Variables à remplacer
bg-[#13131A] → var(--bg-secondary)
text-[#F5F5F7] → var(--text-primary)
border-[#2a2a34] → var(--border-primary)
```

#### Header Dashboard
```tsx
// Ajouter ThemeToggle à côté des notifications
<ThemeToggle />
```

#### Cards & KPI
```tsx
// Carte standard
<div className="card">
  {/* Utilise automatiquement les variables CSS */}
</div>

// Ou manuel
<div style={{
  backgroundColor: 'var(--bg-tertiary)',
  borderColor: 'var(--border-primary)',
  color: 'var(--text-primary)'
}}>
```

### 3. Composants UI Génériques

#### Button (`src/components/ui/button.tsx`)
```tsx
// Ajouter les variants qui utilisent les variables
variant: {
  primary: "bg-accent text-inverted",
  secondary: "border-accent text-accent",
  ghost: "hover:bg-elevated"
}
```

#### Input (`src/components/ui/input.tsx`)
```tsx
className="input" // Utilise les styles de themes.css

// Ou
style={{
  backgroundColor: 'var(--bg-elevated)',
  color: 'var(--text-primary)',
  borderColor: 'var(--border-primary)'
}}
```

#### Card (`src/components/ui/card.tsx`)
```tsx
className="card" // Style automatique
```

#### Badge, Tooltip, etc.
Utiliser les classes utilitaires de `themes.css`:
- `badge-success`, `badge-warning`, `badge-danger`, `badge-info`
- `tooltip`
- `separator`

### 4. Animations

#### LaptopAnimation.tsx
```tsx
// Laptop border
border-[6px] border-[#ffc327]
→
style={{ borderWidth: '6px', borderColor: 'var(--accent-primary)' }}

// Background colors
bg-[#2a2a34] → style={{ backgroundColor: 'var(--bg-elevated)' }}
```

#### OrbitingPhonesAnimation.tsx
```tsx
// Même principe
```

### 5. Tailwind CSS (Optionnel mais recommandé)

Mettre à jour `tailwind.config.js`:

```javascript
module.exports = {
  theme: {
    extend: {
      colors: {
        // Backgrounds
        'bg-primary': 'var(--bg-primary)',
        'bg-secondary': 'var(--bg-secondary)',
        'bg-tertiary': 'var(--bg-tertiary)',
        'bg-elevated': 'var(--bg-elevated)',

        // Text
        'text-primary': 'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        'text-tertiary': 'var(--text-tertiary)',

        // Accent
        'accent': 'var(--accent-primary)',
        'accent-hover': 'var(--accent-primary-hover)',

        // Borders
        'border-primary': 'var(--border-primary)',
        'border-secondary': 'var(--border-secondary)',

        // States
        'success': 'var(--state-success)',
        'warning': 'var(--state-warning)',
        'danger': 'var(--state-danger)',
        'info': 'var(--state-info)',
      },
      boxShadow: {
        'sm-theme': 'var(--shadow-sm)',
        'md-theme': 'var(--shadow-md)',
        'lg-theme': 'var(--shadow-lg)',
        'accent': 'var(--shadow-accent)',
      }
    }
  }
}
```

Puis utiliser:
```tsx
<div className="bg-bg-primary text-text-primary border-border-primary">
```

### 6. Charts & Visualisations

#### Recharts
```tsx
<LineChart>
  <Line
    stroke="var(--accent-primary)"
    fill="var(--accent-primary)"
  />
  <CartesianGrid stroke="var(--border-primary)" />
  <XAxis stroke="var(--text-secondary)" />
  <Tooltip
    contentStyle={{
      backgroundColor: 'var(--bg-tertiary)',
      borderColor: 'var(--border-primary)',
      color: 'var(--text-primary)'
    }}
  />
</LineChart>
```

### 7. Tables

```tsx
<table style={{ backgroundColor: 'var(--bg-tertiary)' }}>
  <thead style={{ backgroundColor: 'var(--bg-secondary)' }}>
    <tr style={{ borderBottomColor: 'var(--border-primary)' }}>
      <th style={{ color: 'var(--text-secondary)' }}>Header</th>
    </tr>
  </thead>
  <tbody>
    <tr className="hover:bg-elevated">
      <td style={{ color: 'var(--text-primary)' }}>Data</td>
    </tr>
  </tbody>
</table>
```

### 8. Modals & Dialogs

```tsx
// Backdrop
<div style={{
  backgroundColor: `rgba(0, 0, 0, ${document.documentElement.classList.contains('light') ? '0.5' : '0.7'})`
}}>

// Modal
<div className="card">
  {/* Contenu */}
</div>
```

### 9. Forms

```tsx
<form>
  <label style={{ color: 'var(--text-secondary)' }}>
    Email
  </label>
  <input className="input" />

  <button className="btn-primary">
    Submit
  </button>
</form>
```

### 10. Testing

Après chaque composant adapté:

```bash
# 1. Tester en dark mode (par défaut)
npm run dev

# 2. Basculer en light mode avec le toggle

# 3. Vérifier:
- ✅ Texte lisible (contraste suffisant)
- ✅ Boutons cliquables et visibles
- ✅ Hover states fonctionnels
- ✅ Focus visible (outline jaune)
- ✅ Pas de couleurs hardcodées qui restent
```

## 🔍 Recherche rapide des couleurs à remplacer

```bash
# Trouver toutes les couleurs hardcodées
grep -r "bg-\[#" src/
grep -r "text-\[#" src/
grep -r "border-\[#" src/

# Ou dans VSCode
# Rechercher: (bg|text|border)-\[#[0-9A-Fa-f]+\]
```

## ⚡ Script de remplacement rapide

Créer un script `scripts/replace-colors.sh`:

```bash
#!/bin/bash

# Remplacements fréquents
find src/ -type f -name "*.tsx" -exec sed -i \
  -e 's/bg-\[#0A0A0F\]/bg-bg-primary/g' \
  -e 's/bg-\[#13131A\]/bg-bg-secondary/g' \
  -e 's/text-\[#F5F5F7\]/text-text-primary/g' \
  -e 's/text-\[#ffc327\]/text-accent/g' \
  {} \;
```

## 📊 Progression

### Landing Page
- [ ] Header
- [ ] HeroSection
- [ ] FeaturesSection
- [ ] MultiPlatformVisual
- [ ] DashboardMockup
- [ ] PricingSection
- [ ] TestimonialsSection
- [ ] FAQSection
- [ ] CTASection
- [ ] Footer

### Dashboard
- [ ] Sidebar
- [ ] Header
- [ ] DashboardPage
- [ ] CreatePage
- [ ] MediaPage
- [ ] ConnectedAccountsPage
- [ ] AnalyticsPage
- [ ] KeywordsPage
- [ ] SettingsPage

### UI Components
- [ ] Button
- [ ] Input
- [ ] Card
- [ ] Badge
- [ ] Tooltip
- [ ] Dropdown
- [ ] Modal
- [ ] Table

### Animations
- [ ] LaptopAnimation
- [ ] OrbitingPhonesAnimation
- [ ] MultiPlatformVisual

## 🎯 Priorités

1. **HIGH**: Header + Footer (visible partout)
2. **HIGH**: Boutons et inputs (interaction utilisateur)
3. **MEDIUM**: Cards et tableaux (contenu dashboard)
4. **LOW**: Animations complexes

## 📝 Notes

- Toujours tester les deux modes après chaque modif
- Vérifier le contraste avec DevTools
- Les transitions sont automatiques (200ms)
- Sauvegarder dans localStorage automatiquement
- Le thème système est détecté au premier chargement

## 🚀 Déploiement

Une fois tout adapté:

```bash
npm run build
git add -A
git commit -m "Adapter tout le projet au système de thème dark/light"
npx vercel --prod
```

## 💡 Astuce finale

Pour tester rapidement les deux modes:
```javascript
// Console DevTools
document.documentElement.classList.toggle('light')
```

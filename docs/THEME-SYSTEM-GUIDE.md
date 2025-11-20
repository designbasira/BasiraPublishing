# Guide du Système de Thème Dark/Light - BasiraPublishing

## 📋 Vue d'ensemble

Ce guide décrit le système complet de thème dark/light pour BasiraPublishing avec une identité visuelle cohérente.

## 🎨 Palette de couleurs

### Dark Mode (par défaut)
```css
--bg-primary: #0A0A0F        /* Fond très sombre */
--bg-secondary: #13131A      /* Sections secondaires */
--bg-tertiary: #1A1A24       /* Cartes */
--text-primary: #F5F5F7      /* Texte principal */
--text-secondary: #A0A0A8    /* Texte secondaire */
--accent-primary: #ffc327    /* Jaune signature */
```

### Light Mode
```css
--bg-primary: #f9f6ef        /* Fond crème clair */
--bg-secondary: #ebe4d4      /* Beige doux */
--bg-tertiary: #d9cfbb       /* Cartes beige */
--text-primary: #2a1f12      /* Anthracite profond */
--text-secondary: #4a3b2b    /* Gris chaud */
--accent-primary: #ffc327    /* Jaune signature (identique) */
```

## 🔧 Installation

### 1. Importer le fichier themes.css
```typescript
// src/main.tsx ou src/index.tsx
import './styles/themes.css';
```

### 2. Wrapper l'app avec ThemeProvider
```typescript
// src/main.tsx
import { ThemeProvider } from './contexts/ThemeContext';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </React.StrictMode>
);
```

### 3. Utiliser le bouton ThemeToggle
```typescript
import { ThemeToggle } from './components/ThemeToggle';

// Dans Header ou Sidebar
<ThemeToggle />
```

## 🎯 Utilisation des variables CSS

### Dans les composants React
```typescript
// Utiliser les variables CSS directement
<div style={{
  backgroundColor: 'var(--bg-primary)',
  color: 'var(--text-primary)',
  borderColor: 'var(--border-primary)'
}} />
```

### Dans Tailwind CSS
Ajouter dans `tailwind.config.js`:
```javascript
theme: {
  extend: {
    colors: {
      'bg-primary': 'var(--bg-primary)',
      'bg-secondary': 'var(--bg-secondary)',
      'text-primary': 'var(--text-primary)',
      'accent-primary': 'var(--accent-primary)',
      // etc...
    }
  }
}
```

Puis utiliser:
```tsx
<div className="bg-bg-primary text-text-primary" />
```

## 📐 Composants à adapter

### 1. Boutons
```tsx
// Bouton Primary (CTA)
<button className="btn-primary">
  Essai gratuit
</button>

// CSS déjà défini dans themes.css
// Adapte automatiquement en light/dark
```

### 2. Inputs
```tsx
<input
  className="input"
  placeholder="Email"
/>
```

### 3. Cards
```tsx
<div className="card">
  <h3>Titre</h3>
  <p>Contenu</p>
</div>
```

### 4. Badges
```tsx
<span className="badge badge-success">Actif</span>
<span className="badge badge-warning">En attente</span>
<span className="badge badge-danger">Erreur</span>
```

## 🎭 États interactifs

### Hover/Focus/Active
Tous les états sont gérés automatiquement:
```css
.btn-primary:hover {
  background: var(--accent-primary-hover);
  box-shadow: 0 0 30px rgba(255, 195, 39, 0.5);
}

.input:focus {
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 3px rgba(255, 195, 39, 0.1);
}
```

## 📊 Charts & Graphiques

### Recharts (exemple)
```tsx
<RechartsLineChart>
  <Line
    stroke="var(--accent-primary)"
    fill="url(#gradient)"
  />
  <defs>
    <linearGradient id="gradient">
      <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity={0.3} />
      <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity={0} />
    </linearGradient>
  </defs>
</RechartsLineChart>
```

### Chart.js
```typescript
{
  backgroundColor: 'var(--accent-primary)',
  borderColor: 'var(--accent-primary)',
  color: 'var(--text-primary)',
}
```

## 🌓 Hook useTheme

```typescript
import { useTheme } from './contexts/ThemeContext';

function MyComponent() {
  const { theme, toggleTheme, setTheme } = useTheme();

  return (
    <div>
      <p>Current: {theme}</p>
      <button onClick={toggleTheme}>Toggle</button>
      <button onClick={() => setTheme('light')}>Light</button>
      <button onClick={() => setTheme('dark')}>Dark</button>
    </div>
  );
}
```

## 🔍 Accessibilité

### Contraste
- **Dark mode**: Texte blanc (#F5F5F7) sur fond noir (#0A0A0F) = **17:1** (AAA)
- **Light mode**: Texte anthracite (#2a1f12) sur fond crème (#f9f6ef) = **12:1** (AAA)

### Focus visible
Tous les éléments interactifs ont un outline jaune:
```css
:focus-visible {
  outline: 2px solid var(--accent-primary);
  outline-offset: 2px;
}
```

## 📱 Responsive

Les variables CSS fonctionnent sur tous les breakpoints:
```css
@media (max-width: 768px) {
  /* Les variables s'adaptent automatiquement */
  .card {
    background-color: var(--bg-tertiary);
  }
}
```

## 🎨 Animations

### Transition automatique
```css
* {
  transition: background-color 200ms ease,
              color 200ms ease,
              border-color 200ms ease;
}
```

### Désactiver pour certains éléments
```css
.no-theme-transition {
  transition: none !important;
}
```

## 📝 Checklist d'adaptation

### Landing Page
- [ ] Header (logo, nav, boutons)
- [ ] Hero Section (texte, CTA, animation)
- [ ] Features Section
- [ ] MultiPlatformVisual
- [ ] Pricing Section
- [ ] Testimonials
- [ ] FAQ
- [ ] Footer

### Dashboard
- [ ] Sidebar (nav, icônes)
- [ ] Header (search, notif, profile)
- [ ] Cards KPI
- [ ] Tables
- [ ] Forms
- [ ] Modales
- [ ] Charts
- [ ] Dropdowns
- [ ] Tooltips

## 🐛 Debugging

### Vérifier le thème actuel
```javascript
console.log(document.documentElement.classList); // 'dark' ou 'light'
console.log(localStorage.getItem('basira-theme'));
```

### Forcer un thème
```javascript
document.documentElement.classList.add('light');
// ou
document.documentElement.classList.add('dark');
```

## 📚 Ressources

- Variables CSS: `src/styles/themes.css`
- Context: `src/contexts/ThemeContext.tsx`
- Toggle: `src/components/ThemeToggle.tsx`
- Guide: `docs/THEME-SYSTEM-GUIDE.md`

## ⚠️ Notes importantes

1. **Ne jamais hardcoder** les couleurs dans les composants
2. **Toujours utiliser** les variables CSS (`var(--color)`)
3. **Tester** les deux thèmes pour chaque nouveau composant
4. **Vérifier** le contraste avec des outils (WebAIM, Chrome DevTools)
5. **Synchroniser** landing + dashboard avec les mêmes variables

## 🚀 Prochaines étapes

1. Adapter progressivement chaque composant
2. Tester l'accessibilité (WCAG AA/AAA)
3. Vérifier la cohérence visuelle
4. Optimiser les transitions
5. Documenter les nouveaux composants

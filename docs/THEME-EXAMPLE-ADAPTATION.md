# Exemple d'Adaptation: HeroSection

Ce document montre concrètement comment adapter un composant au système de thème.

## AVANT (Hardcodé)

```tsx
// src/components/landing/HeroSection.tsx
export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Background avec couleurs hardcodées */}
      <div className="absolute inset-0 bg-gradient-radial from-[#d4af37]/5 via-transparent to-transparent" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left: Text Content */}
          <div className="text-center lg:text-left">
            {/* Titre avec couleurs hardcodées */}
            <h1 className="mb-6 text-[#F5F5F7]">
              <span className="block mb-2 bg-gradient-to-r from-[#FFD700] via-[#d4af37] to-[#B8860B] bg-clip-text text-transparent">
                Publiez sur 12 réseaux sociaux
              </span>
            </h1>

            {/* Texte secondaire hardcodé */}
            <p className="mb-8 text-[#F5F5F7]/70 max-w-xl mx-auto lg:mx-0">
              Gérez tous vos comptes sociaux depuis une seule plateforme.
            </p>

            {/* Boutons avec couleurs hardcodées */}
            <Button className="bg-gradient-to-r from-[#d4af37] to-[#FFD700] text-[#0A0A0F]">
              Essai gratuit 14 jours
            </Button>

            {/* Texte avec opacité hardcodée */}
            <p className="mt-6 text-sm text-[#F5F5F7]/50">
              Sans carte bancaire • Annulation à tout moment
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
```

## APRÈS (Variables CSS)

```tsx
// src/components/landing/HeroSection.tsx
import { useTheme } from '../../contexts/ThemeContext';

export function HeroSection() {
  const { theme } = useTheme(); // Optionnel, pour conditionnels

  return (
    <section
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16"
      style={{ backgroundColor: 'var(--bg-primary)' }}
    >
      {/* Background avec variables */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at center, ${
            theme === 'light'
              ? 'rgba(255, 195, 39, 0.08)'
              : 'rgba(212, 175, 55, 0.05)'
          } 0%, transparent 70%)`
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left: Text Content */}
          <div className="text-center lg:text-left">
            {/* Titre avec variables */}
            <h1 className="mb-6" style={{ color: 'var(--text-primary)' }}>
              <span
                className="block mb-2 bg-gradient-to-r bg-clip-text text-transparent"
                style={{
                  backgroundImage: 'linear-gradient(to right, var(--gold-light), var(--gold-medium), var(--gold-dark))'
                }}
              >
                Publiez sur 12 réseaux sociaux
              </span>
            </h1>

            {/* Texte secondaire avec variable */}
            <p
              className="mb-8 max-w-xl mx-auto lg:mx-0"
              style={{ color: 'var(--text-secondary)' }}
            >
              Gérez tous vos comptes sociaux depuis une seule plateforme.
            </p>

            {/* Bouton avec classe pré-définie */}
            <button className="btn-primary">
              Essai gratuit 14 jours
            </button>

            {/* Texte avec variable tertiaire */}
            <p
              className="mt-6 text-sm"
              style={{ color: 'var(--text-tertiary)' }}
            >
              Sans carte bancaire • Annulation à tout moment
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
```

## Ou avec Tailwind (après config)

```tsx
// Si Tailwind est configuré avec les variables
export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16 bg-bg-primary">
      <div className="absolute inset-0 bg-gradient-radial-theme" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="text-center lg:text-left">
            {/* Titre */}
            <h1 className="mb-6 text-text-primary">
              <span className="block mb-2 bg-gradient-gold bg-clip-text text-transparent">
                Publiez sur 12 réseaux sociaux
              </span>
            </h1>

            {/* Texte secondaire */}
            <p className="mb-8 text-text-secondary max-w-xl mx-auto lg:mx-0">
              Gérez tous vos comptes sociaux depuis une seule plateforme.
            </p>

            {/* Bouton */}
            <button className="btn-primary">
              Essai gratuit 14 jours
            </button>

            {/* Note */}
            <p className="mt-6 text-sm text-text-tertiary">
              Sans carte bancaire • Annulation à tout moment
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
```

## Résultat

### Dark Mode
- Fond: #0A0A0F (noir)
- Titre: Gradient or (#FFD700 → #d4af37 → #B8860B)
- Texte principal: #F5F5F7 (blanc cassé)
- Texte secondaire: #A0A0A8 (gris)
- Bouton: Gradient jaune avec ombre jaune

### Light Mode
- Fond: #f9f6ef (crème clair)
- Titre: Gradient or (identique)
- Texte principal: #2a1f12 (anthracite)
- Texte secondaire: #4a3b2b (brun chaud)
- Bouton: Gradient jaune avec ombre jaune (identique)

## Checklist de vérification

- [x] Aucune couleur hardcodée (`#xxx`)
- [x] Utilisation de `var(--variable-name)`
- [x] Classes utilitaires quand possible (`btn-primary`, `input`, `card`)
- [x] Transition automatique lors du toggle
- [x] Contraste AA/AAA respecté
- [x] Hover/Focus states fonctionnels
- [x] Test en dark ET light mode

## Points d'attention

### 1. Gradients
```tsx
// ✅ BON
style={{
  backgroundImage: 'linear-gradient(to right, var(--gold-light), var(--gold-medium))'
}}

// ❌ MAUVAIS
className="bg-gradient-to-r from-[#FFD700] to-[#d4af37]"
```

### 2. Opacités
```tsx
// ✅ BON - Variable pour couleur, opacité séparée
style={{ color: 'var(--text-primary)', opacity: 0.7 }}

// OU créer une variable spécifique
// themes.css:
--text-muted: rgba(var(--text-primary-rgb), 0.7);

// ❌ MAUVAIS
className="text-[#F5F5F7]/70"
```

### 3. Bordures
```tsx
// ✅ BON
style={{ borderColor: 'var(--border-primary)' }}

// OU
className="border-border-primary" // Après config Tailwind

// ❌ MAUVAIS
className="border-[#2a2a34]"
```

### 4. Shadows
```tsx
// ✅ BON
className="shadow-md" // Utilise var(--shadow-md)

// OU
style={{ boxShadow: 'var(--shadow-lg)' }}

// ❌ MAUVAIS
className="shadow-[0_4px_6px_rgba(0,0,0,0.4)]"
```

## Performance

Le changement de thème est **instantané** car:
1. Variables CSS changent en temps réel
2. Pas de re-render React
3. Transition CSS automatique (200ms)
4. Pas de prop drilling

```typescript
// Performance comparison
// ❌ LENT - Props partout
<Component theme={theme} />

// ✅ RAPIDE - Variables CSS
<Component /> // Utilise var(--color) automatiquement
```

## Accessibilité

### Contraste automatique
```typescript
// Dark mode: 17:1 (AAA)
--text-primary: #F5F5F7 sur --bg-primary: #0A0A0F

// Light mode: 12:1 (AAA)
--text-primary: #2a1f12 sur --bg-primary: #f9f6ef
```

### Focus visible
```css
/* Automatique dans themes.css */
:focus-visible {
  outline: 2px solid var(--accent-primary);
  outline-offset: 2px;
}
```

### Préférence système
```typescript
// ThemeContext détecte automatiquement
window.matchMedia('(prefers-color-scheme: light)').matches
```

## Outils de développement

### Tester rapidement
```javascript
// Console DevTools
document.documentElement.classList.toggle('light')
```

### Vérifier les variables
```javascript
// Lire une variable
getComputedStyle(document.documentElement)
  .getPropertyValue('--bg-primary')
```

### Forcer un thème
```javascript
localStorage.setItem('basira-theme', 'light')
location.reload()
```

## Prochains composants à adapter

1. **Header** - Visible partout
2. **Footer** - Visible partout
3. **Buttons** - Interaction critique
4. **Cards** - Contenu principal
5. **Forms** - Inputs, labels, etc.

Suivre le même pattern pour chaque composant ! 🎨

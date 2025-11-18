# Guide de Contribution

> Version 1.0 | Dernière mise à jour : 2025-11-19

## Bienvenue

Merci de votre intérêt pour contribuer à BasiraPublishing ! Ce guide vous aidera à démarrer.

---

## Prérequis

- Node.js 18+
- npm 9+
- Git
- Un compte Supabase (pour le développement)
- Connaissance de React, TypeScript, Tailwind CSS

---

## Installation Locale

### 1. Cloner le dépôt

```bash
git clone https://github.com/votre-org/basira-publishing.git
cd basira-publishing
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configurer l'environnement

```bash
cp env.example .env
```

Remplissez les variables Supabase (voir [ENVIRONMENT-CONFIG.md](./ENVIRONMENT-CONFIG.md)).

### 4. Lancer le serveur de développement

```bash
npm run dev
```

L'application sera accessible sur http://localhost:3000

---

## Structure du Projet

```
src/
├── api/          # Clients API
├── components/   # Composants React
├── config/       # Configuration
├── constants/    # Constantes
├── hooks/        # Hooks React
├── lib/          # Bibliothèques
├── locales/      # Traductions i18n
├── pages/        # Pages
├── services/     # Services métier
├── styles/       # Styles
├── types/        # Types TypeScript
├── utils/        # Utilitaires
└── validators/   # Validateurs
```

---

## Workflow de Développement

### 1. Créer une branche

```bash
git checkout -b feature/ma-fonctionnalite
# ou
git checkout -b fix/mon-bug
```

### 2. Faire vos modifications

- Suivez les [standards de code](./CODE-STANDARDS.md)
- Ajoutez les traductions i18n nécessaires
- Testez manuellement votre code

### 3. Commiter

```bash
git add .
git commit -m "feat: description de la fonctionnalité"
```

**Format des commits :**

```
type(scope): description

feat: nouvelle fonctionnalité
fix: correction de bug
docs: documentation
style: formatage
refactor: refactorisation
test: tests
chore: maintenance
```

### 4. Pousser et créer une PR

```bash
git push origin feature/ma-fonctionnalite
```

Créez une Pull Request sur GitHub avec :
- Description claire des changements
- Screenshots si UI modifiée
- Checklist de test

---

## Standards de Code

### TypeScript

- Typage strict (pas de `any`)
- Interfaces pour les objets complexes
- Types exportés dans `src/types/`

```typescript
// Bien
interface User {
  id: string;
  email: string;
}

// Éviter
const user: any = { ... };
```

### React

- Composants fonctionnels avec hooks
- Props typées avec interfaces
- Destructuration des props

```tsx
interface ButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

export function Button({ label, onClick, disabled = false }: ButtonProps) {
  return (
    <button onClick={onClick} disabled={disabled}>
      {label}
    </button>
  );
}
```

### Styling

- Tailwind CSS uniquement
- Utiliser `cn()` pour les classes conditionnelles
- Suivre le thème (couleurs, espacements)

```tsx
import { cn } from "@/components/ui/utils";

<div className={cn(
  "p-4 rounded-lg",
  isActive && "bg-gold",
  className
)} />
```

### Internationalisation

- Toutes les chaînes UI dans les fichiers locales
- Utiliser `useTranslation()` dans les composants
- Format des clés : `page.section.element`

```tsx
import { useTranslation } from 'react-i18next';

function MyComponent() {
  const { t } = useTranslation();
  return <h1>{t('dashboard.title')}</h1>;
}
```

---

## Ajouter une Traduction

### 1. Ajouter la clé en français

`src/locales/fr.json` :
```json
{
  "myPage": {
    "title": "Mon Titre",
    "description": "Ma description"
  }
}
```

### 2. Traduire dans les 8 autres langues

- `en.json` (Anglais)
- `es.json` (Espagnol)
- `it.json` (Italien)
- `pt-BR.json` (Portugais)
- `zh.json` (Chinois)
- `ja.json` (Japonais)
- `ko.json` (Coréen)
- `id.json` (Indonésien)

---

## Ajouter un Composant UI

### 1. Créer le fichier

```bash
touch src/components/ui/my-component.tsx
```

### 2. Suivre le pattern shadcn

```tsx
import * as React from "react";
import { cn } from "@/components/ui/utils";

export interface MyComponentProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary";
}

const MyComponent = React.forwardRef<HTMLDivElement, MyComponentProps>(
  ({ className, variant = "default", ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "base-styles",
          variant === "secondary" && "secondary-styles",
          className
        )}
        {...props}
      />
    );
  }
);

MyComponent.displayName = "MyComponent";

export { MyComponent };
```

---

## Ajouter une Page

### 1. Créer le composant de page

`src/pages/MyPage.tsx` :
```tsx
import { useTranslation } from 'react-i18next';

export function MyPage() {
  const { t } = useTranslation();

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold text-gold">
        {t('myPage.title')}
      </h1>
    </div>
  );
}
```

### 2. Ajouter la route

`src/App.tsx` :
```tsx
import { MyPage } from "./pages/MyPage";

// Dans Routes
<Route path="/my-page" element={<MyPage />} />
```

### 3. Mettre à jour vercel.json

```json
{
  "rewrites": [
    { "source": "/my-page", "destination": "/index.html" }
  ]
}
```

---

## Ajouter un Service

### 1. Créer le fichier

`src/services/MyService.ts` :
```typescript
import { getSupabaseClient } from '@/api/supabaseClient';
import { logger } from '@/utils/logger';

export class MyService {
  private supabase = getSupabaseClient();

  async getData(): Promise<MyData[]> {
    try {
      const { data, error } = await this.supabase
        .from('my_table')
        .select('*');

      if (error) throw error;
      return data;
    } catch (error) {
      logger.error('Failed to get data', error);
      throw error;
    }
  }
}
```

### 2. Exporter si nécessaire

Ajouter au fichier d'index si vous en avez un.

---

## Tester vos Changements

### Avant de commiter

- [ ] L'application démarre sans erreur
- [ ] Pas d'erreurs dans la console
- [ ] Les nouvelles fonctionnalités fonctionnent
- [ ] Le responsive est correct
- [ ] Les traductions sont complètes

### Build de vérification

```bash
npm run build
```

Le build doit réussir sans erreur.

---

## Code Review

Lors de la review, nous vérifions :

- [ ] Respect des standards de code
- [ ] Typage TypeScript correct
- [ ] Traductions complètes (9 langues)
- [ ] Pas de code mort ou commenté
- [ ] Performances (pas de re-renders inutiles)
- [ ] Accessibilité (labels, ARIA)
- [ ] Sécurité (pas de données sensibles exposées)

---

## Questions Fréquentes

### Comment déboguer un problème OAuth ?

1. Vérifiez les logs console
2. Vérifiez les requêtes Network
3. Consultez [oauth-guides/](./oauth-guides/) pour la plateforme

### Comment ajouter une nouvelle plateforme sociale ?

1. Ajouter le type dans `src/types/social.ts`
2. Ajouter la config dans `src/config/oauth.ts`
3. Créer le guide dans `docs/oauth-guides/`
4. Mettre à jour les traductions

### Où trouver la documentation ?

Tout est dans le dossier `docs/`. Commencez par [README.md](./README.md).

---

## Ressources

- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Supabase Docs](https://supabase.com/docs)
- [i18next](https://www.i18next.com/)
- [Radix UI](https://www.radix-ui.com/)

---

## Contact

- **Issues GitHub** : Pour les bugs et demandes de fonctionnalités
- **Email** : contact@basirapublishing.com

---

## Licence

En contribuant, vous acceptez que vos contributions soient sous la même licence que le projet.

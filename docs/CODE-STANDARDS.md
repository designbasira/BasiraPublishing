># Standards de Code - BasiraPublishing

**Version:** 2.0
**Dernière mise à jour:** Novembre 2025

## 🎯 Principes Généraux

Ce document définit les standards de code obligatoires pour tout le projet.

### Objectif Global
> **Rendre le code lisible, maintenable, sécurisé et évolutif**

---

## 📂 Architecture du Projet

### Structure des Dossiers

```
src/
├── api/              # Couche API - Appels Supabase et externes
├── components/       # UI React uniquement
├── services/         # Logique métier (OAuth, publication, etc.)
├── hooks/            # Custom React hooks
├── utils/            # Fonctions utilitaires
├── validators/       # Validation des entrées utilisateur
├── types/            # Types TypeScript
├── constants/        # Constantes et configurations
├── config/           # Fichiers de configuration
└── lib/              # Bibliothèques tierces configurées
```

### Règle Fondamentale: Séparation des Responsabilités

```typescript
// ❌ MAUVAIS - Tout mélangé dans le composant
function MyComponent() {
  const [data, setData] = useState();

  // Appel API direct dans le composant
  const fetchData = async () => {
    const response = await fetch('/api/data');
    setData(response.json());
  };

  return <div>{data}</div>;
}

// ✅ BON - Séparation claire
// api/dataApi.ts
export async function getData(): Promise<ApiResult<Data>> {
  // Logique API isolée
}

// hooks/useData.ts
export function useData() {
  // Logique métier isolée
}

// components/MyComponent.tsx
function MyComponent() {
  const { data } = useData(); // UI seulement
  return <div>{data}</div>;
}
```

---

## 🔐 Sécurité

### Règles de Sécurité CRITIQUES

#### 1. Ne JAMAIS logger de données sensibles

```typescript
// ❌ DANGER - Fuite de token dans les logs
console.log('User token:', token);

// ✅ SÉCURISÉ - Utiliser le logger qui masque automatiquement
import { logger } from '@/utils/logger';
logger.info('User authenticated', { userId: user.id, token }); // token sera masqué
```

#### 2. Ne JAMAIS stocker de secrets en clair

```typescript
// ❌ DANGER - Token en clair
localStorage.setItem('token', accessToken);

// ✅ SÉCURISÉ - Chiffrement côté serveur (Supabase + pgcrypto)
await supabase.rpc('save_encrypted_token', { token: accessToken });
```

#### 3. Toujours valider les entrées utilisateur

```typescript
// ❌ DANGER - Accepte n'importe quoi
function saveUsername(username: string) {
  await api.save({ username });
}

// ✅ SÉCURISÉ - Validation + nettoyage
import { validateUsername } from '@/validators/inputValidator';

function saveUsername(username: string) {
  const validation = validateUsername(username);
  if (!validation.isValid) {
    throw new Error(validation.error);
  }
  await api.save({ username: validation.sanitizedValue });
}
```

#### 4. Variables d'environnement

```typescript
// ❌ DANGER - Secret dans le code
const API_KEY = 'sk_live_123456789';

// ✅ SÉCURISÉ - Variable d'environnement
const API_KEY = import.meta.env.VITE_API_KEY;
if (!API_KEY) {
  throw new Error('API_KEY not configured');
}
```

---

## 📝 Standards de Code

### 1. Une Fonction = Un Rôle

```typescript
// ❌ MAUVAIS - Fonction fait trop de choses
function processUserData(user: User) {
  // Validation
  if (!user.email) throw new Error('Invalid email');

  // Transformation
  const normalized = user.email.toLowerCase();

  // Sauvegarde
  await database.save({ email: normalized });

  // Envoi email
  await sendWelcomeEmail(normalized);

  // Analytics
  trackEvent('user_registered', { email: normalized });
}

// ✅ BON - Chaque fonction a un seul rôle
function validateUser(user: User): ValidationResult {
  // Validation uniquement
}

function normalizeEmail(email: string): string {
  // Transformation uniquement
}

function saveUser(user: User): Promise<void> {
  // Sauvegarde uniquement
}

function notifyUser(user: User): Promise<void> {
  // Notification uniquement
}

function trackUserRegistration(user: User): void {
  // Analytics uniquement
}
```

### 2. Docstrings Obligatoires

```typescript
/**
 * Récupère les informations d'un utilisateur
 *
 * @param {string} userId - Identifiant unique de l'utilisateur
 * @returns {Promise<User | null>} Utilisateur ou null si non trouvé
 * @throws {Error} Si userId est invalide ou DB inaccessible
 *
 * @example
 * const user = await getUserById('123');
 * if (user) {
 *   console.log(user.name);
 * }
 */
async function getUserById(userId: string): Promise<User | null> {
  // ...
}
```

### 3. Gestion d'Erreurs Robuste

```typescript
// ❌ MAUVAIS - Erreur non gérée
async function fetchData() {
  const response = await fetch('/api/data');
  return response.json();
}

// ✅ BON - Gestion complète
async function fetchData(): Promise<ApiResult<Data>> {
  try {
    const response = await fetch('/api/data');

    if (!response.ok) {
      logger.error('API request failed', new Error(`Status: ${response.status}`));
      return {
        success: false,
        error: 'Impossible de récupérer les données',
      };
    }

    const data = await response.json();
    return {
      success: true,
      data,
    };
  } catch (error) {
    logger.error('Unexpected error fetching data', error as Error);
    return {
      success: false,
      error: 'Une erreur inattendue est survenue',
    };
  }
}
```

### 4. Nommage Explicite

```typescript
// ❌ MAUVAIS - Noms ambigus
const d = new Date();
const temp = data.filter(x => x.v > 10);
function proc(a, b) { return a + b; }

// ✅ BON - Noms explicites
const currentDate = new Date();
const activeUsers = users.filter(user => user.status === 'active');
function calculateTotalPrice(basePrice: number, taxRate: number): number {
  return basePrice * (1 + taxRate);
}
```

### 5. Fonctions Courtes (< 30 lignes)

```typescript
// ❌ MAUVAIS - Fonction trop longue (50+ lignes)
function processOrder(order: Order) {
  // 50 lignes de logique complexe...
}

// ✅ BON - Décomposée en fonctions courtes
function processOrder(order: Order): ProcessResult {
  const validation = validateOrder(order);
  if (!validation.isValid) {
    return { success: false, error: validation.error };
  }

  const payment = processPayment(order);
  if (!payment.success) {
    return payment;
  }

  const inventory = updateInventory(order);
  if (!inventory.success) {
    return inventory;
  }

  notifyCustomer(order);
  return { success: true };
}

// Chaque fonction < 15 lignes
function validateOrder(order: Order): ValidationResult { /* ... */ }
function processPayment(order: Order): PaymentResult { /* ... */ }
function updateInventory(order: Order): InventoryResult { /* ... */ }
function notifyCustomer(order: Order): void { /* ... */ }
```

---

## 🧪 Tests Unitaires

### Règle: 1 Test par Fonction Publique

```typescript
// validators/inputValidator.ts
export function validateEmail(email: string): ValidationResult {
  // ...
}

// validators/inputValidator.test.ts
import { describe, it, expect } from 'vitest';
import { validateEmail } from './inputValidator';

describe('validateEmail', () => {
  it('should validate correct email', () => {
    const result = validateEmail('user@example.com');
    expect(result.isValid).toBe(true);
  });

  it('should reject invalid email', () => {
    const result = validateEmail('invalid-email');
    expect(result.isValid).toBe(false);
    expect(result.error).toBeDefined();
  });

  it('should sanitize email', () => {
    const result = validateEmail('  USER@EXAMPLE.COM  ');
    expect(result.sanitizedValue).toBe('user@example.com');
  });
});
```

---

## 📚 Documentation

### Règle: Docs à Jour Obligatoires

Chaque modification de code **DOIT** être accompagnée d'une mise à jour de la documentation.

```bash
# Structure docs/
docs/
├── CODE-STANDARDS.md      # Standards de code (ce fichier)
├── ARCHITECTURE.md         # Architecture du système
├── API-REFERENCE.md        # Référence API
├── SECURITY.md             # Guide sécurité
├── DEPLOYMENT.md           # Guide déploiement
└── CHANGELOG.md            # Journal des modifications
```

### Checklist avant Commit

- [ ] Code respecte les standards
- [ ] Docstrings ajoutées
- [ ] Tests écrits et passent
- [ ] Documentation mise à jour
- [ ] Pas de secrets dans le code
- [ ] Variables sensibles dans .env
- [ ] Validation des inputs ajoutée
- [ ] Gestion d'erreurs implémentée

---

## 🔄 Refactoring

### Règle: Refactor Régulièrement

Le code doit devenir **plus simple** avec le temps, pas plus complexe.

**Signaux qu'un refactor est nécessaire:**
- Fonction > 30 lignes
- Duplication de code (DRY)
- Noms de variables ambigus
- Logique métier dans les composants UI
- Tests difficiles à écrire
- Trop de paramètres (>3)

---

## 🚫 Anti-Patterns à Éviter

```typescript
// ❌ Magic Numbers
if (status === 2) { /* ... */ }

// ✅ Constantes nommées
const STATUS_ACTIVE = 2;
if (status === STATUS_ACTIVE) { /* ... */ }

// ❌ Callback Hell
doA(() => {
  doB(() => {
    doC(() => {
      doD(() => { /* ... */ });
    });
  });
});

// ✅ Async/Await
await doA();
await doB();
await doC();
await doD();

// ❌ Try-Catch vide
try {
  riskyOperation();
} catch (e) {
  // Silence
}

// ✅ Gestion d'erreur
try {
  riskyOperation();
} catch (error) {
  logger.error('Risky operation failed', error as Error);
  throw error; // Ou retourner une erreur structurée
}
```

---

## 📖 Ressources

- [TypeScript Best Practices](https://typescript-eslint.io/docs/)
- [OWASP Security Guidelines](https://owasp.org/www-project-top-ten/)
- [React Best Practices](https://react.dev/learn)
- [Clean Code Principles](https://github.com/ryanmcdermott/clean-code-javascript)

---

## ✅ Résumé des Règles Clés

1. **Séparer UI / Logique / API** → Chaque fichier = 1 responsabilité
2. **Ne jamais logger de secrets** → Utiliser le logger sécurisé
3. **Valider tous les inputs** → Ne jamais faire confiance au front
4. **1 fonction = 1 rôle < 30 lignes** → Code lisible et testable
5. **Docstrings partout** → Code auto-documenté
6. **Tests unitaires obligatoires** → Confiance dans le code
7. **Docs à jour** → Knowledge sharing
8. **Refactor régulièrement** → Dette technique = 0
9. **Noms explicites** → Lisibilité > brièveté
10. **Gestion d'erreurs robuste** → Pas de crash silencieux

---

**Ces règles sont obligatoires pour tout nouveau code et doivent être appliquées lors du refactoring de code existant.**

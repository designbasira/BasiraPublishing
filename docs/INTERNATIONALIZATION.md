# Internationalisation (i18n) - BasiraPublishing

## 📋 Vue d'ensemble

BasiraPublishing est une application **entièrement multilingue** supportant **9 langues** pour offrir une expérience utilisateur adaptée à un public international.

---

## 🌍 Langues Supportées

| Langue | Code | Drapeau | Statut |
|--------|------|---------|--------|
| Français | `fr` | 🇫🇷 | ✅ Complet |
| Anglais | `en` | 🇬🇧 | ✅ Complet |
| Espagnol | `es` | 🇪🇸 | ✅ Complet |
| Italien | `it` | 🇮🇹 | ✅ Complet |
| Portugais (Brésil) | `pt-BR` | 🇧🇷 | ✅ Complet |
| Chinois | `zh` | 🇨🇳 | ✅ Complet |
| Japonais | `ja` | 🇯🇵 | ✅ Complet |
| Coréen | `ko` | 🇰🇷 | ✅ Complet |
| Indonésien | `id` | 🇮🇩 | ✅ Complet |

---

## 🏗️ Architecture Technique

### Stack i18n

**Bibliothèque principale**: `react-i18next`
- Gestion des traductions côté client
- Changement de langue dynamique sans rechargement
- Persistance de la langue dans localStorage
- Support TypeScript

### Structure des Fichiers

```
src/
├── locales/
│   ├── fr.json      # Français (langue par défaut)
│   ├── en.json      # Anglais
│   ├── es.json      # Espagnol
│   ├── it.json      # Italien
│   ├── pt-BR.json   # Portugais (Brésil)
│   ├── zh.json      # Chinois
│   ├── ja.json      # Japonais
│   ├── ko.json      # Coréen
│   └── id.json      # Indonésien
├── lib/
│   └── i18n.ts      # Configuration i18next
└── components/
    ├── LanguageSelector.tsx  # Sélecteur de langue (Header)
    └── landing/
        ├── AuthModal.tsx     # Modal traduit
        ├── Header.tsx        # Header avec sélecteur
        ├── Footer.tsx        # Footer avec sélecteur
        └── ...               # Autres composants traduits
```

### Configuration (src/lib/i18n.ts)

```typescript
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import fr from '../locales/fr.json';
import en from '../locales/en.json';
// ... autres imports

i18n
  .use(initReactI18next)
  .init({
    resources: {
      fr: { translation: fr },
      en: { translation: en },
      // ... autres langues
    },
    lng: localStorage.getItem('language') || 'fr',
    fallbackLng: 'fr',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
```

---

## 📦 Structure des Traductions

### Format JSON

Chaque fichier de langue suit la même structure hiérarchique :

```json
{
  "landing": {
    "hero": {
      "title_line1": "...",
      "title_line2": "...",
      "subtitle": "...",
      "cta_trial": "...",
      "cta_demo": "..."
    },
    "features": { ... },
    "pricing": { ... },
    "testimonials": { ... },
    "faq": { ... },
    "footer": { ... },
    "nav": { ... },
    "auth": {
      "login": {
        "title": "...",
        "subtitle": "..."
      },
      "signup": {
        "title": "...",
        "subtitle": "..."
      },
      "google_signin": "...",
      "separator": "...",
      "fields": {
        "first_name": "...",
        "last_name": "...",
        "email": "...",
        "password": "...",
        "first_name_placeholder": "...",
        "last_name_placeholder": "...",
        "email_placeholder": "...",
        "password_placeholder": "..."
      },
      "forgot_password": "...",
      "accept_terms": "...",
      "terms": "...",
      "and": "...",
      "privacy": "...",
      "login_button": "...",
      "signup_button": "...",
      "no_account": "...",
      "signup_link": "...",
      "have_account": "...",
      "login_link": "..."
    }
  },
  "dashboard": { ... }
}
```

---

## 💻 Utilisation dans les Composants

### Hook useTranslation

```typescript
import { useTranslation } from "react-i18next";

function MyComponent() {
  const { t, i18n } = useTranslation();

  return (
    <div>
      <h1>{t("landing.hero.title_line1")}</h1>
      <p>Langue actuelle : {i18n.language}</p>
    </div>
  );
}
```

### Traduction avec Variables

```typescript
// Dans le fichier JSON
{
  "welcome": "Bienvenue, {{name}} !"
}

// Dans le composant
<p>{t("welcome", { name: "Jean" })}</p>
// Résultat : "Bienvenue, Jean !"
```

### Traduction Dynamique

```typescript
const mode = "login"; // ou "signup"
<h2>{t(`landing.auth.${mode}.title`)}</h2>
```

### Changer de Langue

```typescript
import { useTranslation } from "react-i18next";

function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    localStorage.setItem('language', lng);
  };

  return (
    <button onClick={() => changeLanguage('en')}>
      English
    </button>
  );
}
```

---

## 🎨 Composants Traduits

### Landing Page (100% traduit)

#### Header
- Logo et nom de l'application
- Navigation : Fonctionnalités, Tarifs, FAQ
- Boutons : Connexion, Inscription
- Sélecteur de langue avec drapeaux

#### Hero Section
- Titre principal (2 lignes)
- Sous-titre descriptif
- Boutons CTA : "Essai gratuit" et "Voir la démo"
- Texte légal : "Sans carte bancaire"

#### Features Section
- Titre de section
- 6 fonctionnalités avec titres et descriptions

#### Pricing Section
- 3 plans : Gratuit, Premium, Entreprise
- Prix adaptés (€, $, ¥, ₩, R$)
- Listes de fonctionnalités
- Boutons CTA

#### Testimonials Section
- Intro et titre
- 6 témoignages avec noms localisés

#### FAQ Section
- Titre
- 8 questions/réponses

#### Footer
- Sections : Produit, Entreprise, Légal
- Copyright
- Sélecteur de langue

### Authentication Modal (100% traduit)

#### Mode Connexion
```typescript
// Titre : "Connexion" / "Login" / "ログイン"
{t("landing.auth.login.title")}

// Sous-titre : "Bienvenue sur BasiraPublishing"
{t("landing.auth.login.subtitle")}

// Bouton Google
{t("landing.auth.google_signin")}

// Champs
{t("landing.auth.fields.email")}
{t("landing.auth.fields.password")}

// Lien
{t("landing.auth.forgot_password")}

// Bouton principal
{t("landing.auth.login_button")}

// Navigation
{t("landing.auth.no_account")} {t("landing.auth.signup_link")}
```

#### Mode Inscription
```typescript
// Titre : "Créer un compte" / "Create an account"
{t("landing.auth.signup.title")}

// Champs supplémentaires
{t("landing.auth.fields.first_name")}
{t("landing.auth.fields.last_name")}

// CGU
{t("landing.auth.accept_terms")} {t("landing.auth.terms")}
{t("landing.auth.and")} {t("landing.auth.privacy")}

// Bouton principal
{t("landing.auth.signup_button")}

// Navigation
{t("landing.auth.have_account")} {t("landing.auth.login_link")}
```

---

## 📝 Exemples de Traductions

### Titres de Connexion

| Langue | Traduction |
|--------|------------|
| 🇫🇷 Français | Connexion |
| 🇬🇧 Anglais | Login |
| 🇪🇸 Espagnol | Iniciar sesión |
| 🇮🇹 Italien | Accedi |
| 🇧🇷 Portugais | Entrar |
| 🇨🇳 Chinois | 登录 |
| 🇯🇵 Japonais | ログイン |
| 🇰🇷 Coréen | 로그인 |
| 🇮🇩 Indonésien | Masuk |

### Bouton Google

| Langue | Traduction |
|--------|------------|
| 🇫🇷 Français | Continuer avec Google |
| 🇬🇧 Anglais | Continue with Google |
| 🇪🇸 Espagnol | Continuar con Google |
| 🇮🇹 Italien | Continua con Google |
| 🇧🇷 Portugais | Continuar com Google |
| 🇨🇳 Chinois | 使用Google继续 |
| 🇯🇵 Japonais | Googleで続ける |
| 🇰🇷 Coréen | Google로 계속하기 |
| 🇮🇩 Indonésien | Lanjutkan dengan Google |

### Placeholders Email

| Langue | Traduction |
|--------|------------|
| 🇫🇷 Français | vous@exemple.com |
| 🇬🇧 Anglais | you@example.com |
| 🇪🇸 Espagnol | tu@ejemplo.com |
| 🇮🇹 Italien | tu@esempio.it |
| 🇧🇷 Portugais | voce@exemplo.com |
| 🇨🇳 Chinois | 你@示例.com |
| 🇯🇵 Japonais | you@example.com |
| 🇰🇷 Coréen | you@example.com |
| 🇮🇩 Indonésien | anda@contoh.com |

---

## 🔧 Ajouter une Nouvelle Traduction

### Étape 1 : Ajouter le Texte dans fr.json

```json
{
  "landing": {
    "nouvelle_section": {
      "titre": "Mon nouveau titre",
      "description": "Ma description"
    }
  }
}
```

### Étape 2 : Traduire dans Tous les Fichiers

Répéter dans `en.json`, `es.json`, `it.json`, etc.

### Étape 3 : Utiliser dans le Composant

```typescript
import { useTranslation } from "react-i18next";

function NewSection() {
  const { t } = useTranslation();

  return (
    <section>
      <h2>{t("landing.nouvelle_section.titre")}</h2>
      <p>{t("landing.nouvelle_section.description")}</p>
    </section>
  );
}
```

---

## 🔍 Bonnes Pratiques

### ✅ À Faire

1. **Toujours utiliser des clés descriptives**
   ```typescript
   // ✅ Bon
   t("landing.auth.login.title")

   // ❌ Mauvais
   t("text1")
   ```

2. **Organiser par sections logiques**
   ```json
   {
     "landing": { ... },
     "dashboard": { ... },
     "settings": { ... }
   }
   ```

3. **Garder la même structure dans tous les fichiers**
   - Tous les fichiers JSON doivent avoir les mêmes clés
   - Seules les valeurs changent

4. **Tester dans toutes les langues**
   - Vérifier que les textes ne débordent pas
   - Adapter les layouts si nécessaire

5. **Utiliser des placeholders appropriés**
   - Adapter les exemples à chaque culture
   - Ex: "Jean Dupont" (FR), "John Doe" (EN), "田中太郎" (JA)

### ❌ À Éviter

1. **Texte hardcodé**
   ```typescript
   // ❌ Mauvais
   <button>Se connecter</button>

   // ✅ Bon
   <button>{t("landing.auth.login_button")}</button>
   ```

2. **Concaténation de chaînes**
   ```typescript
   // ❌ Mauvais
   t("accept") + " " + t("terms")

   // ✅ Bon
   // Dans JSON: "accept_terms": "J'accepte les {terms}"
   t("accept_terms", { terms: t("terms") })
   ```

3. **Traductions manquantes**
   - Toujours vérifier que toutes les langues sont complètes
   - Utiliser le français comme langue de référence

---

## 📊 Statistiques

### Couverture des Traductions

| Composant | Clés | Langues | Total Traductions |
|-----------|------|---------|-------------------|
| Landing Page | ~150 | 9 | 1,350 |
| AuthModal | 20 | 9 | 180 |
| Dashboard | ~50 | 9 | 450 |
| **TOTAL** | **~220** | **9** | **~1,980** |

### Lignes de Code

- Fichiers JSON : **~300 lignes** par langue
- Total lignes traductions : **~2,700 lignes**
- Composants internationalisés : **15+**

---

## 🚀 Tests

### Tester le Changement de Langue

1. Ouvrir l'application : http://localhost:3000
2. Cliquer sur le sélecteur de langue dans le Header
3. Choisir une langue (ex: English)
4. Vérifier que toute l'interface change
5. Ouvrir le modal de connexion
6. Vérifier que le modal est aussi traduit
7. Rafraîchir la page → la langue persiste

### Vérifier la Persistance

```javascript
// Dans la console du navigateur
localStorage.getItem('language') // Doit retourner le code de langue
```

---

## 🔮 Évolutions Futures

### Langues Additionnelles Possibles
- 🇩🇪 Allemand (de)
- 🇷🇺 Russe (ru)
- 🇸🇦 Arabe (ar)
- 🇮🇳 Hindi (hi)
- 🇹🇷 Turc (tr)

### Améliorations Techniques
- [ ] Détection automatique de la langue du navigateur
- [ ] Traductions côté serveur pour le SEO
- [ ] Gestion des pluriels complexes
- [ ] Support RTL (right-to-left) pour l'arabe
- [ ] API de traduction pour l'administration

---

## 📚 Ressources

### Documentation
- [react-i18next](https://react.i18next.com/)
- [i18next](https://www.i18next.com/)

### Outils
- [Google Translate](https://translate.google.com/) - Traduction de base
- [DeepL](https://www.deepl.com/) - Traduction de qualité
- [i18n Ally](https://marketplace.visualstudio.com/items?itemName=Lokalise.i18n-ally) - Extension VSCode

### Standards
- [ISO 639-1](https://en.wikipedia.org/wiki/ISO_639-1) - Codes de langues
- [BCP 47](https://tools.ietf.org/html/bcp47) - Tags de langues

---

## ✅ Checklist pour Nouvelle Fonctionnalité

Quand vous ajoutez une nouvelle fonctionnalité :

- [ ] Identifier tous les textes à traduire
- [ ] Ajouter les clés dans `fr.json` (langue de référence)
- [ ] Traduire dans les 8 autres langues
- [ ] Remplacer le texte hardcodé par `t("cle")`
- [ ] Tester dans toutes les langues
- [ ] Vérifier le responsive (textes longs)
- [ ] Mettre à jour cette documentation
- [ ] Commit avec message descriptif

---

**Date de dernière mise à jour** : 11 novembre 2025
**Version** : 2.1
**Mainteneur** : Claude Code

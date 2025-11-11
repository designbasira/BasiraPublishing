# Guidelines BasiraPublishing

Ce dossier contient toutes les guidelines et bonnes pratiques pour le développement du projet BasiraPublishing.

## 📚 Documentation disponible

### Guidelines principales

- **[PROJECT-GUIDELINES.md](./PROJECT-GUIDELINES.md)** - Guide complet du projet
  - Vue d'ensemble
  - Architecture
  - Standards de code
  - Internationalisation (i18n)
  - Authentification
  - Intégrations OAuth
  - Déploiement
  - Sécurité

## 🎯 Par où commencer ?

### Pour les nouveaux développeurs

1. Lisez [PROJECT-GUIDELINES.md](./PROJECT-GUIDELINES.md) en entier
2. Configurez votre environnement local (voir [../SETUP.md](../SETUP.md))
3. Familiarisez-vous avec l'architecture (voir [../ARCHITECTURE.md](../ARCHITECTURE.md))

### Pour ajouter une fonctionnalité

1. Consultez les **Standards de code** dans PROJECT-GUIDELINES.md
2. Vérifiez l'**Architecture** pour comprendre où placer votre code
3. Suivez les conventions **i18n** pour les textes

### Pour corriger un bug

1. Identifiez le composant concerné dans l'architecture
2. Vérifiez les tests existants
3. Suivez les conventions de code

## 🔗 Liens utiles

### Documentation technique

- [Architecture](../ARCHITECTURE.md)
- [Authentification](../AUTHENTICATION-SETUP.md)
- [Internationalisation](../INTERNATIONALIZATION.md)
- [Système de projets](../PROJECTS-SYSTEM.md)
- [Performance & Optimisation](../PERFORMANCE-I18N-OPTIMIZATION.md)

### Guides OAuth

- [Instagram](../oauth-guides/INSTAGRAM.md)
- [Facebook](../oauth-guides/FACEBOOK.md)
- [TikTok](../oauth-guides/TIKTOK.md) 🚧
- [YouTube](../oauth-guides/YOUTUBE.md) 📋
- [Twitter/X](../oauth-guides/TWITTER.md) 📋

### Déploiement

- [Guide de déploiement](../DEPLOYMENT-GUIDE.md)
- [Vercel Configuration](../../vercel.json)

## 📋 Checklist pour les Pull Requests

Avant de soumettre une PR, assurez-vous que :

- [ ] Le code suit les standards de nommage
- [ ] Tous les textes utilisent i18n (pas de texte codé en dur)
- [ ] Les traductions sont complètes dans les 9 langues
- [ ] Les composants ont des loading states
- [ ] Les erreurs sont gérées avec try/catch
- [ ] Le code est testé localement
- [ ] Les variables sensibles sont dans .env
- [ ] La documentation est à jour

## 🌍 Internationalisation

### Langues supportées

| Code | Langue | État |
|------|--------|------|
| en | English | ✅ |
| fr | Français | ✅ |
| es | Español | ✅ |
| id | Bahasa Indonesia | ✅ |
| it | Italiano | ✅ |
| ja | 日本語 | ✅ |
| ko | 한국어 | ✅ |
| pt-BR | Português (Brasil) | ✅ |
| zh | 中文 | ✅ |

### Ajout d'une nouvelle langue

1. Créer `src/locales/{code}.json`
2. Copier la structure de `en.json`
3. Traduire toutes les clés
4. Ajouter dans `src/lib/i18n.ts`
5. Ajouter le flag dans `LanguageSelector.tsx`

## 🔌 Intégrations

### État des intégrations OAuth

| Plateforme | État | Documentation |
|-----------|------|---------------|
| Instagram | ✅ Fonctionnel | [Guide](../oauth-guides/INSTAGRAM.md) |
| Facebook | ✅ Fonctionnel | [Guide](../oauth-guides/FACEBOOK.md) |
| TikTok | 🚧 En cours | [Guide](../oauth-guides/TIKTOK.md) |
| YouTube | 📋 Planifié | - |
| Twitter/X | 📋 Planifié | - |
| LinkedIn | 📋 Planifié | - |
| Pinterest | 📋 Planifié | - |
| Snapchat | 📋 Planifié | - |
| WhatsApp | 📋 Planifié | - |
| Threads | 📋 Planifié | - |
| Reddit | 📋 Planifié | - |
| Telegram | 📋 Planifié | - |

## 🆘 Besoin d'aide ?

- Consultez le [CHANGELOG.md](../CHANGELOG.md) pour voir les dernières modifications
- Lisez les [FAQ](../README.md#faq) dans le README principal
- Consultez les guides spécifiques dans `/docs`

---

**Dernière mise à jour**: 12 novembre 2025

# Configuration du Provider AI - BasiraPublishing

## 🎯 Objectif

Activer un vrai provider d'IA (OpenAI ou Claude) pour remplacer le mode mock et obtenir de vraies générations de contenu.

**Date :** 23 décembre 2025
**Durée :** 15-30 minutes
**Coût estimé :** $10-50/mois selon l'utilisation

---

## 📊 État Actuel

- **Provider actif :** `mock` (réponses simulées)
- **Providers supportés :** OpenAI GPT-4, Anthropic Claude
- **Code :** ✅ Déjà implémenté dans `src/services/ai/AIContentService.ts`

---

## 🚀 Option 1 : OpenAI (GPT-4) - Recommandé

### Avantages
- ✅ Large adoption, documentation extensive
- ✅ Modèles puissants (GPT-4 Turbo, GPT-4)
- ✅ Bonnes performances prix/qualité
- ✅ Support multilingue excellent

### Tarification
- **GPT-4 Turbo :** ~$0.01 par 1000 tokens (~750 mots)
- **GPT-4 :** ~$0.03 par 1000 tokens
- **Estimation :** 100 générations/mois ≈ $5-15/mois

### Configuration

#### Étape 1 : Obtenir la clé API

1. Créer un compte sur [OpenAI Platform](https://platform.openai.com/signup)
2. Aller dans [API Keys](https://platform.openai.com/api-keys)
3. Cliquer "Create new secret key"
4. **Copier la clé** (format : `sk-proj-...`) et la sauvegarder

#### Étape 2 : Configurer les variables d'environnement

**Fichier `.env` (local) :**
```bash
# AI Provider Configuration
VITE_AI_PROVIDER=openai
VITE_OPENAI_API_KEY=sk-proj-votre-cle-ici
VITE_OPENAI_MODEL=gpt-4-turbo-preview
VITE_OPENAI_MAX_TOKENS=2000
```

**Fichier `.env.production` (production) :**
```bash
VITE_AI_PROVIDER=openai
VITE_OPENAI_API_KEY=sk-proj-votre-cle-production
VITE_OPENAI_MODEL=gpt-4-turbo-preview
VITE_OPENAI_MAX_TOKENS=2000
```

#### Étape 3 : Configurer Vercel

1. Aller sur [Vercel Dashboard](https://vercel.com/dashboard)
2. Sélectionner le projet `basira-publishing`
3. Settings → Environment Variables
4. Ajouter les variables :

| Name | Value | Environment |
|------|-------|-------------|
| `VITE_AI_PROVIDER` | `openai` | Production, Preview, Development |
| `VITE_OPENAI_API_KEY` | `sk-proj-...` | Production, Preview, Development |
| `VITE_OPENAI_MODEL` | `gpt-4-turbo-preview` | Production, Preview, Development |
| `VITE_OPENAI_MAX_TOKENS` | `2000` | Production, Preview, Development |

5. Redéployer l'application

#### Étape 4 : Vérifier la configuration

```bash
# En local
npm run dev

# Dans la console du navigateur
console.log(import.meta.env.VITE_AI_PROVIDER); // 'openai'
console.log(import.meta.env.VITE_OPENAI_API_KEY); // 'sk-proj-...'
```

#### Étape 5 : Tester

1. Ouvrir BasiraPublishing
2. Aller sur "Créer un Post"
3. Cliquer sur "✨ Générer avec IA"
4. Entrer un prompt : "Promouvoir notre nouveau produit éco-responsable"
5. Vérifier que la génération fonctionne avec du vrai contenu

---

## 🤖 Option 2 : Anthropic Claude - Alternative

### Avantages
- ✅ Excellent pour le contenu créatif
- ✅ Réponses plus longues et détaillées
- ✅ Meilleure compréhension du contexte
- ✅ Moins de "hallucinations"

### Tarification
- **Claude 3 Sonnet :** ~$0.003 par 1000 tokens
- **Claude 3 Opus :** ~$0.015 par 1000 tokens
- **Estimation :** 100 générations/mois ≈ $3-10/mois

### Configuration

#### Étape 1 : Obtenir la clé API

1. Créer un compte sur [Anthropic Console](https://console.anthropic.com/)
2. Aller dans [API Keys](https://console.anthropic.com/settings/keys)
3. Cliquer "Create Key"
4. **Copier la clé** (format : `sk-ant-...`) et la sauvegarder

#### Étape 2 : Variables d'environnement

**Fichier `.env` :**
```bash
# AI Provider Configuration
VITE_AI_PROVIDER=claude
VITE_ANTHROPIC_API_KEY=sk-ant-votre-cle-ici
VITE_ANTHROPIC_MODEL=claude-3-sonnet-20240229
VITE_ANTHROPIC_MAX_TOKENS=2000
```

#### Étape 3 : Configurer Vercel

Même processus qu'OpenAI, mais avec les variables :

| Name | Value |
|------|-------|
| `VITE_AI_PROVIDER` | `claude` |
| `VITE_ANTHROPIC_API_KEY` | `sk-ant-...` |
| `VITE_ANTHROPIC_MODEL` | `claude-3-sonnet-20240229` |
| `VITE_ANTHROPIC_MAX_TOKENS` | `2000` |

---

## 📋 Modèles Disponibles

### OpenAI

| Modèle | Performance | Coût | Use Case |
|--------|:-----------:|:----:|----------|
| `gpt-4-turbo-preview` | ⭐⭐⭐⭐⭐ | $$ | **Recommandé** - Meilleur rapport qualité/prix |
| `gpt-4` | ⭐⭐⭐⭐⭐ | $$$ | Qualité maximale |
| `gpt-3.5-turbo` | ⭐⭐⭐ | $ | Budget limité |

### Anthropic Claude

| Modèle | Performance | Coût | Use Case |
|--------|:-----------:|:----:|----------|
| `claude-3-sonnet-20240229` | ⭐⭐⭐⭐ | $ | **Recommandé** - Excellent rapport qualité/prix |
| `claude-3-opus-20240229` | ⭐⭐⭐⭐⭐ | $$ | Qualité maximale, contenu complexe |
| `claude-3-haiku-20240307` | ⭐⭐⭐ | $ | Rapide et économique |

---

## 🔧 Configuration Avancée

### Ajuster la Créativité (Temperature)

La température contrôle la créativité des réponses (0.0 = déterministe, 1.0 = très créatif).

**Pour modifier :**

1. Ouvrir `src/services/ai/AIContentService.ts`
2. Ligne 123 : `temperature: 0.7,`
3. Modifier selon vos besoins :
   - `0.3` - Contenu factuel, professionnel
   - `0.7` - **Recommandé** - Équilibre créativité/cohérence
   - `0.9` - Très créatif, original

### Ajuster la Longueur Maximale

Contrôle le nombre maximum de tokens générés.

**Ajouter dans `.env` :**
```bash
# 500 tokens ≈ 375 mots
VITE_OPENAI_MAX_TOKENS=500

# 2000 tokens ≈ 1500 mots (recommandé)
VITE_OPENAI_MAX_TOKENS=2000

# 4000 tokens ≈ 3000 mots (contenu long)
VITE_OPENAI_MAX_TOKENS=4000
```

### Limiter les Coûts

**1. Définir un budget mensuel**

OpenAI Dashboard → Usage limits → Set monthly budget

**2. Monitorer l'utilisation**

```typescript
// À ajouter dans AIContentService.ts
private async callOpenAI(systemPrompt: string, userPrompt: string): Promise<string> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    // ...
  });

  const data = await response.json();

  // Logger l'utilisation
  console.log('Tokens utilisés:', data.usage.total_tokens);
  console.log('Coût estimé:', (data.usage.total_tokens / 1000) * 0.01, '$');

  return data.choices[0].message.content;
}
```

**3. Caching côté client**

Sauvegarder les générations pour éviter de régénérer le même contenu.

---

## ✅ Checklist de Vérification

### Configuration Locale
- [ ] Fichier `.env` créé avec les bonnes variables
- [ ] Clé API valide et active
- [ ] Provider configuré (`openai` ou `claude`)
- [ ] Application redémarrée (`npm run dev`)

### Test Fonctionnel
- [ ] Génération de contenu fonctionne
- [ ] Réécriture de contenu fonctionne
- [ ] Génération de variantes fonctionne
- [ ] Suggestions d'amélioration fonctionnent
- [ ] Pas d'erreur dans la console

### Configuration Production (Vercel)
- [ ] Variables d'environnement ajoutées
- [ ] Application redéployée
- [ ] Tests en production réussis
- [ ] Monitoring des coûts activé

---

## 🐛 Dépannage

### Erreur : "Clé API non configurée"

**Cause :** Variable d'environnement manquante ou mal nommée

**Solution :**
```bash
# Vérifier le nom exact
echo $VITE_OPENAI_API_KEY

# Redémarrer le serveur dev
npm run dev
```

### Erreur : "Invalid API key"

**Cause :** Clé API invalide ou révoquée

**Solution :**
1. Vérifier que la clé n'a pas expiré
2. Générer une nouvelle clé sur la plateforme
3. Mettre à jour `.env`

### Erreur : "Rate limit exceeded"

**Cause :** Trop de requêtes en peu de temps

**Solution :**
1. Attendre quelques minutes
2. Augmenter le tier du compte API
3. Implémenter un rate limiting côté client

### Génération de contenu de mauvaise qualité

**Solutions :**
1. Améliorer les prompts dans `AIContentService.ts`
2. Augmenter le nombre de tokens max
3. Essayer un modèle plus performant (GPT-4 Turbo → GPT-4)

### Coûts trop élevés

**Solutions :**
1. Réduire `MAX_TOKENS` (2000 → 1000)
2. Utiliser un modèle moins cher (GPT-4 → GPT-3.5-turbo)
3. Cacher les réponses côté client
4. Passer à Claude (moins cher)

---

## 📊 Comparaison OpenAI vs Claude

| Critère | OpenAI GPT-4 | Claude Sonnet |
|---------|:------------:|:-------------:|
| **Qualité** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| **Vitesse** | ⭐⭐⭐ | ⭐⭐⭐⭐ |
| **Prix** | $$ | $ |
| **Créativité** | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| **Précision** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| **Documentation** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| **Limite contexte** | 128K tokens | 200K tokens |

**Recommandation :** Commencer avec **GPT-4 Turbo** (meilleur rapport qualité/prix).

---

## 🎯 Résumé en 5 Minutes

### Pour OpenAI
```bash
# 1. Obtenir la clé
Aller sur platform.openai.com → API Keys → Create new key

# 2. Créer .env
echo "VITE_AI_PROVIDER=openai" >> .env
echo "VITE_OPENAI_API_KEY=sk-proj-..." >> .env
echo "VITE_OPENAI_MODEL=gpt-4-turbo-preview" >> .env

# 3. Redémarrer
npm run dev

# 4. Tester
Créer un Post → Générer avec IA → Vérifier
```

### Pour Claude
```bash
# 1. Obtenir la clé
Aller sur console.anthropic.com → API Keys → Create Key

# 2. Créer .env
echo "VITE_AI_PROVIDER=claude" >> .env
echo "VITE_ANTHROPIC_API_KEY=sk-ant-..." >> .env
echo "VITE_ANTHROPIC_MODEL=claude-3-sonnet-20240229" >> .env

# 3. Redémarrer
npm run dev

# 4. Tester
Créer un Post → Générer avec IA → Vérifier
```

---

## 📚 Ressources

### OpenAI
- [Documentation API](https://platform.openai.com/docs/api-reference)
- [Modèles disponibles](https://platform.openai.com/docs/models)
- [Tarification](https://openai.com/pricing)
- [Usage Dashboard](https://platform.openai.com/usage)

### Anthropic Claude
- [Documentation API](https://docs.anthropic.com/claude/reference/getting-started-with-the-api)
- [Modèles disponibles](https://docs.anthropic.com/claude/docs/models-overview)
- [Tarification](https://www.anthropic.com/pricing)
- [Console Dashboard](https://console.anthropic.com/)

---

## ✨ Fonctionnalités IA dans BasiraPublishing

Une fois configuré, l'IA peut :

### 1. Générer du Contenu
- Posts optimisés par plateforme
- Adapte le ton (professionnel, casual, humoristique...)
- Inclut hashtags et emojis
- Respecte les limites de caractères

### 2. Réécrire du Contenu
- Améliorer la clarté
- Changer le ton
- Optimiser pour l'engagement
- Corriger la grammaire

### 3. Générer des Variantes
- 3-5 versions différentes du même message
- Angles différents
- Styles variés

### 4. Suggérer des Améliorations
- Grammaire et orthographe
- Engagement et call-to-action
- SEO et mots-clés
- Accessibilité

### 5. Générer des Idées
- Idées de contenu par thème
- Calendrier éditorial
- Tendances et sujets populaires

---

*Document créé le 23 décembre 2025 - Claude Code*

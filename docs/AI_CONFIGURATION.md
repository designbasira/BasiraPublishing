# Configuration de l'IA - BasiraPublishing

## Vue d'ensemble

BasiraPublishing intègre des services d'IA pour aider à la génération de contenu, suggestions d'amélioration et idées de posts. Le système supporte plusieurs providers :

- **OpenAI** (GPT-4, GPT-3.5)
- **Anthropic** (Claude 3)
- **Mock** (pour les tests/développement)

## Configuration rapide

### 1. Choisir un Provider

#### Option A : OpenAI (Recommandé)

1. Créer un compte sur [OpenAI Platform](https://platform.openai.com/)
2. Obtenir une clé API depuis [API Keys](https://platform.openai.com/api-keys)
3. Ajouter dans votre fichier `.env` :

```bash
VITE_AI_PROVIDER=openai
VITE_OPENAI_API_KEY=sk-your-openai-api-key-here
VITE_OPENAI_MODEL=gpt-4-turbo-preview
VITE_OPENAI_MAX_TOKENS=1000
```

**Modèles disponibles :**
- `gpt-4-turbo-preview` - Le plus performant (recommandé)
- `gpt-4` - Haute qualité mais plus lent
- `gpt-3.5-turbo` - Rapide et économique

**Coûts approximatifs (GPT-4 Turbo) :**
- Input: $0.01 / 1K tokens
- Output: $0.03 / 1K tokens
- ~500-1000 requêtes pour $10

#### Option B : Anthropic Claude

1. Créer un compte sur [Anthropic Console](https://console.anthropic.com/)
2. Obtenir une clé API
3. Ajouter dans votre `.env` :

```bash
VITE_AI_PROVIDER=anthropic
VITE_ANTHROPIC_API_KEY=sk-ant-your-anthropic-key-here
VITE_ANTHROPIC_MODEL=claude-3-sonnet-20240229
VITE_ANTHROPIC_MAX_TOKENS=1000
```

**Modèles disponibles :**
- `claude-3-opus-20240229` - Le plus puissant
- `claude-3-sonnet-20240229` - Équilibré (recommandé)
- `claude-3-haiku-20240307` - Rapide et économique

**Coûts approximatifs (Claude 3 Sonnet) :**
- Input: $0.003 / 1K tokens
- Output: $0.015 / 1K tokens

#### Option C : Mode Mock (Développement)

Pour tester sans consommer de crédits API :

```bash
VITE_AI_PROVIDER=mock
```

Le mode mock retourne des réponses simulées réalistes.

---

## Variables d'environnement

### OpenAI

| Variable | Description | Valeur par défaut | Obligatoire |
|----------|-------------|-------------------|-------------|
| `VITE_AI_PROVIDER` | Provider à utiliser | `mock` | Oui |
| `VITE_OPENAI_API_KEY` | Clé API OpenAI | - | Oui (si provider=openai) |
| `VITE_OPENAI_MODEL` | Modèle à utiliser | `gpt-4-turbo-preview` | Non |
| `VITE_OPENAI_MAX_TOKENS` | Tokens maximum par requête | `1000` | Non |

### Anthropic

| Variable | Description | Valeur par défaut | Obligatoire |
|----------|-------------|-------------------|-------------|
| `VITE_AI_PROVIDER` | Provider à utiliser | `mock` | Oui |
| `VITE_ANTHROPIC_API_KEY` | Clé API Anthropic | - | Oui (si provider=anthropic) |
| `VITE_ANTHROPIC_MODEL` | Modèle à utiliser | `claude-3-sonnet-20240229` | Non |
| `VITE_ANTHROPIC_MAX_TOKENS` | Tokens maximum par requête | `1000` | Non |

---

## Fonctionnalités IA disponibles

### 1. Génération de contenu

Génère du contenu optimisé pour chaque plateforme sociale :

```typescript
import { AIContentService } from '@/services/ai/AIContentService';

const response = await AIContentService.generateContent({
  prompt: 'Écrire un post sur les bienfaits du yoga',
  platform: 'instagram',
  tone: 'inspiring',
  language: 'fr',
  includeHashtags: true,
  includeEmojis: true,
  targetAudience: 'adultes 25-45 ans intéressés par le bien-être'
});

console.log(response.content); // Le post généré
console.log(response.hashtags); // Hashtags suggérés
console.log(response.estimatedEngagement); // 'low' | 'medium' | 'high'
```

**Plateformes supportées :**
- Instagram (2200 chars, style visuel)
- Facebook (style conversationnel)
- Twitter/X (280 chars max)
- LinkedIn (style professionnel)
- TikTok (style trendy)
- YouTube (titre + description SEO)

**Tons disponibles :**
- `professional` - Ton professionnel et expert
- `casual` - Décontracté et amical
- `humorous` - Avec humour
- `inspiring` - Inspirant et motivant
- `educational` - Pédagogique

### 2. Suggestions d'amélioration

Analyse un contenu existant et propose des améliorations :

```typescript
const suggestions = await AIContentService.getSuggestions(
  'Mon post à améliorer...',
  'instagram'
);

suggestions.forEach(suggestion => {
  console.log(`${suggestion.type}: ${suggestion.suggestion}`);
  console.log(`Raison: ${suggestion.reason}`);
  console.log(`Priorité: ${suggestion.priority}`);
});
```

**Types de suggestions :**
- `grammar` - Corrections grammaticales
- `engagement` - Améliorer l'engagement
- `clarity` - Clarifier le message
- `seo` - Optimisation SEO
- `accessibility` - Accessibilité

### 3. Idées de contenu

Génère des idées de posts basées sur un thème :

```typescript
const ideas = await AIContentService.getContentIdeas({
  theme: 'recettes végétariennes',
  platform: 'instagram',
  count: 5
});

ideas.forEach(idea => {
  console.log(`📌 ${idea.title}`);
  console.log(`   ${idea.description}`);
  console.log(`   Formats: ${idea.suggestedFormats.join(', ')}`);
});
```

### 4. Réécriture de contenu

Réécrit un contenu selon des instructions spécifiques :

```typescript
const rewritten = await AIContentService.rewriteContent({
  originalContent: 'Mon contenu original...',
  instruction: 'Rendre plus engageant et ajouter un call-to-action',
  platform: 'facebook'
});

console.log(rewritten);
```

---

## Optimisation des coûts

### Conseils pour réduire les coûts

1. **Utiliser le mode mock en développement**
   ```bash
   VITE_AI_PROVIDER=mock
   ```

2. **Ajuster max_tokens selon le besoin**
   - Posts courts (Twitter) : 500 tokens
   - Posts moyens (Instagram) : 1000 tokens
   - Posts longs (LinkedIn) : 1500 tokens

3. **Choisir le bon modèle**
   - OpenAI: `gpt-3.5-turbo` pour économiser
   - Anthropic: `claude-3-haiku` pour économiser

4. **Implémenter un cache**
   Le service met automatiquement en cache les résultats similaires.

5. **Limiter les requêtes**
   - Générer plusieurs variations en une seule requête
   - Utiliser `alternativeVersions` dans la réponse

---

## Limites et quotas

### OpenAI

- **Rate limits** (selon le tier)
  - Tier 1: 3,500 RPM (requests per minute)
  - Tier 2: 10,000 RPM
  - Tier 3+: Jusqu'à 10,000 RPM

- **Tokens limits**
  - GPT-4 Turbo: 128K tokens context
  - GPT-4: 8K tokens context
  - GPT-3.5 Turbo: 16K tokens context

### Anthropic

- **Rate limits**
  - Plan 1: 50 requests/minute
  - Plan 2: 1,000 requests/minute
  - Plan 3+: 2,000 requests/minute

- **Tokens limits**
  - Claude 3: 200K tokens context

---

## Gestion des erreurs

Le service gère automatiquement les erreurs courantes :

```typescript
try {
  const content = await AIContentService.generateContent({...});
} catch (error) {
  if (error.message.includes('API key')) {
    // Clé API invalide ou manquante
    console.error('Configurer VITE_OPENAI_API_KEY ou VITE_ANTHROPIC_API_KEY');
  } else if (error.message.includes('quota')) {
    // Quota dépassé
    console.error('Quota API dépassé, passer en mode mock temporairement');
  } else if (error.message.includes('rate limit')) {
    // Rate limit atteint
    console.error('Trop de requêtes, réessayer dans quelques secondes');
  }
}
```

**Fallback automatique :**
Si le provider principal échoue, le service bascule automatiquement en mode mock pour éviter de bloquer l'utilisateur.

---

## Sécurité

⚠️ **Important** :

1. **Ne jamais commiter les clés API** dans Git
2. Ajouter `.env` et `.env.local` dans `.gitignore`
3. Utiliser des clés API différentes pour dev/staging/prod
4. Révoquer immédiatement toute clé exposée
5. Configurer des limits de dépenses sur OpenAI/Anthropic
6. Monitorer l'utilisation régulièrement

### Rotation des clés

Recommandé tous les 90 jours :

1. Générer une nouvelle clé API
2. Mettre à jour `.env`
3. Redémarrer l'application
4. Vérifier que tout fonctionne
5. Révoquer l'ancienne clé

---

## Tests

### Tester avec mode mock

```bash
# .env.test
VITE_AI_PROVIDER=mock
```

### Tester avec de vraies APIs

```bash
# .env.development
VITE_AI_PROVIDER=openai
VITE_OPENAI_API_KEY=sk-test-...
```

Vérifier dans la console :
```typescript
console.log('AI Provider:', import.meta.env.VITE_AI_PROVIDER);
console.log('API Key configured:', !!import.meta.env.VITE_OPENAI_API_KEY);
```

---

## Dépannage

### L'IA ne répond pas

1. Vérifier `VITE_AI_PROVIDER` est défini
2. Vérifier la clé API est valide
3. Vérifier le quota API n'est pas dépassé
4. Vérifier la connexion internet
5. Vérifier les logs de la console

### Réponses de mauvaise qualité

1. Augmenter `temperature` pour plus de créativité (0.7 → 0.9)
2. Diminuer `temperature` pour plus de précision (0.7 → 0.5)
3. Ajuster `max_tokens` pour des réponses plus longues
4. Améliorer le prompt avec plus de contexte
5. Utiliser un modèle plus performant (GPT-4 au lieu de GPT-3.5)

### Erreurs de quota

```bash
Error: You exceeded your current quota
```

**Solutions :**
1. Ajouter des crédits sur OpenAI/Anthropic
2. Passer temporairement en mode mock
3. Réduire la fréquence des requêtes
4. Utiliser un modèle moins cher

---

## Monitoring

Surveiller l'utilisation de l'IA :

1. **Dashboard OpenAI** : https://platform.openai.com/usage
2. **Dashboard Anthropic** : https://console.anthropic.com/usage

Métriques recommandées :
- Nombre de requêtes par jour
- Coût par requête
- Temps de réponse moyen
- Taux d'erreur

---

## Support

- **Documentation OpenAI** : https://platform.openai.com/docs
- **Documentation Anthropic** : https://docs.anthropic.com/
- **Issues GitHub** : Rapporter les problèmes liés à l'intégration IA

---

## Mises à jour

Vérifier régulièrement :
- Nouveaux modèles disponibles
- Changements de tarification
- Mises à jour des APIs
- Nouvelles fonctionnalités

Dernière mise à jour : Décembre 2024

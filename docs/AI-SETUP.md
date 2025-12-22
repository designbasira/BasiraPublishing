# Configuration AI - BasiraPublishing

Guide pour activer la génération de contenu par IA dans BasiraPublishing.

---

## 🎯 Aperçu

BasiraPublishing peut utiliser l'intelligence artificielle pour :
- **Générer du contenu** automatiquement pour vos publications
- **Suggérer des améliorations** pour vos posts existants
- **Proposer des idées** de contenu basées sur votre thématique
- **Optimiser vos hashtags** et descriptions

## 🤖 Providers Disponibles

### 1. Mock (Par défaut)
- **Gratuit** - Pas besoin de clé API
- **Idéal pour tester** l'interface sans coûts
- Retourne des réponses simulées pré-définies

### 2. OpenAI (GPT-4)
- **Recommandé pour** : Créativité et génération variée
- **Modèle** : GPT-4 Turbo
- **Coût** : ~$0.01 par requête moyenne
- **Forces** : Très créatif, excellent pour les hashtags

### 3. Anthropic (Claude)
- **Recommandé pour** : Qualité et cohérence
- **Modèle** : Claude 3.5 Sonnet
- **Coût** : ~$0.015 par requête moyenne
- **Forces** : Meilleure compréhension du contexte, réponses structurées

---

## ⚙️ Configuration

### Option A : OpenAI (GPT-4)

#### 1. Obtenir une clé API

1. Aller sur https://platform.openai.com/api-keys
2. Se connecter ou créer un compte
3. Cliquer **"Create new secret key"**
4. Copier la clé (commence par `sk-...`)
5. ⚠️ **Sauvegarder dans un endroit sûr** - elle ne sera plus visible

#### 2. Configurer le projet

Dans votre fichier `.env` :

```bash
VITE_AI_PROVIDER=openai
VITE_OPENAI_API_KEY=sk-...votre_clé_ici
VITE_OPENAI_MODEL=gpt-4-turbo-preview
VITE_OPENAI_MAX_TOKENS=1000
```

#### 3. Redémarrer le serveur

```bash
npm run dev
```

---

### Option B : Anthropic (Claude)

#### 1. Obtenir une clé API

1. Aller sur https://console.anthropic.com/settings/keys
2. Se connecter ou créer un compte
3. Cliquer **"Create Key"**
4. Copier la clé (commence par `sk-ant-...`)
5. ⚠️ **Sauvegarder dans un endroit sûr**

#### 2. Configurer le projet

Dans votre fichier `.env` :

```bash
VITE_AI_PROVIDER=claude
VITE_ANTHROPIC_API_KEY=sk-ant-...votre_clé_ici
VITE_ANTHROPIC_MODEL=claude-3-5-sonnet-20241022
VITE_ANTHROPIC_MAX_TOKENS=1000
```

#### 3. Redémarrer le serveur

```bash
npm run dev
```

---

## 🧪 Tester la Configuration

### 1. Interface utilisateur

1. Aller dans **Créer une publication**
2. Cliquer sur l'icône **"✨ IA"** (en haut à droite)
3. Choisir une option :
   - **Générer du contenu** - Créer un post complet
   - **Suggérer des améliorations** - Améliorer un post existant
   - **Proposer des idées** - Obtenir des suggestions de sujets

### 2. Vérifier les logs

En mode développement, ouvrez la console du navigateur (F12) :

```javascript
// Devrait afficher
[AIContentService] Provider: openai (ou claude)
[AIContentService] Generating content...
[AIContentService] Content generated successfully
```

---

## 💰 Gestion des Coûts

### Estimer les coûts

**OpenAI GPT-4 Turbo:**
- Input: $10 / 1M tokens
- Output: $30 / 1M tokens
- **≈ $0.01 par génération** de post (500 tokens)

**Anthropic Claude 3.5 Sonnet:**
- Input: $3 / 1M tokens
- Output: $15 / 1M tokens
- **≈ $0.015 par génération** de post (1000 tokens)

### Limiter les coûts

1. **Ajuster MAX_TOKENS**
   ```bash
   VITE_OPENAI_MAX_TOKENS=500  # Réduit de moitié
   ```

2. **Utiliser le mode mock en développement**
   ```bash
   VITE_AI_PROVIDER=mock  # Gratuit
   ```

3. **Implémenter un cache** (futur)

---

## 🔧 Paramètres Avancés

### Modèles disponibles

**OpenAI:**
- `gpt-4-turbo-preview` (Recommandé) - Plus rapide, moins cher
- `gpt-4` - Meilleure qualité, plus cher
- `gpt-3.5-turbo` - Économique, qualité moindre

**Anthropic:**
- `claude-3-5-sonnet-20241022` (Recommandé) - Équilibre qualité/prix
- `claude-3-opus-20240229` - Meilleure qualité, plus cher
- `claude-3-haiku-20240307` - Économique, rapide

### Modifier le modèle

```bash
# OpenAI - Passer à GPT-3.5 (économique)
VITE_OPENAI_MODEL=gpt-3.5-turbo
VITE_OPENAI_MAX_TOKENS=500

# Anthropic - Passer à Haiku (économique)
VITE_ANTHROPIC_MODEL=claude-3-haiku-20240307
VITE_ANTHROPIC_MAX_TOKENS=500
```

---

## 🐛 Dépannage

### Erreur: "API key not configured"

**Cause:** La clé API n'est pas définie dans `.env`

**Solution:**
1. Vérifier que la clé est bien dans `.env`
2. Vérifier qu'elle commence par `VITE_`
3. Redémarrer le serveur (`npm run dev`)

### Erreur: "Invalid API key"

**Cause:** La clé API est incorrecte ou expirée

**Solution:**
1. Vérifier que la clé est complète (pas de coupure)
2. Régénérer une nouvelle clé sur le dashboard du provider
3. Vérifier que le compte a des crédits

### Erreur: "Rate limit exceeded"

**Cause:** Trop de requêtes en peu de temps

**Solution:**
1. Attendre quelques minutes
2. Vérifier les limites de votre plan
3. Ajouter un système de rate limiting (futur)

### L'IA génère du contenu hors sujet

**Cause:** Prompt pas assez précis

**Solution:**
1. Vérifier le fichier `src/services/ai/AIContentService.ts`
2. Améliorer les prompts dans les fonctions
3. Ajouter plus de contexte (thématique, ton, etc.)

---

## 📊 Monitoring

### Suivre l'utilisation

**OpenAI:**
- Dashboard: https://platform.openai.com/usage
- Voir les coûts en temps réel
- Définir des limites de dépenses

**Anthropic:**
- Dashboard: https://console.anthropic.com/settings/billing
- Suivre les crédits consommés
- Acheter des crédits à l'avance

### Logs en développement

```typescript
// Activer les logs détaillés
localStorage.setItem('debug', 'ai:*');

// Désactiver
localStorage.removeItem('debug');
```

---

## 🚀 Déploiement en Production

### Vercel

1. Aller sur https://vercel.com/dashboard
2. Projet > Settings > Environment Variables
3. Ajouter :
   - `VITE_AI_PROVIDER` = `openai` ou `claude`
   - `VITE_OPENAI_API_KEY` (ou `VITE_ANTHROPIC_API_KEY`)
   - `VITE_OPENAI_MODEL` (ou `VITE_ANTHROPIC_MODEL`)
   - `VITE_OPENAI_MAX_TOKENS` (ou `VITE_ANTHROPIC_MAX_TOKENS`)
4. Redéployer l'application

### Sécurité

⚠️ **Important:**
- ✅ Les clés API doivent être dans les variables d'environnement
- ✅ Utiliser `VITE_` prefix pour les variables côté client
- ❌ Ne JAMAIS committer les clés dans Git
- ❌ Ne JAMAIS partager les clés publiquement

---

## 📚 Ressources

### Documentation officielle

- **OpenAI:** https://platform.openai.com/docs
- **Anthropic:** https://docs.anthropic.com/claude/reference

### Support

- **OpenAI:** https://help.openai.com
- **Anthropic:** https://support.anthropic.com

### Pricing

- **OpenAI:** https://openai.com/pricing
- **Anthropic:** https://www.anthropic.com/pricing

---

## 🎯 Prochaines Étapes

Après avoir configuré l'IA :

1. ✅ Tester la génération de contenu
2. ✅ Essayer différents tons et styles
3. ✅ Intégrer dans votre workflow de création
4. 🚧 Configurer un cache pour réduire les coûts
5. 🚧 Ajouter des templates personnalisés
6. 🚧 Implémenter un système de feedback

---

**Version:** 2.1.0
**Dernière mise à jour:** 2025-12-23

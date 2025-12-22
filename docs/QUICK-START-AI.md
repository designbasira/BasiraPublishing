# Activer l'IA en 5 Minutes - BasiraPublishing

## 🚀 Démarrage Ultra-Rapide

### Option A : OpenAI (Recommandé)

```bash
# 1. Obtenir une clé API
# Aller sur https://platform.openai.com/api-keys
# Cliquer "Create new secret key"
# Copier la clé (sk-proj-...)

# 2. Ajouter dans .env (créer le fichier s'il n'existe pas)
cat >> .env << EOF
VITE_AI_PROVIDER=openai
VITE_OPENAI_API_KEY=sk-proj-VOTRE-CLE-ICI
VITE_OPENAI_MODEL=gpt-4-turbo-preview
VITE_OPENAI_MAX_TOKENS=2000
EOF

# 3. Redémarrer l'application
npm run dev

# 4. Tester
# Aller sur "Créer un Post" → "✨ Générer avec IA"
```

### Option B : Claude (Alternative)

```bash
# 1. Obtenir une clé API
# Aller sur https://console.anthropic.com/settings/keys
# Cliquer "Create Key"
# Copier la clé (sk-ant-...)

# 2. Ajouter dans .env
cat >> .env << EOF
VITE_AI_PROVIDER=claude
VITE_ANTHROPIC_API_KEY=sk-ant-VOTRE-CLE-ICI
VITE_ANTHROPIC_MODEL=claude-3-sonnet-20240229
VITE_ANTHROPIC_MAX_TOKENS=2000
EOF

# 3. Redémarrer
npm run dev
```

---

## 📋 Configuration Vercel (Production)

### Via Interface Web

1. Aller sur https://vercel.com/dashboard
2. Sélectionner le projet `basira-publishing`
3. Settings → Environment Variables
4. Ajouter :

**Pour OpenAI :**
```
VITE_AI_PROVIDER = openai
VITE_OPENAI_API_KEY = sk-proj-...
VITE_OPENAI_MODEL = gpt-4-turbo-preview
VITE_OPENAI_MAX_TOKENS = 2000
```

**Pour Claude :**
```
VITE_AI_PROVIDER = claude
VITE_ANTHROPIC_API_KEY = sk-ant-...
VITE_ANTHROPIC_MODEL = claude-3-sonnet-20240229
VITE_ANTHROPIC_MAX_TOKENS = 2000
```

5. Redéployer l'application

### Via CLI

```bash
# Installer Vercel CLI si pas déjà fait
npm i -g vercel

# Se connecter
vercel login

# Ajouter les variables (OpenAI)
vercel env add VITE_AI_PROVIDER
# Entrer: openai

vercel env add VITE_OPENAI_API_KEY
# Entrer: sk-proj-...

vercel env add VITE_OPENAI_MODEL
# Entrer: gpt-4-turbo-preview

vercel env add VITE_OPENAI_MAX_TOKENS
# Entrer: 2000

# Redéployer
vercel --prod
```

---

## ✅ Vérification

### Test Local

```bash
# 1. Vérifier les variables
npm run dev

# 2. Ouvrir la console du navigateur
# Appuyer sur F12

# 3. Vérifier la configuration
console.log(import.meta.env.VITE_AI_PROVIDER)
// Devrait afficher: "openai" ou "claude"

console.log(import.meta.env.VITE_OPENAI_API_KEY)
// Devrait afficher: "sk-proj-..." (ou undefined si Claude)
```

### Test Fonctionnel

1. Aller sur **Créer un Post**
2. Cliquer sur **"✨ Générer avec IA"**
3. Entrer un prompt : *"Promouvoir notre nouveau produit éco-responsable"*
4. Vérifier que la génération fonctionne

**Si ça marche :** ✅ Configuration réussie !

**Si erreur :** Voir la section Dépannage

---

## 🐛 Dépannage Rapide

### Erreur : "Clé API non configurée"

```bash
# Vérifier que la variable existe
echo $VITE_OPENAI_API_KEY

# Si vide, ajouter dans .env
echo "VITE_OPENAI_API_KEY=sk-proj-..." >> .env

# Redémarrer
npm run dev
```

### Erreur : "Invalid API key"

- Vérifier que la clé n'a pas de caractères en trop (espaces, retours à la ligne)
- Vérifier que la clé n'est pas révoquée sur le dashboard
- Générer une nouvelle clé

### L'IA retourne toujours du contenu mock

```bash
# Vérifier le provider
cat .env | grep VITE_AI_PROVIDER

# Devrait être "openai" ou "claude", pas "mock"

# Si mock, changer
sed -i 's/VITE_AI_PROVIDER=mock/VITE_AI_PROVIDER=openai/' .env

# Redémarrer
npm run dev
```

---

## 💰 Coûts Estimés

### OpenAI GPT-4 Turbo

- **Par génération :** ~$0.02 (2 cents)
- **100 générations :** ~$2
- **500 générations :** ~$10
- **1000 générations :** ~$20

### Claude Sonnet

- **Par génération :** ~$0.006 (0.6 cent)
- **100 générations :** ~$0.60
- **500 générations :** ~$3
- **1000 générations :** ~$6

**Budget recommandé :** $10-20/mois pour un usage normal

---

## 📚 Documentation Complète

Pour plus de détails, voir :
- [AI-PROVIDER-SETUP.md](AI-PROVIDER-SETUP.md) - Configuration détaillée
- [AI_CONFIGURATION.md](AI_CONFIGURATION.md) - Documentation technique

---

## ✨ Fonctionnalités Disponibles

Une fois configuré, vous pouvez :

1. **Générer du contenu** optimisé par plateforme
2. **Réécrire** du contenu existant
3. **Générer des variantes** (3-5 versions)
4. **Obtenir des suggestions** d'amélioration
5. **Générer des idées** de contenu

---

*Guide créé le 23 décembre 2025 - Claude Code*

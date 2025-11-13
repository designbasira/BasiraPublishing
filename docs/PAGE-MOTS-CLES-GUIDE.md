# 🔍 Page "Mots-Clés" - Guide d'Utilisation

**Date:** 2025-11-14
**Version:** 1.0

---

## 📋 Vue d'Ensemble

La page "Mots-Clés" permet de rechercher des mots-clés et hashtags tendance pour optimiser vos publications sur tous les réseaux sociaux.

### ✨ Fonctionnalités Principales

1. **Recherche par Plateforme** - Filtrez par réseau social
2. **Filtres Avancés** - Type, langue, hashtags tendance
3. **Résultats Détaillés** - Volume, engagement, tendance
4. **Historique** - Sauvegarde automatique des recherches
5. **Copie Rapide** - Copiez les hashtags en un clic

---

## 🎯 Comment Utiliser

### Étape 1 : Accéder à la Page

**Navigation :** Dashboard → Menu → **Mots-Clés**

**URL :** `http://localhost:3000/mots-cles`

---

### Étape 2 : Effectuer une Recherche

#### A. Entrer un Mot-Clé

```
┌─────────────────────────────────────┐
│ 🔍 Rechercher des mots-clés ou...  │
│                                     │
│   voyage                            │
└─────────────────────────────────────┘
```

**Exemples de recherches :**
- `voyage`
- `#fitness`
- `tech innovation`
- `recette facile`

#### B. Sélectionner les Plateformes

1. Cliquer sur **"Filtres"**
2. Le panel s'ouvre avec toutes les plateformes :

```
📸 Instagram    🎵 TikTok      👥 Facebook
📺 YouTube      🐦 Twitter     💼 LinkedIn
📌 Pinterest    🤖 Reddit
```

3. Cliquer pour sélectionner/désélectionner
4. **Ou** utiliser "Tout sélectionner" / "Tout effacer"

**Plateformes sélectionnées** = Badge coloré avec ✓

#### C. Configurer les Filtres (Optionnel)

**Type de contenu :**
- Tous
- Mots-clés seulement
- Hashtags seulement

**Langue :**
- Français
- English
- Español
- Deutsch
- Italiano
- Português
- العربية

**Options :**
- ☑️ Inclure hashtags tendance

#### D. Lancer la Recherche

Cliquer sur **✨ Rechercher**

**Ou** appuyer sur **ENTRÉE** dans le champ de recherche

---

### Étape 3 : Analyser les Résultats

#### Format des Résultats

Chaque suggestion affiche :

```
┌──────────────────────────────────────────────────────┐
│ 🔍 #voyage                                           │
│                                                      │
│ 🏷️ Hashtag  📸 Instagram                            │
│                                                      │
│ Volume: 125,000  |  Engagement: 65%  |  ⬆️ Tendance │
│ Compétition: Moyenne                                 │
│                                                      │
│                                         📋 Copier    │
└──────────────────────────────────────────────────────┘
```

**Informations affichées :**

1. **Texte** - Le mot-clé ou hashtag
2. **Type** - Badge "Hashtag" ou "Mot-clé"
3. **Plateforme** - Icône + nom (Instagram, TikTok, etc.)
4. **Volume** - Nombre de recherches/utilisations
5. **Engagement** - Score d'engagement (0-100%)
6. **Tendance** - ⬆️ Hausse | ⬇️ Baisse | ➡️ Stable
7. **Compétition** - Faible, Moyenne, Élevée

#### Hashtags Tendance

Si activés, affichés dans une section dédiée :

```
┌─────────────────────────────────────┐
│ 📈 Hashtags Tendance                │
│                                     │
│ ┌─────────────┐  ┌─────────────┐   │
│ │ #viral      │  │ #trending   │   │
│ │ 📸          │  │ 🎵          │   │
│ │ Volume: 1M  │  │ Volume: 850K│   │
│ │ Posts: 5.2K │  │ Posts: 4.1K │   │
│ │ Eng: 72%    │  │ Eng: 68%    │   │
│ └─────────────┘  └─────────────┘   │
└─────────────────────────────────────┘
```

---

### Étape 4 : Utiliser les Résultats

#### Copier un Hashtag/Mot-Clé

1. **Survole une suggestion** → Bouton "Copier" apparaît
2. **Cliquer sur "Copier"**
3. ✅ Toast : "Copié dans le presse-papier"

#### Copier Tous les Hashtags

1. Bouton en haut à droite : **"📋 Copier tous les hashtags"**
2. Copie tous les hashtags dans le presse-papier
3. Coller directement dans votre publication

**Format copié :**
```
#voyage #travel #wanderlust #explore #adventure
```

---

### Étape 5 : Historique des Recherches

#### Accéder à l'Historique

1. Cliquer sur **🕒 Historique**
2. Panel s'ouvre avec les 10 dernières recherches

```
┌─────────────────────────────────────────┐
│ 🕒 Historique des recherches            │
│                                         │
│ 🔍 voyage                               │
│    12 résultats • 14/11/2025           │
│    📸 🎵 👥                              │
│                                         │
│ 🔍 #fitness                             │
│    8 résultats • 13/11/2025            │
│    📸 🎵                                 │
└─────────────────────────────────────────┘
```

#### Réutiliser une Recherche

**Cliquer sur une recherche** → Tous les paramètres sont rechargés :
- Mot-clé
- Plateformes
- Langue
- Options

**Puis** cliquer "Rechercher" pour relancer

---

## 🎨 Interface Détaillée

### Barre de Recherche

```
┌──────────────────────────────────────────────────────────┐
│ 🔍 [Rechercher des mots-clés ou hashtags...]            │
│                                                          │
│ [Filtres]  [✨ Rechercher]  [🕒 Historique]             │
└──────────────────────────────────────────────────────────┘
```

### Panel Filtres (Déroulant)

```
─────────────────────────────────────────────────────────
🌍 Plateformes          [Tout sélectionner] [Tout effacer]

📸 Instagram ✓   🎵 TikTok ✓    👥 Facebook    📺 YouTube
🐦 Twitter      💼 LinkedIn     📌 Pinterest    🤖 Reddit

─────────────────────────────────────────────────────────
# Type de contenu  │  🌍 Langue      │  📈 Options
[Tous ▼]           │  [Français ▼]   │  ☑️ Inclure hashtags
                   │                 │     tendance
─────────────────────────────────────────────────────────
```

### Section Résultats

```
┌──────────────────────────────────────────────────────┐
│ 📊 Suggestions (24)        [📋 Copier tous hashtags] │
├──────────────────────────────────────────────────────┤
│                                                      │
│ 🔍 #voyage                                           │
│ 🏷️ Hashtag  📸 Instagram                           │
│ Volume: 125,000 | Engagement: 65% | Compétition: ⭐⭐│
│ ⬆️ Hausse                               [📋]        │
│                                                      │
├──────────────────────────────────────────────────────┤
│ ... (autres suggestions)                            │
└──────────────────────────────────────────────────────┘
```

---

## 📊 Comprendre les Métriques

### Volume

**Définition :** Nombre estimé de recherches/utilisations du mot-clé

**Interprétation :**
- **< 10,000** : Niche, peu recherché
- **10,000 - 100,000** : Populaire
- **> 100,000** : Très populaire

**Utilisation :**
- Volume élevé = Plus de visibilité potentielle
- Volume faible = Moins de compétition

### Engagement

**Définition :** Score d'interaction (likes, comments, shares)

**Échelle :** 0-100%

**Interprétation :**
- **40-60%** : Engagement moyen
- **60-80%** : Bon engagement
- **> 80%** : Excellent engagement

**Utilisation :**
- Engagement élevé = Audience active
- Prioriser les hashtags avec engagement > 60%

### Tendance

**Définition :** Évolution du mot-clé dans le temps

**Icônes :**
- ⬆️ **Hausse** (vert) : En croissance
- ➡️ **Stable** (gris) : Constant
- ⬇️ **Baisse** (rouge) : En déclin

**Utilisation :**
- Prioriser les tendances **⬆️** pour maximiser la visibilité
- Éviter les tendances **⬇️** sauf si niche spécifique

### Compétition

**Définition :** Niveau de concurrence pour ce mot-clé

**Niveaux :**
- **Faible** (vert) : Peu de créateurs l'utilisent
- **Moyenne** (jaune) : Modérément utilisé
- **Élevée** (rouge) : Très utilisé, difficile de se démarquer

**Stratégie :**
- **Débutant** : Viser compétition faible/moyenne
- **Confirmé** : Mélanger tous les niveaux
- **Expert** : Cibler compétition élevée pour grande visibilité

---

## 💡 Bonnes Pratiques

### 1. Recherche Efficace

**✅ Faire :**
- Utiliser des mots-clés spécifiques
- Tester plusieurs variations
- Combiner mots-clés et hashtags
- Rechercher en plusieurs langues

**❌ Éviter :**
- Mots-clés trop génériques
- Hashtags sans rapport avec le contenu
- Trop de hashtags (max 10-15)

### 2. Sélection des Plateformes

**Adapté au contenu :**
- **Photos** : Instagram, Pinterest
- **Vidéos courtes** : TikTok, Instagram Reels
- **Vidéos longues** : YouTube
- **Professionnel** : LinkedIn
- **Actualités** : Twitter

### 3. Optimisation des Hashtags

**Règle des 3 Niveaux :**
1. **3-5 hashtags populaires** (100K-1M)
   - Grande visibilité
2. **3-5 hashtags moyens** (10K-100K)
   - Audience ciblée
3. **3-5 hashtags niche** (<10K)
   - Communauté engagée

**Exemple :**
```
Populaires:  #travel #wanderlust #explore
Moyens:      #travelgram #travelphoto #voyage
Niche:       #traveleurope #backpackerslife #solotravel
```

### 4. Mise à Jour Régulière

- **Rechercher chaque semaine** pour trouver nouvelles tendances
- **Vérifier l'historique** pour voir ce qui a fonctionné
- **Adapter selon les résultats** de vos publications

---

## 🔧 Cas d'Usage

### Cas 1 : Lancement d'un Produit

**Objectif :** Maximiser la visibilité

**Stratégie :**
1. Rechercher `[nom produit]`
2. Sélectionner : Instagram, TikTok, Facebook
3. Type : Tous
4. Inclure hashtags tendance : ✓

**Résultat :**
- Mix de mots-clés et hashtags
- Tendances actuelles incluses
- Multi-plateformes

### Cas 2 : Contenu Éducatif

**Objectif :** Toucher une audience qualifiée

**Stratégie :**
1. Rechercher `tutorial [sujet]`
2. Sélectionner : YouTube, LinkedIn
3. Type : Mots-clés
4. Langue : English

**Résultat :**
- Mots-clés professionnels
- Plateformes adaptées

### Cas 3 : Contenu Viral

**Objectif :** Tendances et engagement

**Stratégie :**
1. Rechercher `trending`
2. Sélectionner : TikTok, Instagram
3. Type : Hashtags
4. Inclure hashtags tendance : ✓

**Résultat :**
- Hashtags populaires
- Tendances actuelles
- Format viral

---

## 📱 Utilisation Mobile

### Responsive

La page s'adapte aux petits écrans :

**Mobile :**
- Filtres empilés verticalement
- Résultats en liste
- Boutons tactiles optimisés

**Tablette :**
- Grille 2 colonnes pour hashtags tendance
- Filtres sur 2 colonnes

**Desktop :**
- Grille 3 colonnes
- Filtres sur 3 colonnes
- Historique en sidebar

---

## 🚀 Prochaines Évolutions

### Phase 1 : Données Statiques (Actuel)

✅ Données simulées réalistes
✅ Interface complète
✅ Filtres et historique

### Phase 2 : Intégration APIs (À venir)

🔄 **TikTok Keyword Research API**
- Données réelles de volume
- Tendances TikTok

🔄 **Instagram Graph API**
- Hashtags populaires
- Insights publics

🔄 **YouTube Data API**
- Mots-clés de recherche
- Tags populaires

### Phase 3 : Fonctionnalités Avancées

📋 **Collections de Hashtags**
- Sauvegarder des ensembles
- Réutiliser rapidement

📊 **Analytics**
- Performance des hashtags utilisés
- Suggestions basées sur vos stats

🤖 **IA Suggesti ons**
- Génération automatique via GPT
- Optimisation personnalisée

---

## ❓ FAQ

### Q: Combien de hashtags puis-je copier ?

**R:** Tous ! Le bouton "Copier tous les hashtags" copie l'ensemble des hashtags trouvés.

### Q: Les données sont-elles en temps réel ?

**R:** Actuellement, les données sont simulées de manière réaliste. L'intégration des APIs officielles est prévue en Phase 2.

### Q: Puis-je sauvegarder mes recherches ?

**R:** Oui ! Chaque recherche est automatiquement sauvegardée dans votre historique (accessible via le bouton "Historique").

### Q: Combien de plateformes puis-je sélectionner ?

**R:** Autant que vous voulez ! Vous pouvez rechercher sur une seule ou toutes les plateformes en même temps.

### Q: Les résultats sont-ils limités ?

**R:** Oui, à 50 suggestions maximum pour garder des résultats pertinents et rapides.

---

## 📞 Support

**Problème rencontré ?**

1. Vérifier la console navigateur (F12)
2. Vérifier la connexion Supabase
3. Consulter ce guide
4. Créer une issue GitHub

---

## 🎉 C'est Parti !

**Accédez à la page :**
```
http://localhost:3000/mots-cles
```

**Ou** via le menu : **Dashboard → Mots-Clés**

**Bonne recherche ! 🔍**

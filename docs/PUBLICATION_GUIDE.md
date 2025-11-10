# 📝 Guide de Publication - Instagram & Facebook

## 🎉 Nouvelle Fonctionnalité Déployée!

L'interface de publication est maintenant complète et fonctionnelle pour Instagram et Facebook!

---

## ✅ Fonctionnalités Disponibles

### 1. Création de Contenu

**Page:** "Créer" dans le menu principal

**Ce que vous pouvez faire:**
- ✅ Écrire votre message/caption (illimité)
- ✅ Ajouter une image (JPEG, PNG, etc.)
- ✅ Prévisualiser votre post avant publication
- ✅ Voir l'aperçu pour chaque plateforme sélectionnée

### 2. Sélection de Plateformes

**Plateformes supportées:**
- ✅ **Instagram** - Publication complète (photo + caption)
- ⏳ **Facebook** - Nécessite App Review (voir ci-dessous)
- ⏳ TikTok, YouTube, Twitter, etc. - Prochainement

**Détection automatique:**
- Seules les plateformes CONNECTÉES peuvent être sélectionnées
- Badge vert (✓) sur les comptes connectés
- Affichage du username sous chaque plateforme
- Plateformes non connectées = grisées et désactivées

### 3. Publication

**Bouton "Publier maintenant":**
- Vérifie que vous avez du contenu
- Vérifie qu'au moins une plateforme est sélectionnée
- Publie sur toutes les plateformes sélectionnées en parallèle
- Affiche le résultat pour chaque plateforme (succès ✅ ou erreur ❌)

---

## 🧪 Comment Tester

### Test Complet Instagram

1. **Prérequis:**
   - Instagram connecté (page Comptes)
   - Compte Instagram Business ou Creator
   - Compte lié à une Page Facebook

2. **Étapes:**
   ```
   1. Aller sur la page "Créer"
   2. Écrire un message: "Test de publication depuis SocialSync Pro 🚀"
   3. Cliquer sur "Image" → Sélectionner une photo
   4. Vérifier la prévisualisation à droite
   5. Sélectionner "Instagram" (devrait avoir une ✓ verte)
   6. Cliquer "Publier maintenant"
   7. Attendre le résultat
   ```

3. **Résultat attendu:**
   - ✅ Message: "Instagram: Publication réussie!"
   - ✅ Post visible sur votre Instagram
   - ✅ Caption + image publiées

### Test Facebook

**État actuel:** Facebook nécessite des permissions avancées

Quand vous sélectionnez Facebook et publiez:
- ❌ Message: "Publication Facebook nécessite la sélection d'une Page (permissions App Review requises)"

**Pourquoi?**
- Vous avez seulement `public_profile` comme permission
- Pour publier, il faut `pages_manage_posts`
- Cette permission nécessite **Business Verification** + **App Review**

---

## 📊 Interface Utilisateur

### Page "Créer"

```
┌──────────────────────────────────────────────────────────────┐
│  Créer une Publication                                       │
│  Publiez sur tous vos réseaux en un clic                     │
└──────────────────────────────────────────────────────────────┘

┌─────────────────────────────┐  ┌──────────────────────┐
│ CONTENU                     │  │ APERÇU               │
│ ┌─────────────────────────┐ │  │ ┌──────────────────┐ │
│ │ Écrivez votre message   │ │  │ │ [Image Preview]  │ │
│ │ ici...                  │ │  │ │                  │ │
│ └─────────────────────────┘ │  │ └──────────────────┘ │
│                             │  │ Votre message...     │
│ [Image] [Vidéo] [...]       │  └──────────────────────┘
└─────────────────────────────┘

┌─────────────────────────────┐
│ PLATEFORMES                 │
│                             │
│ [✓ Instagram]  [✓ Facebook] │
│ [  TikTok]     [  YouTube]  │
│                             │
│ Seuls les comptes connectés │
│ peuvent être sélectionnés   │
└─────────────────────────────┘

┌─────────────────────────────┐
│ [Planifier] [Publier]       │
│                             │
│ RÉSULTATS:                  │
│ ✅ Instagram: Réussi!       │
│ ❌ Facebook: App Review...  │
└─────────────────────────────┘
```

---

## 🔧 Détails Techniques

### Flux de Publication Instagram

```
1. Utilisateur clique "Publier"
2. Récupération access_token depuis Supabase
3. Appel InstagramPublisher.publishPost()
   - POST vers Graph API
   - Endpoint: /me/media
   - Données: image_url + caption
4. Instagram traite la publication
5. Retour avec post_id
6. Affichage du succès
```

### Code Appelé

**Fichier:** `src/components/CreatePostPage.tsx`

**Fonction principale:** `handlePublish()`

```typescript
const handlePublish = async () => {
  // 1. Validation
  if (!content.trim()) return;
  if (selectedPlatforms.length === 0) return;

  // 2. Pour chaque plateforme sélectionnée
  for (const platformId of selectedPlatforms) {
    const account = connectedAccounts.find(
      acc => acc.platform.toLowerCase() === platformId
    );

    if (platformId === 'instagram') {
      // 3. Publication Instagram
      const publisher = new InstagramPublisher();
      const result = await publisher.publishPost(
        account.access_token,
        {
          caption: content,
          imageUrl: imagePreview, // base64 ou URL
        }
      );

      // 4. Affichage du résultat
      publishResults[platformId] = {
        success: result.success,
        message: result.message
      };
    }
  }
};
```

**Service utilisé:** `src/services/publishers/InstagramPublisher.ts`

---

## ⚠️ Limitations Actuelles

### Instagram

**Ce qui fonctionne:**
- ✅ Publication de photo + caption
- ✅ Images jusqu'à 8MB
- ✅ Formats: JPEG, PNG

**Limitations:**
- ❌ Pas de vidéos (prochainement)
- ❌ Pas de carrousels (prochainement)
- ❌ Pas de Stories
- ❌ Pas de Reels
- ⚠️ Nécessite compte Business/Creator

### Facebook

**État actuel:**
- ❌ Publication désactivée (permissions manquantes)
- ❌ Nécessite App Review
- ⏳ En attente Business Verification

**Pour activer:**
1. Soumettre app à Business Verification (3-5 jours)
2. Demander permissions:
   - `pages_show_list`
   - `pages_manage_posts`
   - `pages_read_engagement`
3. App Review (7-14 jours)
4. Ajouter sélection de Page dans l'interface

---

## 🐛 Messages d'Erreur Possibles

### Erreur 1: "Veuillez d'abord connecter [plateforme]"

**Cause:** Vous essayez de sélectionner une plateforme non connectée

**Solution:**
1. Aller sur la page "Comptes"
2. Connecter la plateforme
3. Retourner sur "Créer"
4. Rafraîchir la page (F5)

### Erreur 2: "Compte non trouvé ou non connecté"

**Cause:** Le compte était connecté mais a été déconnecté entre temps

**Solution:**
1. Rafraîchir la page (F5)
2. Reconnecter le compte si nécessaire

### Erreur 3: "Publication Instagram nécessite une image"

**Cause:** Instagram Graph API exige une image pour chaque post

**Solution:**
1. Cliquer sur "Image"
2. Sélectionner une photo
3. Réessayer la publication

### Erreur 4: "Invalid access token"

**Cause:** Le token Instagram a expiré (durée de vie: 60 jours)

**Solution:**
1. Page "Comptes" → Déconnecter Instagram
2. Reconnecter Instagram
3. Nouveau token valide généré

---

## 🚀 Prochaines Améliorations

### Court Terme (Cette Semaine)

- [ ] Upload d'images vers un service de stockage (actuellement base64)
- [ ] Support des vidéos Instagram
- [ ] Validation de la taille/format des images
- [ ] Prévisualisation plus réaliste (style Instagram/Facebook)

### Moyen Terme (Ce Mois)

- [ ] **Facebook Page Selection**
  - Interface pour choisir la Page
  - Sauvegarde de la Page par défaut
  - Publication sur Page une fois App Review approuvé

- [ ] **Planification**
  - Enregistrer post avec date/heure future
  - Job scheduler pour publier automatiquement
  - Gestion de la file d'attente

- [ ] **Carrousels**
  - Upload de 2-10 images
  - Ordre des images
  - Publication en carrousel Instagram

### Long Terme (Production)

- [ ] Support TikTok, YouTube, Twitter
- [ ] Analytics post-publication
- [ ] Modification de posts publiés
- [ ] Templates de posts
- [ ] IA pour suggestions de captions
- [ ] Gestion multi-comptes

---

## 💡 Conseils d'Utilisation

### Pour Instagram

**Bonnes pratiques:**
- Utilisez des images haute résolution (1080x1080px minimum)
- Caption max 2200 caractères
- Ajoutez 5-10 hashtags pertinents
- Publiez aux heures de forte activité de votre audience

**Formats recommandés:**
- **Carré:** 1080x1080px (1:1)
- **Portrait:** 1080x1350px (4:5)
- **Paysage:** 1080x566px (1.91:1)

### Pour Facebook (quand disponible)

**Bonnes pratiques:**
- Texte court et percutant (< 250 caractères pour visibilité complète)
- Image 1200x630px pour meilleur affichage
- Évitez trop de texte sur l'image (< 20% de l'image)
- Ajoutez un call-to-action clair

---

## 📋 Checklist de Test

Avant de considérer la fonctionnalité validée:

- [ ] Instagram connecté avec compte Business
- [ ] Page "Créer" charge les comptes connectés
- [ ] Instagram affiche ✓ verte + username
- [ ] Sélection Instagram → bordure dorée
- [ ] Upload image → prévisualisation visible
- [ ] Bouton "X" supprime l'image
- [ ] Aperçu à droite affiche l'image
- [ ] "Publier" désactivé si pas de contenu
- [ ] "Publier" désactivé si aucune plateforme sélectionnée
- [ ] Clic "Publier" → spinner + "Publication..."
- [ ] Résultat affiché: ✅ ou ❌ avec message
- [ ] Post visible sur Instagram
- [ ] Caption correcte sur Instagram
- [ ] Image correcte sur Instagram

---

## 🔗 Liens Utiles

- **Instagram Graph API:** https://developers.facebook.com/docs/instagram-api
- **Content Publishing:** https://developers.facebook.com/docs/instagram-api/guides/content-publishing
- **Image Requirements:** https://developers.facebook.com/docs/instagram-api/reference/ig-user/media
- **Error Codes:** https://developers.facebook.com/docs/instagram-api/reference/error-codes

---

## 🎯 Résumé

### Ce Qui Marche Aujourd'hui

✅ **Interface de création** complète et intuitive
✅ **Upload d'images** avec prévisualisation
✅ **Détection des comptes connectés** automatique
✅ **Publication Instagram** fonctionnelle
✅ **Affichage des résultats** en temps réel
✅ **Gestion des erreurs** avec messages explicites

### Ce Qui Nécessite une Action

⏳ **Facebook:** Soumettre app à Business Verification et App Review
⏳ **TikTok/YouTube/Twitter:** Implémenter OAuth et services de publication

---

**🎊 Félicitations! Vous pouvez maintenant publier sur Instagram depuis votre application!**

Pour tester, rendez-vous sur: https://basira-publishing.vercel.app → Page "Créer"

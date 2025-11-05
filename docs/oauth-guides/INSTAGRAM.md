# Guide d'Intégration Instagram

**Plateforme:** Instagram
**Difficulté:** ⭐⭐⭐ (Moyenne)
**Temps estimé:** 4-6 heures
**Priorité:** ⭐⭐⭐ (Haute - À faire en premier)

---

## 🎯 Vue d'Ensemble

Instagram utilise l'**Instagram Graph API** qui passe par **Facebook** (Meta). Vous devez donc créer une application Facebook qui aura accès à Instagram.

### Ce Que Vous Allez Faire

1. ✅ Créer une app Facebook
2. ✅ Configurer Instagram Graph API
3. ✅ Obtenir les credentials OAuth
4. ✅ Tester la connexion
5. ✅ Implémenter la publication

---

## 📋 Prérequis IMPORTANTS

### ⚠️ Compte Instagram Business ou Creator

**VOUS DEVEZ avoir :**
- Un compte Instagram **Business** ou **Creator** (pas Personnel)
- Ce compte doit être lié à une **Page Facebook**

### Comment Vérifier/Convertir

1. **Ouvrir Instagram** sur téléphone
2. **Aller dans Paramètres** → Compte
3. **Vérifier le type** :
   - Si "Compte Personnel" → Passer en Business
   - Si "Compte Business/Creator" → ✅ OK

4. **Pour passer en Business** :
   ```
   Paramètres → Compte → Passer au compte professionnel
   → Choisir "Créateur" ou "Entreprise"
   → Suivre les étapes
   ```

5. **Lier à une Page Facebook** :
   ```
   Paramètres → Compte → Pages liées
   → Créer ou connecter une Page Facebook
   ```

**⚠️ Sans ça, l'API Instagram ne fonctionnera PAS !**

---

## 📝 ÉTAPE 1 : Créer une Application Facebook

### 1.1 Aller sur Facebook Developers

URL : https://developers.facebook.com

1. Connectez-vous avec votre compte Facebook
2. Cliquez sur **"Mes Apps"** (ou "My Apps")
3. Cliquez sur **"Créer une app"**

### 1.2 Choisir le Type d'App

Sélectionnez : **"Business"** ou **"Consumer"**

**Recommandation :** Choisissez **"Consumer"** pour commencer

### 1.3 Remplir les Informations

```
Nom de l'app : BasiraPublishing (ou votre nom)
Email de contact : votre@email.com
```

Cliquez sur **"Créer l'app"**

### 1.4 Dashboard de l'App

Vous êtes maintenant sur le dashboard de votre app !

**Notez :**
- **App ID** (en haut à gauche) → Vous en aurez besoin
- **App Secret** (dans Paramètres → Général) → À noter aussi

---

## 📝 ÉTAPE 2 : Ajouter Instagram Graph API

### 2.1 Ajouter le Produit Instagram

1. Dans le dashboard de votre app
2. Section **"Produits"** (ou "Products") dans la barre latérale
3. Cherchez **"Instagram Graph API"**
4. Cliquez sur **"Configurer"** (ou "Set up")

### 2.2 Ajouter Facebook Login (Requis)

Instagram nécessite aussi Facebook Login :

1. Cherchez **"Facebook Login"**
2. Cliquez sur **"Configurer"**
3. Choisissez **"Web"**

### 2.3 Configurer les URLs de Redirection

**Très Important !** Ajoutez ces URLs :

1. Allez dans **"Facebook Login"** → **"Paramètres"**

2. **URI de redirection OAuth valides** :
   ```
   http://localhost:3000/auth/callback/instagram
   https://votre-domaine.vercel.app/auth/callback/instagram
   ```

3. **Cliquez sur "Enregistrer les modifications"**

---

## 📝 ÉTAPE 3 : Configurer les Permissions

### 3.1 Permissions Instagram Requises

Dans **"Produits"** → **"Instagram Graph API"** → **"Permissions"**

Activez ces permissions :
- ✅ `instagram_basic`
- ✅ `instagram_content_publish`
- ✅ `pages_show_list`
- ✅ `pages_read_engagement`

### 3.2 Mode de Développement

Par défaut, votre app est en **"Mode développement"**.

**C'est PARFAIT pour commencer !**
- Vous pouvez tester avec votre propre compte
- Pas besoin de Review de Facebook
- Limité à 25 testeurs max

**Plus tard**, vous pourrez soumettre pour Review si vous voulez que d'autres utilisateurs l'utilisent.

---

## 📝 ÉTAPE 4 : Récupérer les Credentials

### 4.1 App ID et App Secret

1. Allez dans **"Paramètres"** → **"Général"**
2. Copiez :
   - **Identifiant de l'app** (App ID)
   - **Clé secrète de l'app** (App Secret) - Cliquez sur "Afficher"

### 4.2 Ajouter dans .env

Ouvrez votre fichier `.env` :

```env
# Instagram OAuth (via Facebook)
VITE_INSTAGRAM_CLIENT_ID=VOTRE_APP_ID_ICI
VITE_INSTAGRAM_CLIENT_SECRET=VOTRE_APP_SECRET_ICI

# Facebook (même credentials)
VITE_FACEBOOK_APP_ID=VOTRE_APP_ID_ICI
VITE_FACEBOOK_APP_SECRET=VOTRE_APP_SECRET_ICI
```

**⚠️ Remplacez par vos vraies valeurs !**

### 4.3 Redémarrer le Serveur

```bash
# Arrêtez le serveur (Ctrl+C)
# Relancez
npm run dev
```

**Important :** Les variables .env ne sont chargées qu'au démarrage !

---

## 📝 ÉTAPE 5 : Tester OAuth

### 5.1 Lancer l'Application

```bash
npm run dev
# Ouvre http://localhost:3000
```

### 5.2 Aller sur la Page Comptes

1. Cliquez sur **"Comptes"** dans le menu
2. Trouvez **"Instagram"**
3. Cliquez sur **"Connecter"**

### 5.3 Autoriser l'Application

Vous serez redirigé vers Facebook :
1. Connectez-vous si nécessaire
2. **Sélectionnez votre Page Facebook** liée à Instagram
3. **Autorisez toutes les permissions**
4. Cliquez sur **"Continuer"**

### 5.4 Vérifier le Retour

Vous devriez :
1. Être redirigé vers votre app
2. Voir un message de succès
3. Instagram apparaît comme **"Connecté"** ✅

### 5.5 Vérifier dans Supabase

1. Ouvrez votre Dashboard Supabase
2. Allez dans **"Table Editor"** → `social_connections`
3. Vous devriez voir une ligne avec :
   ```
   platform: instagram
   username: votre_username
   access_token: (chiffré si migration faite)
   connected: true
   ```

**✅ Si vous voyez ça, OAuth fonctionne !**

---

## 📝 ÉTAPE 6 : Implémenter la Publication

Maintenant qu'OAuth fonctionne, implémentons la publication.

### 6.1 Créer le Publisher Instagram

Créez le fichier `src/services/publishers/InstagramPublisher.ts` :

```typescript
/**
 * Publisher pour Instagram
 *
 * @description Gère la publication de contenu sur Instagram via Graph API
 * @documentation https://developers.facebook.com/docs/instagram-api/guides/content-publishing
 */

import { createModuleLogger } from '../../utils/logger';
import type { SocialPlatform } from '../../types/social';

const log = createModuleLogger('InstagramPublisher');

/**
 * Résultat d'une publication
 */
export interface PublishResult {
  success: boolean;
  postId?: string;
  error?: string;
}

/**
 * Contenu à publier
 */
export interface PostContent {
  text: string;
  imageUrl?: string;
  videoUrl?: string;
}

/**
 * Instagram Publisher
 */
export class InstagramPublisher {
  private readonly baseUrl = 'https://graph.facebook.com/v18.0';

  /**
   * Publie une image sur Instagram
   *
   * @param {string} accessToken - Token d'accès Instagram
   * @param {string} instagramAccountId - ID du compte Instagram Business
   * @param {PostContent} content - Contenu à publier
   * @returns {Promise<PublishResult>} Résultat de la publication
   *
   * @example
   * const result = await publisher.publishImage(token, accountId, {
   *   text: 'Mon post Instagram !',
   *   imageUrl: 'https://example.com/image.jpg'
   * });
   */
  async publishImage(
    accessToken: string,
    instagramAccountId: string,
    content: PostContent
  ): Promise<PublishResult> {
    try {
      log.info('Publishing image to Instagram', {
        accountId: instagramAccountId,
        hasImage: !!content.imageUrl,
      });

      if (!content.imageUrl) {
        return {
          success: false,
          error: 'Image URL is required',
        };
      }

      // Étape 1 : Créer le container (prépare le post)
      const containerId = await this.createMediaContainer(
        accessToken,
        instagramAccountId,
        content
      );

      if (!containerId) {
        return {
          success: false,
          error: 'Failed to create media container',
        };
      }

      // Étape 2 : Publier le container
      const publishResult = await this.publishMediaContainer(
        accessToken,
        instagramAccountId,
        containerId
      );

      log.info('Instagram publication successful', { postId: publishResult.postId });

      return publishResult;
    } catch (error) {
      log.error('Failed to publish to Instagram', error as Error);
      return {
        success: false,
        error: (error as Error).message,
      };
    }
  }

  /**
   * Crée un media container Instagram
   *
   * @private
   */
  private async createMediaContainer(
    accessToken: string,
    instagramAccountId: string,
    content: PostContent
  ): Promise<string | null> {
    try {
      const url = `${this.baseUrl}/${instagramAccountId}/media`;

      const params = new URLSearchParams({
        image_url: content.imageUrl!,
        caption: content.text,
        access_token: accessToken,
      });

      const response = await fetch(`${url}?${params.toString()}`, {
        method: 'POST',
      });

      if (!response.ok) {
        const error = await response.json();
        log.error('Failed to create media container', new Error(JSON.stringify(error)));
        return null;
      }

      const data = await response.json();
      return data.id;
    } catch (error) {
      log.error('Error creating media container', error as Error);
      return null;
    }
  }

  /**
   * Publie un media container
   *
   * @private
   */
  private async publishMediaContainer(
    accessToken: string,
    instagramAccountId: string,
    creationId: string
  ): Promise<PublishResult> {
    try {
      const url = `${this.baseUrl}/${instagramAccountId}/media_publish`;

      const params = new URLSearchParams({
        creation_id: creationId,
        access_token: accessToken,
      });

      const response = await fetch(`${url}?${params.toString()}`, {
        method: 'POST',
      });

      if (!response.ok) {
        const error = await response.json();
        log.error('Failed to publish media container', new Error(JSON.stringify(error)));
        return {
          success: false,
          error: 'Failed to publish post',
        };
      }

      const data = await response.json();

      return {
        success: true,
        postId: data.id,
      };
    } catch (error) {
      log.error('Error publishing media container', error as Error);
      return {
        success: false,
        error: (error as Error).message,
      };
    }
  }

  /**
   * Récupère l'ID du compte Instagram Business
   *
   * @param {string} accessToken - Token d'accès
   * @param {string} pageId - ID de la Page Facebook
   * @returns {Promise<string | null>} ID du compte Instagram ou null
   *
   * @example
   * const instagramId = await publisher.getInstagramAccountId(token, pageId);
   */
  async getInstagramAccountId(
    accessToken: string,
    pageId: string
  ): Promise<string | null> {
    try {
      const url = `${this.baseUrl}/${pageId}`;

      const params = new URLSearchParams({
        fields: 'instagram_business_account',
        access_token: accessToken,
      });

      const response = await fetch(`${url}?${params.toString()}`);

      if (!response.ok) {
        log.error('Failed to get Instagram account ID', new Error(await response.text()));
        return null;
      }

      const data = await response.json();
      return data.instagram_business_account?.id || null;
    } catch (error) {
      log.error('Error getting Instagram account ID', error as Error);
      return null;
    }
  }
}

export const instagramPublisher = new InstagramPublisher();
```

### 6.2 Tester la Publication

Créez un fichier de test `src/services/publishers/__tests__/instagram-test.ts` :

```typescript
/**
 * Test manuel de publication Instagram
 *
 * Usage:
 * 1. Connectez votre compte Instagram via l'app
 * 2. Récupérez le token depuis Supabase
 * 3. Remplacez les valeurs ci-dessous
 * 4. Exécutez ce fichier
 */

import { instagramPublisher } from '../InstagramPublisher';

async function testInstagramPublish() {
  // ⚠️ REMPLACEZ CES VALEURS PAR LES VÔTRES
  const ACCESS_TOKEN = 'VOTRE_TOKEN_ICI';
  const PAGE_ID = 'VOTRE_PAGE_ID_ICI';

  console.log('🔍 Récupération de l\'ID Instagram...');

  // Étape 1 : Récupérer l'ID du compte Instagram
  const instagramAccountId = await instagramPublisher.getInstagramAccountId(
    ACCESS_TOKEN,
    PAGE_ID
  );

  if (!instagramAccountId) {
    console.error('❌ Impossible de récupérer l\'ID Instagram');
    return;
  }

  console.log('✅ ID Instagram:', instagramAccountId);

  // Étape 2 : Publier une image
  console.log('📸 Publication de l\'image...');

  const result = await instagramPublisher.publishImage(
    ACCESS_TOKEN,
    instagramAccountId,
    {
      text: 'Test de publication via BasiraPublishing ! 🚀',
      imageUrl: 'https://picsum.photos/1080/1080', // Image de test
    }
  );

  if (result.success) {
    console.log('✅ Publication réussie !');
    console.log('   Post ID:', result.postId);
  } else {
    console.error('❌ Échec de la publication');
    console.error('   Erreur:', result.error);
  }
}

// Exécuter le test
testInstagramPublish();
```

---

## 📝 ÉTAPE 7 : Tester la Publication

### 7.1 Récupérer le Token

1. Ouvrez Supabase Dashboard
2. Table `social_connections`
3. Trouvez la ligne Instagram
4. Copiez `access_token` (déchiffré)

### 7.2 Récupérer le Page ID

1. Allez sur https://developers.facebook.com/tools/explorer/
2. Connectez-vous
3. Sélectionnez votre app
4. Dans "Get Token" → Sélectionnez votre Page
5. Exécutez : `me?fields=id,name`
6. Copiez l'ID

### 7.3 Exécuter le Test

```bash
# Installez ts-node si pas déjà fait
npm install -D ts-node

# Exécutez le test
npx ts-node src/services/publishers/__tests__/instagram-test.ts
```

### 7.4 Vérifier sur Instagram

1. Ouvrez Instagram
2. Allez sur votre profil
3. Vous devriez voir le nouveau post ! 📸✨

---

## ⚠️ Problèmes Courants

### Erreur : "Instagram account not found"

**Cause :** Compte Instagram pas lié à la Page Facebook

**Solution :**
1. Vérifiez que votre Instagram est Business/Creator
2. Liez-le à votre Page Facebook
3. Reconnectez via l'app

### Erreur : "Invalid OAuth access token"

**Cause :** Token expiré ou invalide

**Solution :**
1. Déconnectez Instagram dans l'app
2. Reconnectez
3. Nouveau token généré

### Erreur : "Image could not be downloaded"

**Cause :** URL d'image non accessible publiquement

**Solution :**
- Utilisez une URL publique (https://picsum.photos/1080/1080 pour test)
- Assurez-vous que l'image est en HTTPS
- Vérifiez le format (JPG/PNG uniquement)

### Erreur : "Permissions error"

**Cause :** Permissions manquantes

**Solution :**
1. Vérifiez dans Facebook App les permissions
2. Reconnectez votre compte
3. Autorisez toutes les permissions

---

## 📊 Contraintes Instagram

### Images
- **Formats :** JPG, PNG
- **Taille max :** 8 MB
- **Ratio :** 4:5 (portrait) à 1.91:1 (paysage)
- **Résolution min :** 320px
- **Résolution recommandée :** 1080x1080 (carré) ou 1080x1350 (portrait)

### Vidéos
- **Formats :** MP4, MOV
- **Taille max :** 100 MB
- **Durée :** 3-60 secondes (Feed), 15-60 secondes (Reels)
- **Ratio :** 4:5 ou 9:16 (Reels)

### Texte (Caption)
- **Longueur max :** 2200 caractères
- **Hashtags :** Max 30
- **@mentions :** Illimités

### Limites API
- **Posts par jour :** 25 maximum (compte Business)
- **Requêtes API :** 200 par heure

---

## ✅ Checklist de Validation

- [ ] Compte Instagram Business/Creator créé
- [ ] Lié à une Page Facebook
- [ ] App Facebook créée
- [ ] Instagram Graph API ajoutée
- [ ] Permissions configurées
- [ ] Credentials dans .env
- [ ] OAuth testé et fonctionne
- [ ] Token stocké dans Supabase
- [ ] Publisher créé
- [ ] Publication d'image testée
- [ ] Post visible sur Instagram

---

## 🎉 Félicitations !

Vous avez intégré Instagram ! 🎊

**Prochaine étape :** Facebook (très similaire, même app)

Voir : `docs/oauth-guides/FACEBOOK.md`

---

## 📚 Ressources

- [Instagram Graph API Docs](https://developers.facebook.com/docs/instagram-api)
- [Content Publishing Guide](https://developers.facebook.com/docs/instagram-api/guides/content-publishing)
- [API Explorer](https://developers.facebook.com/tools/explorer/)
- [FAQ Instagram API](https://developers.facebook.com/docs/instagram-api/faq)

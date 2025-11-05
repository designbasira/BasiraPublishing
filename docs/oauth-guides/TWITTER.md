# Guide d'Intégration Twitter/X

## Vue d'ensemble

Twitter (maintenant X) propose une API robuste pour publier des tweets, gérer du contenu et interagir avec la plateforme. L'intégration nécessite un compte développeur et utilise OAuth 2.0 avec PKCE.

**Niveau de Difficulté**: ⭐⭐⭐ Moyen
**Temps d'Intégration Estimé**: 5-7 heures
**Prérequis**: Compte Twitter/X + Compte Développeur

---

## Étape 1: Prérequis

### 1.1 Compte Requis

Vous devez avoir:
- ✅ Un compte Twitter/X actif
- ✅ Numéro de téléphone vérifié sur le compte
- ✅ Compte développeur Twitter approuvé

### 1.2 Créer un Compte Développeur

1. Allez sur [developer.twitter.com/en/portal/dashboard](https://developer.twitter.com/en/portal/dashboard)
2. Connectez-vous avec votre compte Twitter
3. Cliquez sur **"Sign up"** pour un compte développeur
4. Remplissez le formulaire:

   **Account details**:
   - **What country do you live in?**: Sélectionnez votre pays
   - **What's your use case?**: Sélectionnez `Building tools for yourself`

   **Intended use**:
   - **Will you make Twitter content or derived information available to a government entity?**: `No`
   - **Describe in your own words what you are building**:
     ```
     I'm building a social media management application called BasiraPublishing
     that allows content creators to schedule and publish posts across multiple
     platforms including Twitter. The app will use the Twitter API to post tweets,
     upload media, and retrieve basic user information.
     ```

5. Acceptez les conditions d'utilisation
6. Vérifiez votre email

**⏱️ Temps d'approbation**: Immédiat à quelques heures

---

## Étape 2: Créer une Application Twitter

### 2.1 Créer un Projet et une App

1. Dans le [Developer Portal](https://developer.twitter.com/en/portal/dashboard)
2. Cliquez sur **"Create Project"**

**Project details**:
- **Project name**: `BasiraPublishing`
- **Use case**: `Making a bot or app that posts automated messages`
- **Project description**: `Social media management tool for content creators`

3. Cliquez sur **"Next"**

**App details**:
- **App name**: `BasiraPublishing` (doit être unique globalement)
- **App environment**: `Development` (pour l'instant)

4. Cliquez sur **"Complete"**

### 2.2 Récupérer les Keys

Une page s'affiche avec:
- **API Key** (Client ID)
- **API Key Secret** (Client Secret)
- **Bearer Token**

**💾 Copiez et sauvegardez ces valeurs!**

⚠️ **Important**: Vous ne pourrez plus voir l'API Key Secret après cette étape!

---

## Étape 3: Configurer l'Application

### 3.1 Configurer OAuth 2.0

1. Dans votre app, allez dans l'onglet **"Settings"**
2. Scrollez jusqu'à **"User authentication settings"**
3. Cliquez sur **"Set up"**

**App permissions**:
- ✅ **Read**: Lire les tweets et profils
- ✅ **Write**: Créer des tweets
- ⬜ **Direct Messages**: (Optionnel)

Sélectionnez: **Read and Write**

**Type of App**:
- Sélectionnez: **Web App, Automated App or Bot**

**App info**:
- **Callback URI / Redirect URL**:
  ```
  http://localhost:5173/oauth/callback
  https://votredomaine.com/oauth/callback
  https://votredomaine.vercel.app/oauth/callback
  ```

- **Website URL**:
  ```
  https://votredomaine.com
  ```

4. Cliquez sur **"Save"**

### 3.2 Récupérer le Client ID OAuth 2.0

Après sauvegarde, une nouvelle section apparaît:
- **OAuth 2.0 Client ID**: `abcdefghijklmnopqrstuvwxyz123456`
- **Client ID Secret**: `xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

**💾 Copiez ces nouvelles credentials OAuth 2.0!**

---

## Étape 4: Configuration OAuth dans le Projet

### 4.1 Variables d'Environnement

Dans votre fichier `.env`:

```env
# Twitter/X OAuth 2.0
VITE_TWITTER_CLIENT_ID=votre_oauth2_client_id
VITE_TWITTER_CLIENT_SECRET=votre_oauth2_client_secret

# URL de base
VITE_APP_URL=http://localhost:5173
```

**⚠️ Attention**: Utilisez les credentials **OAuth 2.0**, pas les API Keys!

### 4.2 Vérifier la Configuration OAuth

Le fichier `src/config/oauth.ts` contient déjà la configuration Twitter:

```typescript
export const twitterConfig: OAuthConfig = {
  clientId: import.meta.env.VITE_TWITTER_CLIENT_ID || '',
  clientSecret: import.meta.env.VITE_TWITTER_CLIENT_SECRET || '',
  redirectUri: getRedirectUri('twitter'),
  authorizationUrl: 'https://twitter.com/i/oauth2/authorize',
  tokenUrl: 'https://api.twitter.com/2/oauth2/token',
  scopes: [
    'tweet.read',
    'tweet.write',
    'users.read',
    'offline.access'  // Pour obtenir un refresh token
  ],
  responseType: 'code'
};
```

---

## Étape 5: Implémenter le Publisher Twitter

### 5.1 Créer le Fichier Publisher

Créez le fichier `src/services/publishers/TwitterPublisher.ts`:

```typescript
/**
 * Service de publication Twitter/X
 * Permet de publier des tweets avec texte, images et vidéos
 *
 * ⚠️ Twitter API v2 nécessite:
 * - OAuth 2.0 avec PKCE
 * - Upload média séparé avant création du tweet
 */

import { logger } from '../../utils/logger';

export interface TweetContent {
  text: string;              // Max 280 caractères (ou 4000 avec Twitter Blue)
  mediaIds?: string[];       // IDs des médias uploadés
  replyToId?: string;        // ID du tweet auquel répondre
  quoteTweetId?: string;     // ID du tweet à citer
}

export interface PublishResult {
  success: boolean;
  tweetId?: string;
  tweetUrl?: string;
  error?: string;
}

export interface UserInfo {
  id: string;
  username: string;
  name: string;
  profileImageUrl: string;
  verified: boolean;
}

/**
 * Service de publication Twitter
 */
export class TwitterPublisher {
  private readonly baseUrl = 'https://api.twitter.com/2';
  private readonly uploadUrl = 'https://upload.twitter.com/1.1';

  /**
   * Publie un tweet sur Twitter
   *
   * @param accessToken Token d'accès OAuth 2.0
   * @param content Contenu du tweet
   * @returns Résultat de la publication
   */
  async publishTweet(
    accessToken: string,
    content: TweetContent
  ): Promise<PublishResult> {
    try {
      logger.info('Publishing tweet', {
        textLength: content.text.length,
        hasMedia: !!content.mediaIds
      });

      // Validation
      const validation = this.validateTweet(content);
      if (!validation.isValid) {
        return { success: false, error: validation.error };
      }

      // Construire le payload
      const payload: any = {
        text: content.text
      };

      // Ajouter les médias si présents
      if (content.mediaIds && content.mediaIds.length > 0) {
        payload.media = {
          media_ids: content.mediaIds
        };
      }

      // Ajouter reply ou quote tweet
      if (content.replyToId) {
        payload.reply = {
          in_reply_to_tweet_id: content.replyToId
        };
      }

      if (content.quoteTweetId) {
        payload.quote_tweet_id = content.quoteTweetId;
      }

      // Publier le tweet
      const response = await fetch(`${this.baseUrl}/tweets`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || error.title || 'Échec de la publication');
      }

      const data = await response.json();
      const tweetId = data.data.id;

      // Construire l'URL du tweet
      const userInfo = await this.getUserInfo(accessToken);
      const tweetUrl = `https://twitter.com/${userInfo.username}/status/${tweetId}`;

      logger.info('Tweet published successfully', {
        tweetId,
        tweetUrl
      });

      return {
        success: true,
        tweetId,
        tweetUrl
      };
    } catch (error) {
      logger.error('Error publishing tweet', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue'
      };
    }
  }

  /**
   * Upload une image sur Twitter
   * Retourne le media_id à utiliser dans le tweet
   *
   * @param accessToken Token d'accès
   * @param imageFile Fichier image
   * @returns Media ID
   */
  async uploadImage(
    accessToken: string,
    imageFile: File
  ): Promise<string> {
    try {
      logger.info('Uploading image to Twitter', {
        filename: imageFile.name,
        size: imageFile.size
      });

      // Convertir le fichier en base64
      const base64 = await this.fileToBase64(imageFile);

      // Étape 1: INIT
      const initResponse = await fetch(
        `${this.uploadUrl}/media/upload.json`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: new URLSearchParams({
            command: 'INIT',
            total_bytes: imageFile.size.toString(),
            media_type: imageFile.type,
            media_category: 'tweet_image'
          })
        }
      );

      if (!initResponse.ok) {
        throw new Error('Échec de l\'initialisation de l\'upload');
      }

      const initData = await initResponse.json();
      const mediaId = initData.media_id_string;

      // Étape 2: APPEND
      const appendResponse = await fetch(
        `${this.uploadUrl}/media/upload.json`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: new URLSearchParams({
            command: 'APPEND',
            media_id: mediaId,
            media_data: base64,
            segment_index: '0'
          })
        }
      );

      if (!appendResponse.ok) {
        throw new Error('Échec de l\'upload de l\'image');
      }

      // Étape 3: FINALIZE
      const finalizeResponse = await fetch(
        `${this.uploadUrl}/media/upload.json`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: new URLSearchParams({
            command: 'FINALIZE',
            media_id: mediaId
          })
        }
      );

      if (!finalizeResponse.ok) {
        throw new Error('Échec de la finalisation de l\'upload');
      }

      logger.info('Image uploaded successfully', { mediaId });

      return mediaId;
    } catch (error) {
      logger.error('Error uploading image', error);
      throw error;
    }
  }

  /**
   * Convertit un fichier en base64
   */
  private async fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  /**
   * Récupère les informations de l'utilisateur connecté
   */
  async getUserInfo(accessToken: string): Promise<UserInfo> {
    try {
      const response = await fetch(
        `${this.baseUrl}/users/me?user.fields=profile_image_url,verified`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Impossible de récupérer les infos');
      }

      const data = await response.json();
      const user = data.data;

      return {
        id: user.id,
        username: user.username,
        name: user.name,
        profileImageUrl: user.profile_image_url,
        verified: user.verified || false
      };
    } catch (error) {
      logger.error('Error fetching user info', error);
      throw error;
    }
  }

  /**
   * Récupère les tweets de l'utilisateur
   */
  async getUserTweets(
    accessToken: string,
    maxResults: number = 10
  ): Promise<any[]> {
    try {
      const userInfo = await this.getUserInfo(accessToken);

      const response = await fetch(
        `${this.baseUrl}/users/${userInfo.id}/tweets?max_results=${maxResults}&tweet.fields=created_at,public_metrics`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Impossible de récupérer les tweets');
      }

      const data = await response.json();
      return data.data || [];
    } catch (error) {
      logger.error('Error fetching tweets', error);
      throw error;
    }
  }

  /**
   * Supprime un tweet
   */
  async deleteTweet(
    accessToken: string,
    tweetId: string
  ): Promise<boolean> {
    try {
      logger.info('Deleting tweet', { tweetId });

      const response = await fetch(
        `${this.baseUrl}/tweets/${tweetId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Impossible de supprimer le tweet');
      }

      logger.info('Tweet deleted successfully', { tweetId });
      return true;
    } catch (error) {
      logger.error('Error deleting tweet', error);
      throw error;
    }
  }

  /**
   * Valide un tweet avant publication
   */
  validateTweet(content: TweetContent): { isValid: boolean; error?: string } {
    // Texte requis
    if (!content.text || content.text.trim().length === 0) {
      return {
        isValid: false,
        error: 'Le tweet doit contenir du texte'
      };
    }

    // Limite de caractères (280 pour compte standard)
    if (content.text.length > 280) {
      return {
        isValid: false,
        error: 'Le tweet ne peut pas dépasser 280 caractères'
      };
    }

    // Max 4 images par tweet
    if (content.mediaIds && content.mediaIds.length > 4) {
      return {
        isValid: false,
        error: 'Maximum 4 images par tweet'
      };
    }

    return { isValid: true };
  }

  /**
   * Valide une image avant upload
   */
  validateImage(imageFile: File): { isValid: boolean; error?: string } {
    // Formats acceptés
    const validFormats = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validFormats.includes(imageFile.type)) {
      return {
        isValid: false,
        error: 'Format image non supporté. Utilisez JPG, PNG, GIF ou WEBP.'
      };
    }

    // Taille max: 5 MB
    const maxSize = 5 * 1024 * 1024; // 5 MB
    if (imageFile.size > maxSize) {
      return {
        isValid: false,
        error: 'Image trop volumineuse. Maximum 5 Mo.'
      };
    }

    return { isValid: true };
  }

  /**
   * Compte les caractères d'un tweet (en tenant compte des URLs, mentions, etc.)
   */
  countTweetLength(text: string): number {
    // Twitter compte les URLs comme 23 caractères
    const urlRegex = /https?:\/\/[^\s]+/g;
    const urls = text.match(urlRegex) || [];

    let length = text.length;

    // Remplacer chaque URL par 23 caractères
    urls.forEach(url => {
      length = length - url.length + 23;
    });

    return length;
  }
}
```

---

## Étape 6: Intégrer dans l'Application

### 6.1 Utiliser le Publisher

Dans `src/components/CreatePostPage.tsx`:

```typescript
import { TwitterPublisher } from '../services/publishers/TwitterPublisher';

const twitterPublisher = new TwitterPublisher();

async function handleTwitterPublish() {
  try {
    // 1. Récupérer la connexion Twitter
    const connection = await getSocialConnection('twitter');

    if (!connection || !connection.access_token) {
      alert('Veuillez connecter votre compte Twitter');
      return;
    }

    // 2. Upload des images si présentes
    const mediaIds: string[] = [];

    if (selectedImages.length > 0) {
      setStatus('Upload des images...');

      for (const image of selectedImages) {
        const mediaId = await twitterPublisher.uploadImage(
          connection.access_token,
          image
        );
        mediaIds.push(mediaId);
      }
    }

    // 3. Publier le tweet
    setStatus('Publication du tweet...');

    const result = await twitterPublisher.publishTweet(
      connection.access_token,
      {
        text: tweetText,
        mediaIds: mediaIds.length > 0 ? mediaIds : undefined
      }
    );

    if (result.success) {
      alert(`Tweet publié! URL: ${result.tweetUrl}`);
    } else {
      alert(`Erreur: ${result.error}`);
    }
  } catch (error) {
    console.error('Erreur publication Twitter:', error);
    alert('Erreur lors de la publication');
  }
}
```

### 6.2 Ajouter un Compteur de Caractères

```typescript
function TweetComposer() {
  const [tweetText, setTweetText] = useState('');
  const publisher = new TwitterPublisher();

  const charCount = publisher.countTweetLength(tweetText);
  const remaining = 280 - charCount;

  return (
    <div>
      <textarea
        value={tweetText}
        onChange={(e) => setTweetText(e.target.value)}
        placeholder="Quoi de neuf ?"
        className="w-full p-3 rounded-lg bg-secondary border border-border"
        rows={4}
      />

      <div className="flex justify-between items-center mt-2">
        <span className={`text-sm ${remaining < 0 ? 'text-red-500' : 'text-muted-foreground'}`}>
          {remaining} caractères restants
        </span>

        {remaining < 0 && (
          <span className="text-sm text-red-500">
            Tweet trop long de {Math.abs(remaining)} caractères
          </span>
        )}
      </div>
    </div>
  );
}
```

---

## Étape 7: Tester l'Intégration

### 7.1 Test de Connexion OAuth

1. Lancez l'application: `npm run dev`
2. Allez sur "Comptes Connectés"
3. Cliquez sur "Connecter" pour Twitter
4. Autorisez l'application Twitter
5. Vérifiez la connexion réussie

### 7.2 Test de Publication Tweet Texte

1. Allez sur "Créer une Publication"
2. Sélectionnez Twitter
3. Écrivez: `"Test de publication depuis BasiraPublishing 🚀"`
4. Cliquez sur "Publier"
5. Vérifiez sur [twitter.com](https://twitter.com)

### 7.3 Test de Publication Tweet avec Image

1. Sélectionnez 1-4 images (max 5 Mo chacune)
2. Écrivez un texte
3. Publiez
4. Vérifiez que les images apparaissent sur Twitter

---

## Étape 8: Contraintes et Limites

### 8.1 Limites Techniques

| Contrainte | Limite |
|------------|--------|
| **Caractères** | 280 (standard), 4000 (Twitter Blue) |
| **Images par tweet** | Max 4 |
| **Taille image** | Max 5 Mo |
| **Formats image** | JPG, PNG, GIF, WEBP |
| **Taille vidéo** | Max 512 Mo |
| **Durée vidéo** | Max 2m20s (standard), 10min (Blue) |
| **Formats vidéo** | MP4, MOV |
| **Tweets/jour** | ~2400 (limite non officielle) |
| **Tweets/15min** | ~300 |

### 8.2 Limites API (Niveau Free)

| Action | Limite Mensuelle |
|--------|------------------|
| **Tweets créés** | 1,500 par mois |
| **Tweets lus** | 10,000 par mois |

**⚠️ Important**: Pour plus de tweets, passez au niveau **Basic** ($100/mois) ou **Pro** ($5,000/mois).

### 8.3 Comptage des Caractères

Twitter compte différemment certains éléments:
- **URLs**: Comptent toujours comme 23 caractères
- **Mentions** (@username): Comptent leur longueur réelle
- **Hashtags** (#topic): Comptent leur longueur réelle
- **Emojis**: Comptent 1 ou 2 caractères selon l'emoji

---

## Étape 9: Refresh Token

### 9.1 Implémenter le Refresh

```typescript
/**
 * Rafraîchit un access token Twitter expiré
 * Twitter OAuth 2.0 avec offline.access scope
 */
async function refreshTwitterToken(refreshToken: string): Promise<{
  accessToken: string;
  refreshToken: string;
}> {
  const url = 'https://api.twitter.com/2/oauth2/token';

  // Encoder les credentials en base64
  const credentials = btoa(
    `${import.meta.env.VITE_TWITTER_CLIENT_ID}:${import.meta.env.VITE_TWITTER_CLIENT_SECRET}`
  );

  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: refreshToken
  });

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error_description || 'Échec du refresh token');
  }

  const data = await response.json();

  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token // Twitter renvoie un nouveau refresh token
  };
}
```

**⚠️ Important**: Twitter renvoie un **nouveau refresh token** à chaque refresh. Vous devez mettre à jour les deux tokens dans la base de données!

---

## Étape 10: Troubleshooting

### Erreur: "Forbidden: You are not allowed to create a Tweet with duplicate content"

**Cause**: Tweet identique à un récent

**Solution**:
- Attendre quelques minutes avant de republier le même contenu
- Modifier légèrement le texte

### Erreur: "Unauthorized: 401"

**Cause**: Token invalide ou expiré

**Solution**:
- Vérifier que vous utilisez les credentials OAuth 2.0 (pas les API Keys)
- Rafraîchir le token avec le refresh token
- Demander à l'utilisateur de se reconnecter

### Erreur: "Too Many Requests: 429"

**Cause**: Rate limit dépassé

**Solution**:
```typescript
// Implémenter un retry avec exponential backoff
async function publishWithRetry(content: TweetContent, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      return await twitterPublisher.publishTweet(accessToken, content);
    } catch (error) {
      if (error.status === 429 && i < retries - 1) {
        const waitTime = Math.pow(2, i) * 1000; // 1s, 2s, 4s
        await new Promise(resolve => setTimeout(resolve, waitTime));
        continue;
      }
      throw error;
    }
  }
}
```

### Erreur: "Media upload failed"

**Cause**: Image trop grande ou format non supporté

**Solution**:
- Vérifier le format (JPG, PNG, GIF, WEBP uniquement)
- Compresser l'image si > 5 Mo
- Vérifier les dimensions (max 8192x8192 pixels)

### Tweet publié mais images manquantes

**Cause**: mediaIds invalides ou upload incomplet

**Solution**:
- Attendre que `uploadImage()` retourne le mediaId
- Vérifier que le mediaId est bien ajouté au payload
- Vérifier que l'étape FINALIZE s'est terminée avec succès

---

## Résumé des Fichiers Modifiés

✅ **Configuration existante**:
- `src/config/oauth.ts` - Configuration Twitter OAuth
- `src/types/social.ts` - Type `twitter` ajouté

✨ **Nouveau fichier créé**:
- `src/services/publishers/TwitterPublisher.ts` - Service de publication

---

## Checklist Complète

### Configuration
- [ ] Compte Twitter/X créé
- [ ] Numéro de téléphone vérifié
- [ ] Compte développeur Twitter approuvé
- [ ] Projet et app créés dans Developer Portal
- [ ] Permissions Read & Write configurées
- [ ] OAuth 2.0 activé avec redirect URIs
- [ ] Credentials OAuth 2.0 récupérés
- [ ] Variables d'environnement configurées

### Développement
- [ ] `TwitterPublisher.ts` créé et implémenté
- [ ] Intégration dans `CreatePostPage.tsx`
- [ ] Compteur de caractères ajouté
- [ ] Upload d'images implémenté (INIT, APPEND, FINALIZE)
- [ ] Refresh token implémenté

### Tests
- [ ] Test de connexion OAuth
- [ ] Test de tweet texte seul
- [ ] Test de tweet avec 1 image
- [ ] Test de tweet avec 4 images
- [ ] Test de compteur de caractères avec URLs
- [ ] Vérification sur twitter.com
- [ ] Test de gestion d'erreurs (duplicate, rate limit)

### Production
- [ ] Passer l'app en mode "Production" (après tests)
- [ ] Demander élévation d'accès API si nécessaire
- [ ] Monitoring des rate limits
- [ ] Gestion automatique du refresh token

---

## Prochaine Étape

Passez à **LinkedIn** (Guide suivant: `docs/oauth-guides/LINKEDIN.md`)

**Temps estimé pour Twitter**: 5-7 heures
**Complexité**: ⭐⭐⭐ Moyen (OAuth 2.0, upload média en 3 étapes)

---

**📚 Ressources Officielles**:
- [Twitter API v2](https://developer.twitter.com/en/docs/twitter-api)
- [Create Tweets](https://developer.twitter.com/en/docs/twitter-api/tweets/manage-tweets/api-reference/post-tweets)
- [Media Upload](https://developer.twitter.com/en/docs/twitter-api/v1/media/upload-media/overview)
- [OAuth 2.0](https://developer.twitter.com/en/docs/authentication/oauth-2-0)
- [Rate Limits](https://developer.twitter.com/en/docs/twitter-api/rate-limits)

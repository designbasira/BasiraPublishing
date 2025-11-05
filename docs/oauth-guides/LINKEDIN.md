# Guide d'Intégration LinkedIn

## Vue d'ensemble

LinkedIn propose une API professionnelle pour publier du contenu sur les profils personnels et les pages d'entreprise. L'intégration utilise OAuth 2.0 et supporte texte, images, vidéos et articles.

**Niveau de Difficulté**: ⭐⭐⭐ Moyen
**Temps d'Intégration Estimé**: 6-8 heures
**Prérequis**: Compte LinkedIn + Application approuvée

---

## Étape 1: Prérequis

### 1.1 Compte Requis

Vous devez avoir:
- ✅ Un compte LinkedIn personnel actif
- ✅ Page entreprise LinkedIn (pour publier en tant qu'entreprise)
- ✅ Accès développeur LinkedIn

### 1.2 Créer une Page Entreprise (Optionnel)

Si vous voulez publier en tant qu'entreprise:

1. Allez sur [linkedin.com/company/setup/new](https://www.linkedin.com/company/setup/new/)
2. Remplissez:
   - **Nom de l'entreprise**: `BasiraPublishing`
   - **URL LinkedIn**: `basira-publishing`
   - **Site web**: `https://votredomaine.com`
   - **Secteur d'activité**: `Software Development`
   - **Taille**: Sélectionnez la taille
3. Cliquez sur **"Créer une Page"**

---

## Étape 2: Créer une Application LinkedIn

### 2.1 Accéder au Developer Portal

1. Allez sur [developer.linkedin.com](https://www.linkedin.com/developers/)
2. Connectez-vous avec votre compte LinkedIn
3. Cliquez sur **"My Apps"**
4. Cliquez sur **"Create app"**

### 2.2 Remplir les Informations

**App basics**:
- **App name**: `BasiraPublishing`
- **LinkedIn Page**: Sélectionnez votre page entreprise (ou créez-en une)
- **App logo**: Uploadez un logo (min 100x100px)
- **Legal agreement**: ✅ Acceptez les conditions

Cliquez sur **"Create app"**

### 2.3 Récupérer les Credentials

Dans l'onglet **"Auth"**:

- **Client ID**: `1234567890abcdef`
- **Client Secret**: Cliquez sur "Show" pour le voir
- **Primary Client Secret**: `xxxxxxxxxxxxxxxx`

**💾 Copiez et sauvegardez ces valeurs!**

---

## Étape 3: Configurer l'Application

### 3.1 Ajouter les Redirect URLs

Dans l'onglet **"Auth"**, section **"OAuth 2.0 settings"**:

**Authorized redirect URLs for your app**:
```
http://localhost:5173/oauth/callback
https://votredomaine.com/oauth/callback
https://votredomaine.vercel.app/oauth/callback
```

Cliquez sur **"Update"**

### 3.2 Demander l'Accès aux Products

LinkedIn nécessite une validation pour certaines permissions.

Dans l'onglet **"Products"**, demandez l'accès à:

1. **Sign In with LinkedIn using OpenID Connect**
   - Statut: ✅ Disponible immédiatement
   - Permet: Authentification de base

2. **Share on LinkedIn**
   - Statut: ⏳ Nécessite validation
   - Permet: Publier sur le profil personnel

3. **Advertising API** (Optionnel)
   - Pour les pages entreprise et publicités
   - Nécessite validation plus stricte

**Pour demander l'accès**:
1. Cliquez sur "Request access" pour **"Share on LinkedIn"**
2. Remplissez le formulaire:
   - **How will you use this product?**:
     ```
     BasiraPublishing is a social media management tool that helps content
     creators schedule and publish posts across multiple platforms including
     LinkedIn. We need the Share on LinkedIn product to allow users to post
     updates, articles, and media to their LinkedIn profiles.
     ```
3. Soumettez la demande

**⏱️ Temps d'approbation**: 1-7 jours

---

## Étape 4: Configuration OAuth dans le Projet

### 4.1 Variables d'Environnement

Dans votre fichier `.env`:

```env
# LinkedIn OAuth
VITE_LINKEDIN_CLIENT_ID=votre_client_id_linkedin
VITE_LINKEDIN_CLIENT_SECRET=votre_client_secret_linkedin

# URL de base
VITE_APP_URL=http://localhost:5173
```

### 4.2 Vérifier la Configuration OAuth

Le fichier `src/config/oauth.ts` contient déjà la configuration LinkedIn:

```typescript
export const linkedinConfig: OAuthConfig = {
  clientId: import.meta.env.VITE_LINKEDIN_CLIENT_ID || '',
  clientSecret: import.meta.env.VITE_LINKEDIN_CLIENT_SECRET || '',
  redirectUri: getRedirectUri('linkedin'),
  authorizationUrl: 'https://www.linkedin.com/oauth/v2/authorization',
  tokenUrl: 'https://www.linkedin.com/oauth/v2/accessToken',
  scopes: [
    'openid',
    'profile',
    'email',
    'w_member_social'  // Publier sur le profil
  ],
  responseType: 'code'
};
```

---

## Étape 5: Implémenter le Publisher LinkedIn

### 5.1 Créer le Fichier Publisher

Créez le fichier `src/services/publishers/LinkedInPublisher.ts`:

```typescript
/**
 * Service de publication LinkedIn
 * Permet de publier du contenu texte, images et vidéos sur LinkedIn
 *
 * ⚠️ LinkedIn nécessite:
 * - Registration de l'upload avant l'upload réel
 * - URN (Uniform Resource Name) pour identifier les ressources
 */

import { logger } from '../../utils/logger';

export interface PostContent {
  text: string;              // Max 3000 caractères
  imageUrls?: string[];      // URLs des images à partager
  videoUrl?: string;         // URL de la vidéo
  articleUrl?: string;       // URL d'un article à partager
  visibility?: 'PUBLIC' | 'CONNECTIONS';
}

export interface PublishResult {
  success: boolean;
  postId?: string;
  postUrl?: string;
  error?: string;
}

export interface ProfileInfo {
  sub: string;               // LinkedIn ID (URN)
  name: string;
  givenName: string;
  familyName: string;
  picture: string;
  email: string;
}

/**
 * Service de publication LinkedIn
 */
export class LinkedInPublisher {
  private readonly baseUrl = 'https://api.linkedin.com/v2';
  private readonly restUrl = 'https://api.linkedin.com/rest';

  /**
   * Publie du contenu sur LinkedIn
   *
   * @param accessToken Token d'accès OAuth
   * @param content Contenu à publier
   * @returns Résultat de la publication
   */
  async publishPost(
    accessToken: string,
    content: PostContent
  ): Promise<PublishResult> {
    try {
      logger.info('Publishing post to LinkedIn', {
        textLength: content.text.length,
        hasImages: !!content.imageUrls,
        hasVideo: !!content.videoUrl,
        hasArticle: !!content.articleUrl
      });

      // Validation
      const validation = this.validatePost(content);
      if (!validation.isValid) {
        return { success: false, error: validation.error };
      }

      // Récupérer le profil pour obtenir l'URN
      const profile = await this.getProfileInfo(accessToken);
      const authorUrn = profile.sub;

      // Construire le payload
      const payload = await this.buildPostPayload(
        authorUrn,
        content,
        accessToken
      );

      // Publier le post
      const response = await fetch(`${this.restUrl}/posts`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          'LinkedIn-Version': '202401',
          'X-RestLi-Protocol-Version': '2.0.0'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(
          error.message || error.error_description || 'Échec de la publication'
        );
      }

      const data = await response.json();
      const postId = this.extractPostId(data.id);

      // L'URL du post LinkedIn
      const postUrl = `https://www.linkedin.com/feed/update/${data.id}/`;

      logger.info('Post published successfully', { postId, postUrl });

      return {
        success: true,
        postId,
        postUrl
      };
    } catch (error) {
      logger.error('Error publishing to LinkedIn', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue'
      };
    }
  }

  /**
   * Construit le payload du post selon le type de contenu
   */
  private async buildPostPayload(
    authorUrn: string,
    content: PostContent,
    accessToken: string
  ): Promise<any> {
    const payload: any = {
      author: authorUrn,
      commentary: content.text,
      visibility: content.visibility || 'PUBLIC',
      distribution: {
        feedDistribution: 'MAIN_FEED',
        targetEntities: [],
        thirdPartyDistributionChannels: []
      },
      lifecycleState: 'PUBLISHED',
      isReshareDisabledByAuthor: false
    };

    // Ajouter contenu media
    if (content.imageUrls && content.imageUrls.length > 0) {
      payload.content = {
        media: {
          title: content.text.substring(0, 100),
          id: await this.uploadImages(accessToken, authorUrn, content.imageUrls)
        }
      };
    } else if (content.articleUrl) {
      payload.content = {
        article: {
          source: content.articleUrl,
          title: content.text.substring(0, 100)
        }
      };
    }

    return payload;
  }

  /**
   * Upload des images sur LinkedIn
   * Retourne l'URN de l'image uploadée
   */
  private async uploadImages(
    accessToken: string,
    authorUrn: string,
    imageUrls: string[]
  ): Promise<string> {
    // Pour simplifier, on prend la première image
    // LinkedIn permet plusieurs images mais le processus est plus complexe
    const imageUrl = imageUrls[0];

    try {
      logger.info('Uploading image to LinkedIn', { imageUrl });

      // Étape 1: Enregistrer l'upload
      const registerResponse = await fetch(
        `${this.baseUrl}/assets?action=registerUpload`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            registerUploadRequest: {
              recipes: ['urn:li:digitalmediaRecipe:feedshare-image'],
              owner: authorUrn,
              serviceRelationships: [
                {
                  relationshipType: 'OWNER',
                  identifier: 'urn:li:userGeneratedContent'
                }
              ]
            }
          })
        }
      );

      if (!registerResponse.ok) {
        throw new Error('Échec de l\'enregistrement de l\'upload');
      }

      const registerData = await registerResponse.json();
      const uploadUrl = registerData.value.uploadMechanism[
        'com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest'
      ].uploadUrl;
      const asset = registerData.value.asset;

      // Étape 2: Télécharger l'image depuis l'URL
      const imageResponse = await fetch(imageUrl);
      const imageBlob = await imageResponse.blob();

      // Étape 3: Uploader l'image
      const uploadResponse = await fetch(uploadUrl, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        },
        body: imageBlob
      });

      if (!uploadResponse.ok) {
        throw new Error('Échec de l\'upload de l\'image');
      }

      logger.info('Image uploaded successfully', { asset });

      return asset;
    } catch (error) {
      logger.error('Error uploading image to LinkedIn', error);
      throw error;
    }
  }

  /**
   * Récupère les informations du profil LinkedIn
   */
  async getProfileInfo(accessToken: string): Promise<ProfileInfo> {
    try {
      const response = await fetch(
        'https://api.linkedin.com/v2/userinfo',
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Impossible de récupérer le profil');
      }

      const data = await response.json();

      return {
        sub: data.sub,
        name: data.name,
        givenName: data.given_name,
        familyName: data.family_name,
        picture: data.picture,
        email: data.email
      };
    } catch (error) {
      logger.error('Error fetching LinkedIn profile', error);
      throw error;
    }
  }

  /**
   * Récupère les posts de l'utilisateur
   */
  async getUserPosts(
    accessToken: string,
    count: number = 10
  ): Promise<any[]> {
    try {
      const profile = await this.getProfileInfo(accessToken);

      const response = await fetch(
        `${this.restUrl}/posts?author=${encodeURIComponent(profile.sub)}&count=${count}&sortBy=LAST_MODIFIED`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'LinkedIn-Version': '202401',
            'X-RestLi-Protocol-Version': '2.0.0'
          }
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Impossible de récupérer les posts');
      }

      const data = await response.json();
      return data.elements || [];
    } catch (error) {
      logger.error('Error fetching LinkedIn posts', error);
      throw error;
    }
  }

  /**
   * Supprime un post
   */
  async deletePost(
    accessToken: string,
    postUrn: string
  ): Promise<boolean> {
    try {
      logger.info('Deleting LinkedIn post', { postUrn });

      const response = await fetch(
        `${this.restUrl}/posts/${encodeURIComponent(postUrn)}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'LinkedIn-Version': '202401',
            'X-RestLi-Protocol-Version': '2.0.0'
          }
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Impossible de supprimer le post');
      }

      logger.info('Post deleted successfully', { postUrn });
      return true;
    } catch (error) {
      logger.error('Error deleting post', error);
      throw error;
    }
  }

  /**
   * Valide un post avant publication
   */
  validatePost(content: PostContent): { isValid: boolean; error?: string } {
    // Texte requis
    if (!content.text || content.text.trim().length === 0) {
      return {
        isValid: false,
        error: 'Le post doit contenir du texte'
      };
    }

    // Limite de caractères
    if (content.text.length > 3000) {
      return {
        isValid: false,
        error: 'Le post ne peut pas dépasser 3000 caractères'
      };
    }

    return { isValid: true };
  }

  /**
   * Extrait l'ID du post depuis l'URN
   */
  private extractPostId(urn: string): string {
    // Exemple URN: urn:li:share:1234567890
    const parts = urn.split(':');
    return parts[parts.length - 1];
  }
}
```

---

## Étape 6: Intégrer dans l'Application

### 6.1 Utiliser le Publisher

Dans `src/components/CreatePostPage.tsx`:

```typescript
import { LinkedInPublisher } from '../services/publishers/LinkedInPublisher';

const linkedinPublisher = new LinkedInPublisher();

async function handleLinkedInPublish() {
  try {
    // 1. Récupérer la connexion LinkedIn
    const connection = await getSocialConnection('linkedin');

    if (!connection || !connection.access_token) {
      alert('Veuillez connecter votre compte LinkedIn');
      return;
    }

    // 2. Publier
    setStatus('Publication sur LinkedIn...');

    const result = await linkedinPublisher.publishPost(
      connection.access_token,
      {
        text: postContent,
        imageUrls: selectedImages.map(img => img.url),
        visibility: 'PUBLIC'
      }
    );

    if (result.success) {
      alert(`Post publié! URL: ${result.postUrl}`);
    } else {
      alert(`Erreur: ${result.error}`);
    }
  } catch (error) {
    console.error('Erreur publication LinkedIn:', error);
    alert('Erreur lors de la publication');
  }
}
```

### 6.2 Ajouter un Sélecteur de Visibilité

```typescript
function VisibilitySelector() {
  const [visibility, setVisibility] = useState<'PUBLIC' | 'CONNECTIONS'>('PUBLIC');

  return (
    <div className="space-y-2">
      <label className="text-sm text-muted-foreground">
        Qui peut voir ce post ?
      </label>
      <select
        value={visibility}
        onChange={(e) => setVisibility(e.target.value as any)}
        className="w-full p-2 rounded-lg bg-secondary border border-border"
      >
        <option value="PUBLIC">Tout le monde (Public)</option>
        <option value="CONNECTIONS">Uniquement mes relations</option>
      </select>
    </div>
  );
}
```

---

## Étape 7: Tester l'Intégration

### 7.1 Test de Connexion OAuth

1. Lancez l'application: `npm run dev`
2. Allez sur "Comptes Connectés"
3. Cliquez sur "Connecter" pour LinkedIn
4. Autorisez l'application
5. Vérifiez la connexion réussie

### 7.2 Test de Publication Texte

1. Allez sur "Créer une Publication"
2. Sélectionnez LinkedIn
3. Écrivez: `"Je teste mon application de gestion multi-réseaux BasiraPublishing 🚀"`
4. Sélectionnez "Public"
5. Cliquez sur "Publier"
6. Vérifiez sur [linkedin.com](https://www.linkedin.com)

### 7.3 Test de Publication avec Image

1. Sélectionnez une image
2. Ajoutez un texte professionnel
3. Publiez
4. Vérifiez que l'image apparaît sur LinkedIn

---

## Étape 8: Contraintes et Limites

### 8.1 Limites Techniques

| Contrainte | Limite |
|------------|--------|
| **Caractères** | Max 3000 |
| **Images par post** | Max 9 (mais API complexe) |
| **Taille image** | Max 10 Mo |
| **Formats image** | JPG, PNG, GIF |
| **Taille vidéo** | Max 200 Mo |
| **Durée vidéo** | Max 10 minutes |
| **Formats vidéo** | MP4, MOV |
| **Posts/jour** | ~100 (limite non officielle) |

### 8.2 Limites API

LinkedIn utilise un système de throttling:

| Type | Limite |
|------|--------|
| **Appels API/jour** | ~100,000 |
| **Appels API/utilisateur/jour** | ~500 |
| **Posts/jour** | ~100 |

### 8.3 Bonnes Pratiques LinkedIn

LinkedIn favorise le contenu professionnel:
- ✅ Articles et insights professionnels
- ✅ Partage d'expertise
- ✅ Réseautage professionnel
- ❌ Spam ou contenu non professionnel
- ❌ Posts trop fréquents (max 1-2 par jour recommandé)

---

## Étape 9: Refresh Token

### 9.1 Expiration des Tokens

Les tokens LinkedIn expirent après **60 jours**.

**⚠️ Important**: LinkedIn ne fournit **pas de refresh token** dans le flux standard. L'utilisateur doit se reconnecter tous les 60 jours.

### 9.2 Gestion de l'Expiration

```typescript
/**
 * Vérifie si le token est expiré
 * Redirige vers la reconnexion si nécessaire
 */
async function checkLinkedInTokenValidity(platform: 'linkedin'): Promise<boolean> {
  const connection = await getSocialConnection(platform);

  if (!connection) {
    return false;
  }

  // Vérifier l'expiration (60 jours)
  const expirationDate = new Date(connection.created_at);
  expirationDate.setDate(expirationDate.getDate() + 60);

  if (Date.now() >= expirationDate.getTime()) {
    logger.info('LinkedIn token expired, reconnection required');

    // Notifier l'utilisateur
    alert('Votre session LinkedIn a expiré. Veuillez vous reconnecter.');

    // Supprimer la connexion expirée
    await deleteConnection('linkedin');

    return false;
  }

  return true;
}
```

---

## Étape 10: Troubleshooting

### Erreur: "Insufficient permissions"

**Cause**: Le scope `w_member_social` n'est pas accordé

**Solution**:
1. Vérifiez que "Share on LinkedIn" est approuvé dans votre app
2. Demandez à l'utilisateur de réautoriser l'application

### Erreur: "Invalid URN format"

**Cause**: URN mal formaté (LinkedIn utilise des URNs spécifiques)

**Solution**:
- Utilisez toujours `getProfileInfo()` pour obtenir le bon URN
- Les URNs LinkedIn ont le format: `urn:li:person:ABCDEF123456`

### Erreur: "Asset upload failed"

**Cause**: Image trop grande ou format non supporté

**Solution**:
- Compresser l'image si > 10 Mo
- Vérifier le format (JPG, PNG, GIF uniquement)
- Vérifier que l'URL de l'image est accessible publiquement

### Post publié mais image manquante

**Cause**: Upload d'image incomplet ou asset non validé

**Solution**:
- Attendre quelques secondes entre l'upload et la publication
- Vérifier que l'URN de l'asset est bien retourné
- Tester avec une image plus petite

### Erreur: "Daily API limit exceeded"

**Cause**: Trop d'appels API

**Solution**:
- Implémenter un système de cache pour les infos de profil
- Limiter le nombre de publications par jour (1-2 recommandé)
- Espacer les publications (min 30 min entre chaque)

---

## Résumé des Fichiers Modifiés

✅ **Configuration existante**:
- `src/config/oauth.ts` - Configuration LinkedIn OAuth
- `src/types/social.ts` - Type `linkedin` ajouté

✨ **Nouveau fichier créé**:
- `src/services/publishers/LinkedInPublisher.ts` - Service de publication

---

## Checklist Complète

### Configuration
- [ ] Compte LinkedIn créé
- [ ] Page entreprise créée (optionnel)
- [ ] Application LinkedIn créée
- [ ] Redirect URLs configurées
- [ ] "Share on LinkedIn" demandé et approuvé (1-7 jours)
- [ ] Credentials récupérés
- [ ] Variables d'environnement configurées

### Développement
- [ ] `LinkedInPublisher.ts` créé et implémenté
- [ ] Intégration dans `CreatePostPage.tsx`
- [ ] Sélecteur de visibilité ajouté
- [ ] Upload d'images implémenté
- [ ] Gestion d'expiration token (60 jours)

### Tests
- [ ] Test de connexion OAuth
- [ ] Test de post texte seul
- [ ] Test de post avec image
- [ ] Test de post avec article URL
- [ ] Vérification sur linkedin.com
- [ ] Test de gestion d'erreurs

### Production
- [ ] Application approuvée en production
- [ ] Monitoring des limites API
- [ ] Notification utilisateur avant expiration token (55 jours)
- [ ] Tests avec utilisateurs réels

---

## Prochaine Étape

Passez à **Pinterest** (Guide suivant: `docs/oauth-guides/PINTEREST.md`)

**Temps estimé pour LinkedIn**: 6-8 heures
**Complexité**: ⭐⭐⭐ Moyen (validation requise, upload images complexe)

---

**📚 Ressources Officielles**:
- [LinkedIn API Documentation](https://learn.microsoft.com/en-us/linkedin/)
- [Share on LinkedIn](https://learn.microsoft.com/en-us/linkedin/consumer/integrations/self-serve/share-on-linkedin)
- [OAuth 2.0](https://learn.microsoft.com/en-us/linkedin/shared/authentication/authentication)
- [UGC Posts API](https://learn.microsoft.com/en-us/linkedin/marketing/integrations/community-management/shares/ugc-post-api)

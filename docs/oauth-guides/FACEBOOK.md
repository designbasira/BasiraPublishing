# Guide d'Intégration Facebook

## Vue d'ensemble

Facebook permet de publier sur des Pages Facebook via l'API Graph. C'est l'une des intégrations les plus simples car vous utilisez la même application Facebook que pour Instagram.

**Niveau de Difficulté**: ⭐⭐ Facile (réutilise l'app Instagram)
**Temps d'Intégration Estimé**: 3-4 heures
**Prérequis**: Application Facebook déjà créée pour Instagram

---

## Étape 1: Prérequis

### 1.1 Compte Facebook

Vous devez avoir:
- ✅ Un compte Facebook personnel
- ✅ Une Page Facebook (où vous publierez)
- ✅ Droits d'administrateur sur cette Page
- ✅ Application Facebook créée (réutilisation de l'app Instagram)

### 1.2 Créer une Page Facebook (si nécessaire)

1. Allez sur [facebook.com/pages/create](https://www.facebook.com/pages/create)
2. Choisissez le type de Page (Business, Marque, etc.)
3. Remplissez les informations:
   - Nom de la Page
   - Catégorie
   - Description
4. Cliquez sur "Créer la Page"

---

## Étape 2: Configuration de l'Application Facebook

### 2.1 Réutiliser l'Application Instagram

Si vous avez déjà créé une application Facebook pour Instagram:

1. Allez sur [developers.facebook.com/apps](https://developers.facebook.com/apps)
2. Sélectionnez votre application existante
3. Les permissions Instagram incluent déjà l'accès aux Pages Facebook

### 2.2 Vérifier les Permissions

Dans le tableau de bord de l'application:

1. Allez dans **"App Review" > "Permissions and Features"**
2. Vérifiez que ces permissions sont disponibles:
   - `pages_show_list` (pour lister les Pages)
   - `pages_read_engagement` (pour lire les stats)
   - `pages_manage_posts` (pour publier)
   - `public_profile` (informations de base)

### 2.3 Ajouter votre Page à l'Application (Important!)

1. Allez dans **"Settings" > "Basic"**
2. En bas de la page, section **"App Domains"**
3. Ajoutez vos domaines autorisés:
   ```
   localhost
   votredomaine.com
   ```

4. Allez dans **"Roles" > "Roles"**
5. Dans **"Test Pages"**, ajoutez votre Page Facebook
6. Cliquez sur "Add Pages" et sélectionnez votre Page

**⚠️ Très Important**: Si votre Page n'est pas ajoutée comme "Test Page", vous ne pourrez pas publier en mode développement!

---

## Étape 3: Configuration OAuth dans le Projet

### 3.1 Variables d'Environnement

Dans votre fichier `.env`:

```env
# Facebook OAuth (même app que Instagram)
VITE_FACEBOOK_APP_ID=votre_app_id_facebook
VITE_FACEBOOK_APP_SECRET=votre_app_secret_facebook

# URL de base de l'application
VITE_APP_URL=http://localhost:5173
```

**Note**: Utilisez les mêmes `APP_ID` et `APP_SECRET` que pour Instagram si vous avez réutilisé l'application.

### 3.2 Vérifier la Configuration OAuth

Le fichier `src/config/oauth.ts` contient déjà la configuration Facebook:

```typescript
export const facebookConfig: OAuthConfig = {
  clientId: import.meta.env.VITE_FACEBOOK_APP_ID || '',
  clientSecret: import.meta.env.VITE_FACEBOOK_APP_SECRET || '',
  redirectUri: getRedirectUri('facebook'),
  authorizationUrl: 'https://www.facebook.com/v18.0/dialog/oauth',
  tokenUrl: 'https://graph.facebook.com/v18.0/oauth/access_token',
  scopes: [
    'public_profile',           // Informations de base
    'pages_manage_posts',       // Publier sur les Pages
    'pages_read_engagement',    // Lire les statistiques
    'pages_show_list'           // Lister les Pages
  ],
  responseType: 'code'
};
```

---

## Étape 4: Implémenter le Publisher Facebook

### 4.1 Créer le Fichier Publisher

Créez le fichier `src/services/publishers/FacebookPublisher.ts`:

```typescript
/**
 * Service de publication Facebook
 * Permet de publier du contenu texte, images et vidéos sur une Page Facebook
 */

import { logger } from '../../utils/logger';

export interface PostContent {
  message: string;
  imageUrl?: string;
  videoUrl?: string;
  link?: string;
  scheduledTime?: Date;
}

export interface PublishResult {
  success: boolean;
  postId?: string;
  error?: string;
}

export interface FacebookPage {
  id: string;
  name: string;
  access_token: string;
}

/**
 * Service de publication Facebook
 */
export class FacebookPublisher {
  private readonly apiVersion = 'v18.0';
  private readonly baseUrl = `https://graph.facebook.com/${this.apiVersion}`;

  /**
   * Récupère les Pages Facebook de l'utilisateur
   * @param userAccessToken Token d'accès utilisateur
   * @returns Liste des Pages avec leurs tokens
   */
  async getUserPages(userAccessToken: string): Promise<FacebookPage[]> {
    try {
      logger.info('Fetching Facebook Pages', { apiVersion: this.apiVersion });

      const response = await fetch(
        `${this.baseUrl}/me/accounts?access_token=${userAccessToken}`
      );

      if (!response.ok) {
        const error = await response.json();
        logger.error('Failed to fetch Facebook Pages', error);
        throw new Error(error.error?.message || 'Impossible de récupérer les Pages');
      }

      const data = await response.json();
      const pages: FacebookPage[] = data.data || [];

      logger.info('Facebook Pages fetched successfully', {
        count: pages.length
      });

      return pages;
    } catch (error) {
      logger.error('Error fetching Facebook Pages', error);
      throw error;
    }
  }

  /**
   * Publie du contenu texte sur une Page Facebook
   * @param pageAccessToken Token d'accès de la Page
   * @param pageId ID de la Page Facebook
   * @param content Contenu à publier
   * @returns Résultat de la publication
   */
  async publishPost(
    pageAccessToken: string,
    pageId: string,
    content: PostContent
  ): Promise<PublishResult> {
    try {
      logger.info('Publishing post to Facebook', { pageId });

      // Validation du contenu
      if (!content.message && !content.imageUrl && !content.videoUrl) {
        return {
          success: false,
          error: 'Le post doit contenir du texte, une image ou une vidéo'
        };
      }

      // Déterminer le type de publication
      if (content.imageUrl) {
        return await this.publishPhoto(pageAccessToken, pageId, content);
      } else if (content.videoUrl) {
        return await this.publishVideo(pageAccessToken, pageId, content);
      } else {
        return await this.publishTextPost(pageAccessToken, pageId, content);
      }
    } catch (error) {
      logger.error('Error publishing to Facebook', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue'
      };
    }
  }

  /**
   * Publie un post texte uniquement
   */
  private async publishTextPost(
    pageAccessToken: string,
    pageId: string,
    content: PostContent
  ): Promise<PublishResult> {
    const url = `${this.baseUrl}/${pageId}/feed`;

    const body = new URLSearchParams({
      message: content.message,
      access_token: pageAccessToken
    });

    // Ajouter un lien si fourni
    if (content.link) {
      body.append('link', content.link);
    }

    const response = await fetch(url, {
      method: 'POST',
      body
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Échec de la publication');
    }

    const data = await response.json();

    logger.info('Text post published successfully', { postId: data.id });

    return {
      success: true,
      postId: data.id
    };
  }

  /**
   * Publie une photo sur la Page Facebook
   */
  private async publishPhoto(
    pageAccessToken: string,
    pageId: string,
    content: PostContent
  ): Promise<PublishResult> {
    const url = `${this.baseUrl}/${pageId}/photos`;

    const body = new URLSearchParams({
      url: content.imageUrl!,
      caption: content.message || '',
      access_token: pageAccessToken
    });

    const response = await fetch(url, {
      method: 'POST',
      body
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Échec de la publication photo');
    }

    const data = await response.json();

    logger.info('Photo published successfully', { postId: data.id });

    return {
      success: true,
      postId: data.id
    };
  }

  /**
   * Publie une vidéo sur la Page Facebook
   */
  private async publishVideo(
    pageAccessToken: string,
    pageId: string,
    content: PostContent
  ): Promise<PublishResult> {
    const url = `${this.baseUrl}/${pageId}/videos`;

    const body = new URLSearchParams({
      file_url: content.videoUrl!,
      description: content.message || '',
      access_token: pageAccessToken
    });

    const response = await fetch(url, {
      method: 'POST',
      body
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Échec de la publication vidéo');
    }

    const data = await response.json();

    logger.info('Video published successfully', { postId: data.id });

    return {
      success: true,
      postId: data.id
    };
  }

  /**
   * Récupère les statistiques d'un post
   * @param postId ID du post Facebook
   * @param pageAccessToken Token d'accès de la Page
   * @returns Statistiques du post
   */
  async getPostInsights(
    postId: string,
    pageAccessToken: string
  ): Promise<any> {
    try {
      const response = await fetch(
        `${this.baseUrl}/${postId}?fields=id,message,created_time,likes.summary(true),comments.summary(true),shares&access_token=${pageAccessToken}`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de récupérer les stats');
      }

      const data = await response.json();

      return {
        postId: data.id,
        message: data.message,
        createdTime: data.created_time,
        likes: data.likes?.summary?.total_count || 0,
        comments: data.comments?.summary?.total_count || 0,
        shares: data.shares?.count || 0
      };
    } catch (error) {
      logger.error('Error fetching post insights', error);
      throw error;
    }
  }

  /**
   * Supprime un post
   * @param postId ID du post à supprimer
   * @param pageAccessToken Token d'accès de la Page
   * @returns true si succès
   */
  async deletePost(
    postId: string,
    pageAccessToken: string
  ): Promise<boolean> {
    try {
      logger.info('Deleting Facebook post', { postId });

      const response = await fetch(
        `${this.baseUrl}/${postId}?access_token=${pageAccessToken}`,
        { method: 'DELETE' }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de supprimer le post');
      }

      logger.info('Post deleted successfully', { postId });
      return true;
    } catch (error) {
      logger.error('Error deleting post', error);
      throw error;
    }
  }
}
```

---

## Étape 5: Intégrer le Publisher dans l'Application

### 5.1 Utiliser le Publisher

Dans votre composant de création de post (`src/components/CreatePostPage.tsx`), ajoutez:

```typescript
import { FacebookPublisher } from '../services/publishers/FacebookPublisher';

const publisher = new FacebookPublisher();

// Lors de la publication
async function handlePublish() {
  try {
    // 1. Récupérer le token de la connexion Facebook depuis Supabase
    const connection = await getSocialConnection('facebook');

    if (!connection || !connection.access_token) {
      alert('Veuillez d\'abord connecter votre compte Facebook');
      return;
    }

    // 2. Récupérer les Pages de l'utilisateur
    const pages = await publisher.getUserPages(connection.access_token);

    if (pages.length === 0) {
      alert('Aucune Page Facebook trouvée');
      return;
    }

    // 3. Utiliser la première Page (ou laisser l'utilisateur choisir)
    const selectedPage = pages[0];

    // 4. Publier le contenu
    const result = await publisher.publishPost(
      selectedPage.access_token,
      selectedPage.id,
      {
        message: postContent,
        imageUrl: selectedImage,
        videoUrl: selectedVideo
      }
    );

    if (result.success) {
      alert(`Post publié avec succès! ID: ${result.postId}`);
    } else {
      alert(`Erreur: ${result.error}`);
    }
  } catch (error) {
    console.error('Erreur publication Facebook:', error);
    alert('Erreur lors de la publication');
  }
}
```

---

## Étape 6: Tester l'Intégration

### 6.1 Test de Connexion

1. Lancez votre application:
   ```bash
   npm run dev
   ```

2. Allez sur la page "Comptes Connectés"

3. Cliquez sur "Connecter" pour Facebook

4. Vous serez redirigé vers Facebook pour autoriser l'accès

5. Autorisez les permissions demandées:
   - Accès au profil public
   - Gestion des posts sur vos Pages
   - Lecture des statistiques

6. Après autorisation, vous serez redirigé vers votre app

7. Vérifiez que le compte apparaît comme "Connecté"

### 6.2 Test de Publication

1. Allez sur la page "Créer une Publication"

2. Sélectionnez Facebook

3. Écrivez un message de test: `"Test de publication depuis BasiraPublishing 🚀"`

4. Cliquez sur "Publier maintenant"

5. Vérifiez sur votre Page Facebook que le post est bien publié

### 6.3 Test avec Image

1. Uploadez une image de test

2. Ajoutez un message

3. Publiez

4. Vérifiez que l'image et le texte apparaissent correctement sur Facebook

### 6.4 Vérifier les Tokens dans Supabase

```sql
-- Vérifier la connexion Facebook
SELECT
  platform,
  username,
  connected,
  created_at,
  decrypt_token(encrypted_access_token) as decrypted_token -- Seulement en dev!
FROM social_connections
WHERE platform = 'facebook';
```

**⚠️ Attention**: Ne jamais décrypter les tokens en production!

---

## Étape 7: Gestion des Pages Multiples

### 7.1 Permettre à l'Utilisateur de Choisir la Page

Modifiez votre UI pour afficher la liste des Pages:

```typescript
interface PageSelectionProps {
  pages: FacebookPage[];
  onPageSelect: (page: FacebookPage) => void;
}

function PageSelector({ pages, onPageSelect }: PageSelectionProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm text-muted-foreground">
        Sélectionnez la Page Facebook
      </label>
      <select
        onChange={(e) => {
          const page = pages.find(p => p.id === e.target.value);
          if (page) onPageSelect(page);
        }}
        className="w-full p-2 rounded-lg bg-secondary border border-border"
      >
        {pages.map(page => (
          <option key={page.id} value={page.id}>
            {page.name}
          </option>
        ))}
      </select>
    </div>
  );
}
```

### 7.2 Sauvegarder la Page Préférée

Ajoutez un champ `page_id` dans `social_connections`:

```sql
ALTER TABLE social_connections
ADD COLUMN page_id TEXT;

COMMENT ON COLUMN social_connections.page_id IS 'ID de la Page Facebook sélectionnée par l\'utilisateur';
```

---

## Étape 8: Contraintes et Limites

### 8.1 Limites de l'API Facebook

| Type | Limite |
|------|--------|
| **Posts par jour** | ~200 posts |
| **Taille texte** | 63,206 caractères |
| **Taille image** | Max 4 Mo |
| **Formats image** | JPG, PNG, GIF |
| **Taille vidéo** | Max 1 Go |
| **Durée vidéo** | Max 240 minutes |
| **Formats vidéo** | MP4, MOV |

### 8.2 Permissions Requises

En **Mode Développement**:
- ✅ Permissions de base disponibles immédiatement
- ✅ Fonctionne avec Pages ajoutées comme "Test Pages"

En **Mode Production**:
- ⚠️ Nécessite validation par Facebook (App Review)
- ⚠️ Justifier l'utilisation de chaque permission
- ⚠️ Peut prendre 3-7 jours

### 8.3 Expiration des Tokens

| Type de Token | Durée de Vie | Solution |
|---------------|--------------|----------|
| **User Token (court terme)** | 1-2 heures | Échanger contre long terme |
| **User Token (long terme)** | 60 jours | Refresh automatique |
| **Page Token** | Permanent | Stocké avec le User Token |

**Important**: Les Page Access Tokens ne expirent pas si obtenus depuis un Long-Lived User Token!

---

## Étape 9: Renouvellement des Tokens

### 9.1 Échanger un Token Court Terme contre Long Terme

```typescript
/**
 * Échange un token court terme contre un token long terme
 * @param shortLivedToken Token obtenu après OAuth
 * @returns Token long terme (60 jours)
 */
async function exchangeForLongLivedToken(
  shortLivedToken: string
): Promise<string> {
  const url = new URL('https://graph.facebook.com/v18.0/oauth/access_token');

  url.searchParams.append('grant_type', 'fb_exchange_token');
  url.searchParams.append('client_id', import.meta.env.VITE_FACEBOOK_APP_ID);
  url.searchParams.append('client_secret', import.meta.env.VITE_FACEBOOK_APP_SECRET);
  url.searchParams.append('fb_exchange_token', shortLivedToken);

  const response = await fetch(url.toString());
  const data = await response.json();

  if (data.error) {
    throw new Error(data.error.message);
  }

  return data.access_token;
}
```

### 9.2 Intégrer dans le Callback OAuth

Dans `src/components/OAuthCallback.tsx`:

```typescript
// Après avoir reçu le code d'autorisation
const shortToken = await exchangeCodeForToken(code);
const longToken = await exchangeForLongLivedToken(shortToken);

// Sauvegarder le token long terme dans Supabase
await saveConnection('facebook', username, {
  access_token: longToken,
  refresh_token: null,
  expires_at: Date.now() + (60 * 24 * 60 * 60 * 1000) // 60 jours
});
```

---

## Étape 10: Troubleshooting

### Erreur: "This authorization code has been used"

**Cause**: Le code d'autorisation a déjà été échangé contre un token

**Solution**:
- Ne tentez l'échange qu'une seule fois
- Si vous obtenez cette erreur, recommencez le processus OAuth

### Erreur: "Invalid OAuth access token"

**Cause**: Token expiré ou invalide

**Solution**:
```typescript
// Vérifier l'expiration du token avant utilisation
if (Date.now() >= tokenExpiresAt) {
  // Demander à l'utilisateur de se reconnecter
  alert('Votre session Facebook a expiré. Veuillez vous reconnecter.');
  // Rediriger vers la page de connexion
}
```

### Erreur: "Permissions error"

**Cause**: Permission manquante ou refusée par l'utilisateur

**Solution**:
- Vérifiez que toutes les permissions sont demandées dans `scopes`
- Demandez à l'utilisateur de réautoriser l'application

### Erreur: "Cannot publish to this page"

**Cause**: La Page n'est pas ajoutée comme "Test Page" en mode développement

**Solution**:
1. Allez dans le Dashboard Facebook App
2. Section "Roles" > "Test Pages"
3. Ajoutez votre Page Facebook

### Posts non visibles publiquement

**Cause**: En mode développement, les posts peuvent être privés

**Solution**:
- Les posts de test sont souvent visibles uniquement par les admins
- Mettez l'app en mode "Live" pour des posts publics (nécessite App Review)

---

## Résumé des Fichiers Modifiés

✅ **Configuration existante** (déjà fait):
- `src/config/oauth.ts` - Configuration Facebook OAuth
- `src/types/social.ts` - Type `facebook` ajouté
- `src/components/ConnectedAccountsPage.tsx` - UI Facebook
- `.env` - Variables d'environnement

✨ **Nouveau fichier créé**:
- `src/services/publishers/FacebookPublisher.ts` - Service de publication

📝 **Modifications SQL suggérées**:
- Ajouter colonne `page_id` pour gérer les Pages multiples

---

## Checklist Complète

### Configuration
- [ ] Application Facebook créée (réutilisation Instagram OK)
- [ ] Page Facebook créée et ajoutée comme "Test Page"
- [ ] Variables d'environnement configurées (`.env`)
- [ ] Permissions vérifiées (`pages_manage_posts`, `pages_read_engagement`)

### Développement
- [ ] `FacebookPublisher.ts` créé et implémenté
- [ ] Intégration dans `CreatePostPage.tsx`
- [ ] Gestion des Pages multiples
- [ ] Échange de tokens (court → long terme)

### Tests
- [ ] Test de connexion OAuth (redirections OK)
- [ ] Test publication texte seul
- [ ] Test publication avec image
- [ ] Test publication avec vidéo
- [ ] Test récupération des Pages
- [ ] Vérification tokens chiffrés dans Supabase

### Production (plus tard)
- [ ] Soumettre App Review Facebook
- [ ] Obtenir permissions production
- [ ] Tester avec utilisateurs réels
- [ ] Monitorer les limites de taux

---

## Prochaine Étape

Une fois Facebook fonctionnel, passez à **TikTok** (Guide suivant: `docs/oauth-guides/TIKTOK.md`)

**Temps estimé pour Facebook**: 3-4 heures
**Complexité**: ⭐⭐ Facile (réutilise l'app Instagram)

---

**📚 Ressources Officielles**:
- [Facebook Graph API](https://developers.facebook.com/docs/graph-api/)
- [Pages API](https://developers.facebook.com/docs/pages-api/)
- [Publishing Posts](https://developers.facebook.com/docs/pages-api/posts/)
- [Access Tokens](https://developers.facebook.com/docs/facebook-login/guides/access-tokens/)

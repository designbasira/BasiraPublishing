# Guide d'Intégration Reddit

## Vue d'ensemble

Reddit propose une API pour publier des posts, commenter et interagir avec les communautés. L'intégration utilise OAuth 2.0 et permet de publier dans des subreddits spécifiques.

**Niveau de Difficulté**: ⭐⭐⭐ Moyen
**Temps d'Intégration Estimé**: 5-7 heures
**Prérequis**: Compte Reddit + Karma minimum

---

## Étape 1: Prérequis

### 1.1 Compte Requis

Vous devez avoir:
- ✅ Un compte Reddit actif
- ✅ Email vérifié
- ✅ Karma minimum (recommandé: 50+ karma)
- ✅ Compte âgé de plus de 30 jours (pour certains subreddits)

### 1.2 Créer un Compte Reddit

Si vous n'avez pas de compte:

1. Allez sur [reddit.com](https://www.reddit.com)
2. Cliquez sur **"Sign Up"**
3. Créez un compte avec email
4. Vérifiez votre email
5. Participez aux communautés pour gagner du karma

**⚠️ Important**: Les nouveaux comptes ont des limitations (rate limiting strict, restrictions dans certains subreddits).

---

## Étape 2: Créer une Application Reddit

### 2.1 Accéder aux Préférences d'Application

1. Allez sur [reddit.com/prefs/apps](https://www.reddit.com/prefs/apps)
2. Scrollez en bas
3. Cliquez sur **"are you a developer? create an app..."**

### 2.2 Remplir les Informations

**App details**:
- **Name**: `BasiraPublishing`
- **App type**: Sélectionnez **"web app"**
- **Description**: `Social media management tool for content creators`
- **About URL**: `https://votredomaine.com`
- **Redirect URI**:
  ```
  http://localhost:5173/oauth/callback
  ```
  (Ajoutez d'autres URIs plus tard)
- **Permissions**: Laissez les valeurs par défaut

Cliquez sur **"create app"**

### 2.3 Récupérer les Credentials

Après création, vous verrez:
- **Client ID**: Sous le nom de l'app (ex: `abcdef123456`)
- **Client Secret**: Cliquez sur "edit" pour le voir (ex: `aBcDeF1234567890aBcDeF1234567890`)

**💾 Copiez et sauvegardez ces valeurs!**

### 2.4 Ajouter Plus de Redirect URIs

1. Cliquez sur **"edit"** sur votre app
2. Ajoutez:
   ```
   https://votredomaine.com/oauth/callback
   https://votredomaine.vercel.app/oauth/callback
   ```
3. Cliquez sur **"update app"**

---

## Étape 3: Configuration OAuth dans le Projet

### 3.1 Variables d'Environnement

Dans votre fichier `.env`:

```env
# Reddit OAuth
VITE_REDDIT_CLIENT_ID=votre_client_id_reddit
VITE_REDDIT_CLIENT_SECRET=votre_client_secret_reddit

# URL de base
VITE_APP_URL=http://localhost:5173
```

### 3.2 Vérifier la Configuration OAuth

Le fichier `src/config/oauth.ts` contient déjà la configuration Reddit:

```typescript
export const redditConfig: OAuthConfig = {
  clientId: import.meta.env.VITE_REDDIT_CLIENT_ID || '',
  clientSecret: import.meta.env.VITE_REDDIT_CLIENT_SECRET || '',
  redirectUri: getRedirectUri('reddit'),
  authorizationUrl: 'https://www.reddit.com/api/v1/authorize',
  tokenUrl: 'https://www.reddit.com/api/v1/access_token',
  scopes: [
    'identity',      // Lire les infos utilisateur
    'submit',        // Soumettre des posts
    'read',          // Lire le contenu
    'edit',          // Éditer les posts
    'mysubreddits'   // Lire les subreddits abonnés
  ],
  responseType: 'code'
};
```

---

## Étape 4: Implémenter le Publisher Reddit

### 4.1 Créer le Fichier Publisher

Créez le fichier `src/services/publishers/RedditPublisher.ts`:

```typescript
/**
 * Service de publication Reddit
 * Permet de publier des posts texte, liens et images dans des subreddits
 *
 * ⚠️ Reddit:
 * - Rate limiting strict (1 post toutes les 10 minutes pour nouveaux comptes)
 * - Nécessite karma minimum dans certains subreddits
 * - User-Agent requis et spécifique
 */

import { logger } from '../../utils/logger';

export interface PostContent {
  subreddit: string;         // Nom du subreddit (sans r/)
  title: string;             // Titre (max 300 caractères)
  text?: string;             // Texte pour post texte (Markdown)
  url?: string;              // URL pour post lien
  imageUrl?: string;         // URL image pour post image
  nsfw?: boolean;            // Marquer comme NSFW
  spoiler?: boolean;         // Marquer comme spoiler
  flairId?: string;          // ID du flair (optionnel)
}

export interface PublishResult {
  success: boolean;
  postId?: string;
  postUrl?: string;
  error?: string;
}

export interface UserInfo {
  name: string;
  id: string;
  iconImg: string;
  linkKarma: number;
  commentKarma: number;
  created: number;
}

export interface Subreddit {
  name: string;
  displayName: string;
  title: string;
  subscribers: number;
  publicDescription: string;
}

/**
 * Service de publication Reddit
 */
export class RedditPublisher {
  private readonly baseUrl = 'https://oauth.reddit.com';
  private readonly userAgent = 'BasiraPublishing/1.0.0';

  /**
   * Publie un post sur Reddit
   *
   * @param accessToken Token d'accès OAuth
   * @param content Contenu du post
   * @returns Résultat de la publication
   */
  async submitPost(
    accessToken: string,
    content: PostContent
  ): Promise<PublishResult> {
    try {
      logger.info('Submitting post to Reddit', {
        subreddit: content.subreddit,
        title: content.title
      });

      // Validation
      const validation = this.validatePost(content);
      if (!validation.isValid) {
        return { success: false, error: validation.error };
      }

      // Déterminer le type de post
      let kind: 'self' | 'link' | 'image' = 'self';
      if (content.url) {
        kind = 'link';
      } else if (content.imageUrl) {
        kind = 'image';
      }

      // Construire le payload
      const params = new URLSearchParams({
        api_type: 'json',
        kind: kind,
        sr: content.subreddit,
        title: content.title,
        nsfw: content.nsfw ? 'true' : 'false',
        spoiler: content.spoiler ? 'true' : 'false'
      });

      // Ajouter le contenu selon le type
      if (kind === 'self' && content.text) {
        params.append('text', content.text);
      } else if (kind === 'link' && content.url) {
        params.append('url', content.url);
      } else if (kind === 'image' && content.imageUrl) {
        params.append('url', content.imageUrl);
      }

      // Ajouter le flair si présent
      if (content.flairId) {
        params.append('flair_id', content.flairId);
      }

      // Soumettre le post
      const response = await fetch(`${this.baseUrl}/api/submit`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'User-Agent': this.userAgent,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: params
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(
          error.message || error.error || 'Échec de la publication'
        );
      }

      const data = await response.json();

      // Vérifier les erreurs Reddit
      if (data.json?.errors && data.json.errors.length > 0) {
        const errorMsg = data.json.errors[0][1];
        throw new Error(errorMsg);
      }

      const postData = data.json?.data;
      const postId = postData?.name;
      const postUrl = postData?.url;

      logger.info('Post submitted successfully', { postId, postUrl });

      return {
        success: true,
        postId,
        postUrl
      };
    } catch (error) {
      logger.error('Error submitting post to Reddit', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue'
      };
    }
  }

  /**
   * Récupère les informations de l'utilisateur
   */
  async getUserInfo(accessToken: string): Promise<UserInfo> {
    try {
      const response = await fetch(`${this.baseUrl}/api/v1/me`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'User-Agent': this.userAgent
        }
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Impossible de récupérer les infos');
      }

      const data = await response.json();

      return {
        name: data.name,
        id: data.id,
        iconImg: data.icon_img,
        linkKarma: data.link_karma,
        commentKarma: data.comment_karma,
        created: data.created
      };
    } catch (error) {
      logger.error('Error fetching user info', error);
      throw error;
    }
  }

  /**
   * Récupère les subreddits auxquels l'utilisateur est abonné
   */
  async getSubscribedSubreddits(
    accessToken: string,
    limit: number = 100
  ): Promise<Subreddit[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/subreddits/mine/subscriber?limit=${limit}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'User-Agent': this.userAgent
          }
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Impossible de récupérer les subreddits');
      }

      const data = await response.json();
      const subreddits: Subreddit[] = data.data.children.map((child: any) => ({
        name: child.data.name,
        displayName: child.data.display_name,
        title: child.data.title,
        subscribers: child.data.subscribers,
        publicDescription: child.data.public_description
      }));

      return subreddits;
    } catch (error) {
      logger.error('Error fetching subreddits', error);
      throw error;
    }
  }

  /**
   * Récupère les posts de l'utilisateur
   */
  async getUserPosts(
    accessToken: string,
    username: string,
    limit: number = 25
  ): Promise<any[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/user/${username}/submitted?limit=${limit}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'User-Agent': this.userAgent
          }
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Impossible de récupérer les posts');
      }

      const data = await response.json();
      return data.data.children.map((child: any) => child.data);
    } catch (error) {
      logger.error('Error fetching user posts', error);
      throw error;
    }
  }

  /**
   * Supprime un post
   */
  async deletePost(
    accessToken: string,
    postId: string
  ): Promise<boolean> {
    try {
      logger.info('Deleting Reddit post', { postId });

      const params = new URLSearchParams({
        id: postId
      });

      const response = await fetch(`${this.baseUrl}/api/del`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'User-Agent': this.userAgent,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: params
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Impossible de supprimer le post');
      }

      logger.info('Post deleted successfully', { postId });
      return true;
    } catch (error) {
      logger.error('Error deleting post', error);
      throw error;
    }
  }

  /**
   * Récupère les flairs disponibles dans un subreddit
   */
  async getSubredditFlairs(
    accessToken: string,
    subreddit: string
  ): Promise<any[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/r/${subreddit}/api/link_flair_v2`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'User-Agent': this.userAgent
          }
        }
      );

      if (!response.ok) {
        return [];
      }

      const data = await response.json();
      return data || [];
    } catch (error) {
      logger.error('Error fetching flairs', error);
      return [];
    }
  }

  /**
   * Valide un post avant soumission
   */
  validatePost(content: PostContent): { isValid: boolean; error?: string } {
    // Subreddit requis
    if (!content.subreddit || content.subreddit.trim().length === 0) {
      return {
        isValid: false,
        error: 'Le subreddit est requis'
      };
    }

    // Titre requis
    if (!content.title || content.title.trim().length === 0) {
      return {
        isValid: false,
        error: 'Le titre est requis'
      };
    }

    // Limite titre
    if (content.title.length > 300) {
      return {
        isValid: false,
        error: 'Le titre ne peut pas dépasser 300 caractères'
      };
    }

    // Au moins un type de contenu
    if (!content.text && !content.url && !content.imageUrl) {
      return {
        isValid: false,
        error: 'Le post doit contenir du texte, un lien ou une image'
      };
    }

    return { isValid: true };
  }

  /**
   * Formate du texte en Markdown Reddit
   */
  formatMarkdown(text: string): string {
    // Reddit supporte Markdown standard
    return text;
  }
}
```

---

## Étape 5: Intégrer dans l'Application

### 5.1 Utiliser le Publisher

Dans `src/components/CreatePostPage.tsx`:

```typescript
import { RedditPublisher } from '../services/publishers/RedditPublisher';

const redditPublisher = new RedditPublisher();

async function handleRedditPublish() {
  try {
    // 1. Récupérer la connexion Reddit
    const connection = await getSocialConnection('reddit');

    if (!connection || !connection.access_token) {
      alert('Veuillez connecter votre compte Reddit');
      return;
    }

    // 2. Récupérer les subreddits abonnés
    setStatus('Chargement des subreddits...');
    const subreddits = await redditPublisher.getSubscribedSubreddits(
      connection.access_token
    );

    // 3. Laisser l'utilisateur choisir le subreddit
    const selectedSubreddit = subreddits[0].displayName; // Ou via UI

    // 4. Préparer le contenu
    let content: PostContent;

    if (selectedImage) {
      // Upload de l'image vers storage
      const imageUrl = await uploadImageToStorage(selectedImage);

      content = {
        subreddit: selectedSubreddit,
        title: postTitle,
        imageUrl: imageUrl,
        nsfw: false,
        spoiler: false
      };
    } else if (postUrl) {
      content = {
        subreddit: selectedSubreddit,
        title: postTitle,
        url: postUrl
      };
    } else {
      content = {
        subreddit: selectedSubreddit,
        title: postTitle,
        text: postContent // Markdown supporté
      };
    }

    // 5. Publier
    setStatus('Publication sur Reddit...');
    const result = await redditPublisher.submitPost(
      connection.access_token,
      content
    );

    if (result.success) {
      alert(`Post publié! URL: ${result.postUrl}`);
    } else {
      alert(`Erreur: ${result.error}`);
    }
  } catch (error) {
    console.error('Erreur publication Reddit:', error);
    alert('Erreur lors de la publication');
  }
}
```

### 5.2 Sélecteur de Subreddit

```typescript
function SubredditSelector({ subreddits, onSelect }: {
  subreddits: Subreddit[];
  onSelect: (subreddit: Subreddit) => void;
}) {
  const [selected, setSelected] = useState(subreddits[0]?.displayName);

  return (
    <div className="space-y-2">
      <label className="text-sm text-muted-foreground">
        Subreddit
      </label>
      <select
        value={selected}
        onChange={(e) => {
          const sub = subreddits.find(s => s.displayName === e.target.value);
          if (sub) {
            setSelected(sub.displayName);
            onSelect(sub);
          }
        }}
        className="w-full p-2 rounded-lg bg-secondary border border-border"
      >
        {subreddits.map(sub => (
          <option key={sub.name} value={sub.displayName}>
            r/{sub.displayName} ({sub.subscribers.toLocaleString()} membres)
          </option>
        ))}
      </select>

      <p className="text-xs text-muted-foreground">
        {subreddits.find(s => s.displayName === selected)?.publicDescription}
      </p>
    </div>
  );
}
```

### 5.3 Formulaire de Post Reddit

```typescript
function RedditPostForm() {
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');

  return (
    <div className="space-y-4">
      <div>
        <label className="text-sm text-muted-foreground">
          Titre (requis)
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={300}
          placeholder="Titre accrocheur"
          className="w-full p-2 rounded-lg bg-secondary border border-border"
        />
        <span className="text-xs text-muted-foreground">
          {title.length}/300 caractères
        </span>
      </div>

      <div>
        <label className="text-sm text-muted-foreground">
          Contenu (Markdown supporté)
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          placeholder="**Gras** *Italique* [Lien](url)"
          className="w-full p-2 rounded-lg bg-secondary border border-border"
        />
      </div>
    </div>
  );
}
```

---

## Étape 6: Tester l'Intégration

### 6.1 Test de Connexion OAuth

1. Lancez l'application: `npm run dev`
2. Allez sur "Comptes Connectés"
3. Cliquez sur "Connecter" pour Reddit
4. Autorisez l'application
5. Vérifiez la connexion réussie

### 6.2 Test de Publication

**⚠️ Avant de publier**:
- Testez d'abord dans r/test (subreddit de test)
- Vérifiez les règles du subreddit
- Évitez le spam

1. Allez sur "Créer une Publication"
2. Sélectionnez Reddit
3. Choisissez r/test
4. Titre: `"Test de publication depuis BasiraPublishing"`
5. Texte: `"Je teste mon application de gestion multi-réseaux!"`
6. Cliquez sur "Publier"
7. Vérifiez sur [reddit.com/r/test](https://www.reddit.com/r/test)

---

## Étape 7: Contraintes et Limites

### 7.1 Limites Techniques

| Contrainte | Limite |
|------------|--------|
| **Titre** | Max 300 caractères |
| **Texte** | Max 40,000 caractères |
| **Images** | Max 20 Mo |
| **Formats image** | JPG, PNG, GIF |

### 7.2 Rate Limits

| Type de Compte | Limite Posts |
|----------------|--------------|
| **Nouveau compte** | 1 post / 10 minutes |
| **Compte établi** | 1 post / 5-10 minutes |
| **Compte avec karma élevé** | Plus flexible |

### 7.3 Restrictions par Subreddit

Chaque subreddit a ses propres règles:
- Karma minimum requis
- Âge minimum du compte
- Types de posts autorisés
- Flairs obligatoires
- Limitations de fréquence

**Exemples**:
- r/pics: Requiert un flair
- r/videos: Pas de self-promo
- r/memes: Karma minimum

---

## Étape 8: Refresh Token

### 8.1 Expiration des Tokens

Les tokens Reddit **n'expirent pas** par défaut, mais peuvent être révoqués:
- Par l'utilisateur
- Si le mot de passe change
- Si l'app est désactivée

### 8.2 Gestion des Erreurs d'Auth

```typescript
/**
 * Vérifie si le token Reddit est toujours valide
 */
async function checkRedditTokenValidity(accessToken: string): Promise<boolean> {
  try {
    const publisher = new RedditPublisher();
    await publisher.getUserInfo(accessToken);
    return true;
  } catch (error: any) {
    if (error.message.includes('401') || error.message.includes('403')) {
      return false;
    }
    throw error;
  }
}
```

---

## Étape 9: Troubleshooting

### Erreur: "You're doing that too much. Try again in X minutes."

**Cause**: Rate limit dépassé (trop de posts récents)

**Solution**:
- Attendre le temps indiqué
- Espacer les publications (min 10 min)
- Gagner du karma pour réduire les restrictions

### Erreur: "Subreddit requires X karma to post"

**Cause**: Karma insuffisant

**Solution**:
- Participer aux communautés (commenter, upvote)
- Gagner du karma
- Tester dans des subreddits sans restrictions (r/test, r/CasualConversation)

### Erreur: "Title required"

**Cause**: Titre manquant ou vide

**Solution**:
- Toujours fournir un titre
- Min 1 caractère, max 300

### Erreur: "Invalid subreddit"

**Cause**: Subreddit n'existe pas ou est privé

**Solution**:
- Vérifier l'orthographe (sensible à la casse)
- S'assurer d'être membre du subreddit si privé
- Ne pas inclure "r/" dans le nom

### Post publié mais invisible

**Cause**: Post en attente de modération ou filtré par spam

**Solution**:
- Attendre la validation manuelle
- Vérifier les règles du subreddit
- Contacter les modérateurs si nécessaire

---

## Résumé des Fichiers Modifiés

✅ **Configuration existante**:
- `src/config/oauth.ts` - Configuration Reddit OAuth
- `src/types/social.ts` - Type `reddit` ajouté

✨ **Nouveau fichier créé**:
- `src/services/publishers/RedditPublisher.ts` - Service de publication

---

## Checklist Complète

### Configuration
- [ ] Compte Reddit créé et vérifié
- [ ] Karma minimum obtenu (50+ recommandé)
- [ ] Application Reddit créée
- [ ] Redirect URIs configurées
- [ ] Credentials récupérés
- [ ] Variables d'environnement configurées

### Développement
- [ ] `RedditPublisher.ts` créé et implémenté
- [ ] Intégration dans `CreatePostPage.tsx`
- [ ] Sélecteur de subreddit
- [ ] Support post texte, lien, image
- [ ] Formatage Markdown
- [ ] User-Agent correct

### Tests
- [ ] Test de connexion OAuth
- [ ] Test dans r/test (subreddit de test)
- [ ] Test post texte
- [ ] Test post image
- [ ] Test post lien
- [ ] Vérification sur reddit.com

### Production
- [ ] Respecter les rate limits (min 10 min entre posts)
- [ ] Vérifier les règles de chaque subreddit
- [ ] Monitoring des erreurs
- [ ] Gestion du karma minimum

---

## Prochaine Étape

Passez à **Snapchat** (Guide suivant: `docs/oauth-guides/SNAPCHAT.md`)

**Temps estimé pour Reddit**: 5-7 heures
**Complexité**: ⭐⭐⭐ Moyen (rate limits stricts, règles par subreddit)

---

**📚 Ressources Officielles**:
- [Reddit API Documentation](https://www.reddit.com/dev/api/)
- [OAuth 2.0](https://github.com/reddit-archive/reddit/wiki/OAuth2)
- [API Rules](https://github.com/reddit-archive/reddit/wiki/API)
- [Rate Limiting](https://www.reddit.com/r/redditdev/comments/14elqd4/api_changes_faq/)

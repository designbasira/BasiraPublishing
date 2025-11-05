# Guide d'Intégration Threads

## Vue d'ensemble

Threads (par Meta) est une plateforme de microblogging liée à Instagram. L'API Threads permet de publier du texte et des images. Threads utilise la même infrastructure OAuth que Facebook/Instagram.

**Niveau de Difficulté**: ⭐⭐⭐ Moyen
**Temps d'Intégration Estimé**: 5-7 heures
**Prérequis**: Application Facebook + Compte Instagram

---

## Étape 1: Prérequis

### 1.1 Compte Requis

Vous devez avoir:
- ✅ Un compte Instagram (lié à Threads)
- ✅ Un compte Threads actif
- ✅ Application Facebook créée (peut réutiliser celle d'Instagram/Facebook)

### 1.2 Créer un Compte Threads

Si vous n'avez pas de compte Threads:

1. Téléchargez l'app **Threads** (iOS/Android)
2. Connectez-vous avec votre compte Instagram
3. Configurez votre profil Threads
4. Acceptez de lier Threads à Instagram

**⚠️ Important**: Threads nécessite un compte Instagram pour fonctionner.

---

## Étape 2: Configuration de l'Application Facebook

### 2.1 Utiliser l'Application Existante

Threads utilise la même application Facebook qu'Instagram:

1. Allez sur [developers.facebook.com/apps](https://developers.facebook.com/apps)
2. Sélectionnez votre application existante
3. Vous pouvez réutiliser les mêmes credentials

### 2.2 Activer l'API Threads

1. Dans le tableau de bord de l'application
2. Allez dans **"Products"** (ou "Add Product")
3. Recherchez **"Threads API"**
4. Cliquez sur **"Set Up"**

**⏱️ Disponibilité**: L'API Threads est en beta limitée. Vous devrez peut-être rejoindre une liste d'attente.

### 2.3 Configurer les Permissions

Dans **"App Review" > "Permissions and Features"**, demandez:

| Permission | Description |
|------------|-------------|
| `threads_basic` | Accès de base au profil |
| `threads_content_publish` | Publier du contenu |
| `threads_read_replies` | Lire les réponses (optionnel) |

---

## Étape 3: Configuration OAuth dans le Projet

### 3.1 Variables d'Environnement

Dans votre fichier `.env`:

```env
# Threads OAuth (utilise les mêmes credentials que Facebook/Instagram)
VITE_THREADS_APP_ID=votre_facebook_app_id
VITE_THREADS_APP_SECRET=votre_facebook_app_secret

# URL de base
VITE_APP_URL=http://localhost:5173
```

**Note**: Les credentials sont les mêmes que Facebook.

### 3.2 Vérifier la Configuration OAuth

Le fichier `src/config/oauth.ts` contient déjà la configuration Threads:

```typescript
export const threadsConfig: OAuthConfig = {
  clientId: import.meta.env.VITE_THREADS_APP_ID || '',
  clientSecret: import.meta.env.VITE_THREADS_APP_SECRET || '',
  redirectUri: getRedirectUri('threads'),
  authorizationUrl: 'https://threads.net/oauth/authorize',
  tokenUrl: 'https://graph.threads.net/oauth/access_token',
  scopes: [
    'threads_basic',
    'threads_content_publish'
  ],
  responseType: 'code'
};
```

---

## Étape 4: Implémenter le Publisher Threads

### 4.1 Créer le Fichier Publisher

Créez le fichier `src/services/publishers/ThreadsPublisher.ts`:

```typescript
/**
 * Service de publication Threads
 * Permet de publier du texte et des images sur Threads
 *
 * ⚠️ Threads API:
 * - En beta limitée
 * - Processus de publication en 2 étapes (create container → publish)
 * - Similaire à Instagram
 */

import { logger } from '../../utils/logger';

export interface ThreadContent {
  text: string;              // Max 500 caractères
  imageUrl?: string;         // URL de l'image (optionnel)
  linkAttachment?: string;   // URL à attacher (optionnel)
  replyToId?: string;        // ID du thread parent pour répondre
}

export interface PublishResult {
  success: boolean;
  threadId?: string;
  permalink?: string;
  error?: string;
}

export interface UserProfile {
  id: string;
  username: string;
  threadsProfilePictureUrl: string;
  threadsBiography?: string;
}

/**
 * Service de publication Threads
 */
export class ThreadsPublisher {
  private readonly baseUrl = 'https://graph.threads.net/v1.0';

  /**
   * Publie un thread sur Threads
   * Processus en 2 étapes: créer container → publier
   *
   * @param accessToken Token d'accès Threads
   * @param userId ID utilisateur Threads
   * @param content Contenu du thread
   * @returns Résultat de la publication
   */
  async publishThread(
    accessToken: string,
    userId: string,
    content: ThreadContent
  ): Promise<PublishResult> {
    try {
      logger.info('Publishing thread', {
        textLength: content.text.length,
        hasImage: !!content.imageUrl
      });

      // Validation
      const validation = this.validateThread(content);
      if (!validation.isValid) {
        return { success: false, error: validation.error };
      }

      // Étape 1: Créer le container
      const containerId = await this.createMediaContainer(
        accessToken,
        userId,
        content
      );

      // Attendre un peu pour que Threads traite le container
      await this.wait(2000); // 2 secondes

      // Étape 2: Publier le container
      const result = await this.publishMediaContainer(
        accessToken,
        userId,
        containerId
      );

      logger.info('Thread published successfully', {
        threadId: result.threadId
      });

      return result;
    } catch (error) {
      logger.error('Error publishing thread', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue'
      };
    }
  }

  /**
   * Étape 1: Créer un container de média
   * Prépare le thread avant publication
   */
  private async createMediaContainer(
    accessToken: string,
    userId: string,
    content: ThreadContent
  ): Promise<string> {
    const url = `${this.baseUrl}/${userId}/threads`;

    const params = new URLSearchParams({
      media_type: content.imageUrl ? 'IMAGE' : 'TEXT',
      text: content.text,
      access_token: accessToken
    });

    // Ajouter l'image si présente
    if (content.imageUrl) {
      params.append('image_url', content.imageUrl);
    }

    // Ajouter le lien si présent
    if (content.linkAttachment) {
      params.append('link_attachment', content.linkAttachment);
    }

    // Ajouter reply_to si c'est une réponse
    if (content.replyToId) {
      params.append('reply_to_id', content.replyToId);
    }

    const response = await fetch(url, {
      method: 'POST',
      body: params
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(
        error.error?.message || 'Échec de la création du container'
      );
    }

    const data = await response.json();

    logger.info('Media container created', { containerId: data.id });

    return data.id;
  }

  /**
   * Étape 2: Publier le container créé
   */
  private async publishMediaContainer(
    accessToken: string,
    userId: string,
    containerId: string
  ): Promise<PublishResult> {
    const url = `${this.baseUrl}/${userId}/threads_publish`;

    const params = new URLSearchParams({
      creation_id: containerId,
      access_token: accessToken
    });

    const response = await fetch(url, {
      method: 'POST',
      body: params
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(
        error.error?.message || 'Échec de la publication'
      );
    }

    const data = await response.json();
    const threadId = data.id;

    // Récupérer le permalink
    const permalink = await this.getThreadPermalink(
      accessToken,
      threadId
    );

    return {
      success: true,
      threadId,
      permalink
    };
  }

  /**
   * Récupère le lien permanent d'un thread
   */
  private async getThreadPermalink(
    accessToken: string,
    threadId: string
  ): Promise<string> {
    try {
      const url = `${this.baseUrl}/${threadId}?fields=permalink&access_token=${accessToken}`;

      const response = await fetch(url);

      if (!response.ok) {
        return `https://www.threads.net/@username/post/${threadId}`;
      }

      const data = await response.json();
      return data.permalink;
    } catch (error) {
      logger.error('Error fetching permalink', error);
      return `https://www.threads.net/@username/post/${threadId}`;
    }
  }

  /**
   * Récupère le profil utilisateur Threads
   */
  async getUserProfile(
    accessToken: string,
    userId: string
  ): Promise<UserProfile> {
    try {
      const url = `${this.baseUrl}/${userId}?fields=id,username,threads_profile_picture_url,threads_biography&access_token=${accessToken}`;

      const response = await fetch(url);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de récupérer le profil');
      }

      const data = await response.json();

      return {
        id: data.id,
        username: data.username,
        threadsProfilePictureUrl: data.threads_profile_picture_url,
        threadsBiography: data.threads_biography
      };
    } catch (error) {
      logger.error('Error fetching user profile', error);
      throw error;
    }
  }

  /**
   * Récupère les threads de l'utilisateur
   */
  async getUserThreads(
    accessToken: string,
    userId: string,
    limit: number = 25
  ): Promise<any[]> {
    try {
      const url = `${this.baseUrl}/${userId}/threads?fields=id,text,timestamp,permalink&limit=${limit}&access_token=${accessToken}`;

      const response = await fetch(url);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de récupérer les threads');
      }

      const data = await response.json();
      return data.data || [];
    } catch (error) {
      logger.error('Error fetching user threads', error);
      throw error;
    }
  }

  /**
   * Récupère les insights d'un thread (statistiques)
   */
  async getThreadInsights(
    accessToken: string,
    threadId: string
  ): Promise<any> {
    try {
      const url = `${this.baseUrl}/${threadId}/insights?metric=views,likes,replies,reposts,quotes&access_token=${accessToken}`;

      const response = await fetch(url);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de récupérer les insights');
      }

      const data = await response.json();

      // Formater les insights
      const insights: any = {};
      data.data.forEach((metric: any) => {
        insights[metric.name] = metric.values[0]?.value || 0;
      });

      return insights;
    } catch (error) {
      logger.error('Error fetching thread insights', error);
      throw error;
    }
  }

  /**
   * Valide un thread avant publication
   */
  validateThread(content: ThreadContent): { isValid: boolean; error?: string } {
    // Texte requis
    if (!content.text || content.text.trim().length === 0) {
      return {
        isValid: false,
        error: 'Le thread doit contenir du texte'
      };
    }

    // Limite de caractères
    if (content.text.length > 500) {
      return {
        isValid: false,
        error: 'Le thread ne peut pas dépasser 500 caractères'
      };
    }

    return { isValid: true };
  }

  /**
   * Attendre un certain temps
   */
  private wait(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Récupère l'ID utilisateur Threads depuis le profil Instagram
   * (Threads et Instagram sont liés)
   */
  async getThreadsUserId(
    accessToken: string,
    instagramUserId: string
  ): Promise<string> {
    try {
      const url = `${this.baseUrl}/${instagramUserId}/threads_user_id?access_token=${accessToken}`;

      const response = await fetch(url);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de récupérer l\'ID Threads');
      }

      const data = await response.json();
      return data.threads_user_id;
    } catch (error) {
      logger.error('Error fetching Threads user ID', error);
      throw error;
    }
  }
}
```

---

## Étape 5: Intégrer dans l'Application

### 5.1 Utiliser le Publisher

Dans `src/components/CreatePostPage.tsx`:

```typescript
import { ThreadsPublisher } from '../services/publishers/ThreadsPublisher';

const threadsPublisher = new ThreadsPublisher();

async function handleThreadsPublish() {
  try {
    // 1. Récupérer la connexion Threads
    const connection = await getSocialConnection('threads');

    if (!connection || !connection.access_token) {
      alert('Veuillez connecter votre compte Threads');
      return;
    }

    // 2. Récupérer l'ID utilisateur Threads
    // Note: Vous devrez le sauvegarder lors de l'OAuth
    const threadsUserId = connection.platform_user_id;

    if (!threadsUserId) {
      alert('ID utilisateur Threads manquant');
      return;
    }

    // 3. Upload de l'image si présente (vers Supabase Storage)
    let imageUrl: string | undefined;

    if (selectedImage) {
      setStatus('Upload de l\'image...');
      imageUrl = await uploadImageToStorage(selectedImage);
    }

    // 4. Publier le thread
    setStatus('Publication du thread...');

    const result = await threadsPublisher.publishThread(
      connection.access_token,
      threadsUserId,
      {
        text: threadText,
        imageUrl: imageUrl
      }
    );

    if (result.success) {
      alert(`Thread publié! URL: ${result.permalink}`);
    } else {
      alert(`Erreur: ${result.error}`);
    }
  } catch (error) {
    console.error('Erreur publication Threads:', error);
    alert('Erreur lors de la publication');
  }
}
```

### 5.2 Sauvegarder l'ID Utilisateur lors de l'OAuth

Dans `src/components/OAuthCallback.tsx`, après l'échange du code:

```typescript
// Pour Threads, récupérer l'ID utilisateur
if (platform === 'threads') {
  const threadsPublisher = new ThreadsPublisher();

  // D'abord récupérer l'ID Instagram (Threads est lié à Instagram)
  const instagramUserId = await getInstagramUserId(accessToken);

  // Puis récupérer l'ID Threads
  const threadsUserId = await threadsPublisher.getThreadsUserId(
    accessToken,
    instagramUserId
  );

  // Sauvegarder avec l'ID utilisateur
  await saveConnection('threads', username, {
    access_token: accessToken,
    refresh_token: refreshToken,
    expires_at: expiresAt,
    platform_user_id: threadsUserId // Important!
  });
}
```

### 5.3 Compteur de Caractères

```typescript
function ThreadComposer() {
  const [threadText, setThreadText] = useState('');

  const remaining = 500 - threadText.length;

  return (
    <div>
      <textarea
        value={threadText}
        onChange={(e) => setThreadText(e.target.value)}
        maxLength={500}
        placeholder="Quoi de neuf sur Threads ?"
        className="w-full p-3 rounded-lg bg-secondary border border-border"
        rows={4}
      />

      <div className="flex justify-between items-center mt-2">
        <span className={`text-sm ${remaining < 0 ? 'text-red-500' : 'text-muted-foreground'}`}>
          {remaining} caractères restants
        </span>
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
3. Cliquez sur "Connecter" pour Threads
4. Autorisez l'application (via Instagram/Facebook)
5. Vérifiez la connexion réussie

### 6.2 Test de Publication Texte

1. Allez sur "Créer une Publication"
2. Sélectionnez Threads
3. Écrivez: `"Je teste mon application BasiraPublishing sur Threads! 🚀"`
4. Cliquez sur "Publier"
5. Vérifiez sur l'app Threads (mobile ou [threads.net](https://www.threads.net))

### 6.3 Test de Publication avec Image

1. Sélectionnez une image
2. Ajoutez un texte
3. Publiez
4. Vérifiez que l'image apparaît sur Threads

---

## Étape 7: Contraintes et Limites

### 7.1 Limites Techniques

| Contrainte | Limite |
|------------|--------|
| **Caractères** | Max 500 |
| **Images par thread** | 1 image (pas de carrousel) |
| **Taille image** | Max 8 Mo |
| **Formats image** | JPG, PNG |
| **Vidéos** | Supportées (mais API en beta) |
| **Threads/jour** | ~100-200 (estimation) |

### 7.2 Limites API

| Action | Limite |
|--------|--------|
| **Appels API/heure** | ~200 |
| **Publications/jour** | ~100 |

**⚠️ Note**: L'API Threads est encore en beta. Les limites peuvent changer.

### 7.3 Différences avec Twitter

Threads vs Twitter:
- ✅ 500 caractères (vs 280 sur Twitter)
- ❌ Pas de retweet/quote tweet direct
- ❌ Pas de hashtags (utiliser # dans le texte)
- ❌ API plus limitée (beta)
- ✅ Meilleure intégration avec Instagram

---

## Étape 8: Refresh Token

### 8.1 Expiration des Tokens

Les tokens Threads suivent la même logique que Facebook:
- **Short-lived token**: 1-2 heures
- **Long-lived token**: 60 jours

### 8.2 Échanger pour un Long-Lived Token

```typescript
/**
 * Échange un token court terme contre un long terme
 * (même processus que Facebook)
 */
async function exchangeForLongLivedToken(
  shortLivedToken: string
): Promise<string> {
  const url = 'https://graph.threads.net/access_token';

  const params = new URLSearchParams({
    grant_type: 'th_exchange_token',
    client_secret: import.meta.env.VITE_THREADS_APP_SECRET,
    access_token: shortLivedToken
  });

  const response = await fetch(`${url}?${params}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Échec du refresh token');
  }

  const data = await response.json();
  return data.access_token;
}
```

### 8.3 Refresh du Long-Lived Token

```typescript
/**
 * Rafraîchit un long-lived token (valable 60 jours)
 */
async function refreshLongLivedToken(
  longLivedToken: string
): Promise<string> {
  const url = 'https://graph.threads.net/refresh_access_token';

  const params = new URLSearchParams({
    grant_type: 'th_refresh_token',
    access_token: longLivedToken
  });

  const response = await fetch(`${url}?${params}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Échec du refresh');
  }

  const data = await response.json();
  return data.access_token;
}
```

---

## Étape 9: Troubleshooting

### Erreur: "Threads API not available"

**Cause**: L'API Threads est en beta limitée

**Solution**:
- Vérifier que vous avez accès à l'API Threads dans votre app Facebook
- Rejoindre la liste d'attente si nécessaire
- Contacter le support Meta

### Erreur: "Invalid user ID"

**Cause**: L'ID utilisateur Threads n'est pas correct

**Solution**:
- S'assurer de récupérer l'ID Threads (pas Instagram)
- Utiliser `getThreadsUserId()` avec l'ID Instagram
- Vérifier que le compte Instagram est bien lié à Threads

### Erreur: "Media container not ready"

**Cause**: Threads n'a pas fini de traiter le container

**Solution**:
```typescript
// Augmenter le temps d'attente
await this.wait(5000); // 5 secondes au lieu de 2
```

### Erreur: "Image URL not accessible"

**Cause**: L'URL de l'image n'est pas accessible publiquement

**Solution**:
- Vérifier que l'image est sur Supabase Storage avec accès public
- Tester l'URL dans un navigateur
- S'assurer que l'URL est en HTTPS

### Thread publié mais image manquante

**Cause**: Threads n'a pas pu télécharger l'image

**Solution**:
- Attendre quelques minutes (traitement asynchrone)
- Vérifier le format (JPG, PNG uniquement)
- Réduire la taille si > 8 Mo

---

## Résumé des Fichiers Modifiés

✅ **Configuration existante**:
- `src/config/oauth.ts` - Configuration Threads OAuth
- `src/types/social.ts` - Type `threads` ajouté

✨ **Nouveau fichier créé**:
- `src/services/publishers/ThreadsPublisher.ts` - Service de publication

📝 **Modification requise**:
- `src/components/OAuthCallback.tsx` - Sauvegarder l'ID utilisateur Threads

---

## Checklist Complète

### Configuration
- [ ] Compte Instagram créé et lié à Threads
- [ ] Compte Threads actif
- [ ] Application Facebook créée (réutilisation OK)
- [ ] Threads API activée dans l'app Facebook
- [ ] Permissions `threads_basic` et `threads_content_publish` obtenues
- [ ] Variables d'environnement configurées (mêmes que Facebook)

### Développement
- [ ] `ThreadsPublisher.ts` créé et implémenté
- [ ] Intégration dans `CreatePostPage.tsx`
- [ ] Sauvegarde de l'ID utilisateur Threads lors de l'OAuth
- [ ] Compteur de caractères (500 max)
- [ ] Upload d'images vers storage public
- [ ] Échange de tokens (short → long lived)

### Tests
- [ ] Test de connexion OAuth
- [ ] Test de récupération du profil Threads
- [ ] Test de publication texte seul
- [ ] Test de publication avec image
- [ ] Vérification sur l'app Threads
- [ ] Test de gestion d'erreurs

### Production
- [ ] API Threads disponible (sortie de beta)
- [ ] Tests avec utilisateurs réels
- [ ] Monitoring des limites API
- [ ] Gestion automatique du refresh token

---

## Prochaine Étape

Passez à **Telegram** (Guide suivant: `docs/oauth-guides/TELEGRAM.md`)

**Temps estimé pour Threads**: 5-7 heures
**Complexité**: ⭐⭐⭐ Moyen (API en beta, lié à Instagram)

**⚠️ Note Importante**: L'API Threads étant en beta limitée, certaines fonctionnalités peuvent être indisponibles ou changer sans préavis.

---

**📚 Ressources Officielles**:
- [Threads API Documentation](https://developers.facebook.com/docs/threads)
- [Publishing on Threads](https://developers.facebook.com/docs/threads/posts)
- [Threads API Access](https://developers.facebook.com/docs/threads/get-started)

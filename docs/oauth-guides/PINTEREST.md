# Guide d'Intégration Pinterest

## Vue d'ensemble

Pinterest propose une API visuelle pour épingler des images et créer des tableaux (boards). L'intégration est idéale pour les créateurs de contenu visuel et utilise OAuth 2.0.

**Niveau de Difficulté**: ⭐⭐ Facile
**Temps d'Intégration Estimé**: 4-6 heures
**Prérequis**: Compte Pinterest Business

---

## Étape 1: Prérequis

### 1.1 Compte Requis

Vous devez avoir:
- ✅ Un compte Pinterest
- ✅ Compte converti en **Pinterest Business** (gratuit)

### 1.2 Convertir en Compte Business

Si vous avez un compte personnel:

1. Allez sur [pinterest.com/business/create](https://www.pinterest.com/business/create/)
2. Cliquez sur **"Convertir le compte"**
3. Choisissez le type de business:
   - **Créateur de contenu** (pour influenceurs/créateurs)
   - **Entreprise** (pour marques/commerces)
4. Remplissez les informations:
   - Nom de l'entreprise: `BasiraPublishing`
   - Site web: `https://votredomaine.com`
   - Pays: Sélectionnez votre pays
5. Cliquez sur **"Suivant"**

**⏱️ Conversion**: Instantanée

---

## Étape 2: Créer une Application Pinterest

### 2.1 Accéder au Developer Portal

1. Allez sur [developers.pinterest.com/apps](https://developers.pinterest.com/apps/)
2. Connectez-vous avec votre compte Pinterest Business
3. Cliquez sur **"Connect app"**

### 2.2 Créer l'Application

**App information**:
- **App name**: `BasiraPublishing`
- **App description**:
  ```
  Social media management application that helps content creators
  schedule and publish visual content across multiple platforms
  including Pinterest.
  ```
- **App icon**: Uploadez un logo (optionnel)

**Platform**:
- Sélectionnez: **Web**

**Website / App link**:
- **App website**: `https://votredomaine.com`
- **Privacy policy**: `https://votredomaine.com/privacy`
- **Terms of service**: `https://votredomaine.com/terms`

**Redirect URIs**:
```
http://localhost:5173/oauth/callback
https://votredomaine.com/oauth/callback
https://votredomaine.vercel.app/oauth/callback
```

Cliquez sur **"Create"**

### 2.3 Récupérer les Credentials

Après création, vous verrez:
- **App ID**: `1234567890123456789`
- **App secret ID**: `abcdef1234567890abcdef1234567890`
- **App secret**: `xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

**💾 Copiez et sauvegardez ces valeurs!**

---

## Étape 3: Configuration OAuth dans le Projet

### 3.1 Variables d'Environnement

Dans votre fichier `.env`:

```env
# Pinterest OAuth
VITE_PINTEREST_APP_ID=votre_app_id_pinterest
VITE_PINTEREST_APP_SECRET=votre_app_secret_pinterest

# URL de base
VITE_APP_URL=http://localhost:5173
```

### 3.2 Vérifier la Configuration OAuth

Le fichier `src/config/oauth.ts` contient déjà la configuration Pinterest:

```typescript
export const pinterestConfig: OAuthConfig = {
  clientId: import.meta.env.VITE_PINTEREST_APP_ID || '',
  clientSecret: import.meta.env.VITE_PINTEREST_APP_SECRET || '',
  redirectUri: getRedirectUri('pinterest'),
  authorizationUrl: 'https://www.pinterest.com/oauth/',
  tokenUrl: 'https://api.pinterest.com/v5/oauth/token',
  scopes: [
    'boards:read',
    'boards:write',
    'pins:read',
    'pins:write',
    'user_accounts:read'
  ],
  responseType: 'code'
};
```

---

## Étape 4: Implémenter le Publisher Pinterest

### 4.1 Créer le Fichier Publisher

Créez le fichier `src/services/publishers/PinterestPublisher.ts`:

```typescript
/**
 * Service de publication Pinterest
 * Permet d'épingler des images sur des tableaux Pinterest
 *
 * ⚠️ Pinterest est centré sur le visuel:
 * - Toujours besoin d'une image ou vidéo
 * - Organisation par tableaux (boards)
 */

import { logger } from '../../utils/logger';

export interface PinContent {
  boardId: string;           // ID du tableau où épingler
  title: string;             // Titre du pin (max 100 caractères)
  description?: string;      // Description (max 500 caractères)
  imageUrl: string;          // URL de l'image à épingler
  link?: string;             // Lien externe (vers votre site)
  altText?: string;          // Texte alternatif pour accessibilité
}

export interface PublishResult {
  success: boolean;
  pinId?: string;
  pinUrl?: string;
  error?: string;
}

export interface Board {
  id: string;
  name: string;
  description?: string;
  privacy: 'PUBLIC' | 'PROTECTED' | 'SECRET';
  pinCount: number;
}

export interface UserInfo {
  username: string;
  accountType: string;
  profileImage: string;
  websiteUrl?: string;
  followerCount: number;
}

/**
 * Service de publication Pinterest
 */
export class PinterestPublisher {
  private readonly baseUrl = 'https://api.pinterest.com/v5';

  /**
   * Crée un pin sur Pinterest
   *
   * @param accessToken Token d'accès OAuth
   * @param content Contenu du pin
   * @returns Résultat de la publication
   */
  async createPin(
    accessToken: string,
    content: PinContent
  ): Promise<PublishResult> {
    try {
      logger.info('Creating pin on Pinterest', {
        boardId: content.boardId,
        title: content.title
      });

      // Validation
      const validation = this.validatePin(content);
      if (!validation.isValid) {
        return { success: false, error: validation.error };
      }

      // Construire le payload
      const payload: any = {
        board_id: content.boardId,
        title: content.title,
        media_source: {
          source_type: 'image_url',
          url: content.imageUrl
        }
      };

      if (content.description) {
        payload.description = content.description;
      }

      if (content.link) {
        payload.link = content.link;
      }

      if (content.altText) {
        payload.alt_text = content.altText;
      }

      // Créer le pin
      const response = await fetch(`${this.baseUrl}/pins`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(
          error.message || error.error_description || 'Échec de la création du pin'
        );
      }

      const data = await response.json();
      const pinId = data.id;
      const pinUrl = `https://www.pinterest.com/pin/${pinId}/`;

      logger.info('Pin created successfully', { pinId, pinUrl });

      return {
        success: true,
        pinId,
        pinUrl
      };
    } catch (error) {
      logger.error('Error creating pin', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue'
      };
    }
  }

  /**
   * Récupère les tableaux de l'utilisateur
   */
  async getUserBoards(accessToken: string): Promise<Board[]> {
    try {
      logger.info('Fetching user boards');

      const response = await fetch(
        `${this.baseUrl}/boards?page_size=100`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Impossible de récupérer les tableaux');
      }

      const data = await response.json();
      const boards: Board[] = data.items.map((board: any) => ({
        id: board.id,
        name: board.name,
        description: board.description,
        privacy: board.privacy,
        pinCount: board.pin_count
      }));

      logger.info('Boards fetched successfully', { count: boards.length });

      return boards;
    } catch (error) {
      logger.error('Error fetching boards', error);
      throw error;
    }
  }

  /**
   * Crée un nouveau tableau
   */
  async createBoard(
    accessToken: string,
    name: string,
    description?: string,
    privacy: 'PUBLIC' | 'PROTECTED' | 'SECRET' = 'PUBLIC'
  ): Promise<Board> {
    try {
      logger.info('Creating board', { name, privacy });

      const payload: any = {
        name,
        privacy
      };

      if (description) {
        payload.description = description;
      }

      const response = await fetch(`${this.baseUrl}/boards`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Impossible de créer le tableau');
      }

      const data = await response.json();

      const board: Board = {
        id: data.id,
        name: data.name,
        description: data.description,
        privacy: data.privacy,
        pinCount: 0
      };

      logger.info('Board created successfully', { boardId: board.id });

      return board;
    } catch (error) {
      logger.error('Error creating board', error);
      throw error;
    }
  }

  /**
   * Récupère les informations de l'utilisateur
   */
  async getUserInfo(accessToken: string): Promise<UserInfo> {
    try {
      const response = await fetch(
        `${this.baseUrl}/user_account`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Impossible de récupérer les infos');
      }

      const data = await response.json();

      return {
        username: data.username,
        accountType: data.account_type,
        profileImage: data.profile_image,
        websiteUrl: data.website_url,
        followerCount: data.follower_count || 0
      };
    } catch (error) {
      logger.error('Error fetching user info', error);
      throw error;
    }
  }

  /**
   * Récupère les pins d'un tableau
   */
  async getBoardPins(
    accessToken: string,
    boardId: string,
    pageSize: number = 25
  ): Promise<any[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/boards/${boardId}/pins?page_size=${pageSize}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Impossible de récupérer les pins');
      }

      const data = await response.json();
      return data.items || [];
    } catch (error) {
      logger.error('Error fetching board pins', error);
      throw error;
    }
  }

  /**
   * Supprime un pin
   */
  async deletePin(
    accessToken: string,
    pinId: string
  ): Promise<boolean> {
    try {
      logger.info('Deleting pin', { pinId });

      const response = await fetch(
        `${this.baseUrl}/pins/${pinId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Impossible de supprimer le pin');
      }

      logger.info('Pin deleted successfully', { pinId });
      return true;
    } catch (error) {
      logger.error('Error deleting pin', error);
      throw error;
    }
  }

  /**
   * Valide un pin avant création
   */
  validatePin(content: PinContent): { isValid: boolean; error?: string } {
    // Board ID requis
    if (!content.boardId) {
      return {
        isValid: false,
        error: 'Un tableau (board) doit être sélectionné'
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
    if (content.title.length > 100) {
      return {
        isValid: false,
        error: 'Le titre ne peut pas dépasser 100 caractères'
      };
    }

    // Limite description
    if (content.description && content.description.length > 500) {
      return {
        isValid: false,
        error: 'La description ne peut pas dépasser 500 caractères'
      };
    }

    // Image requise
    if (!content.imageUrl) {
      return {
        isValid: false,
        error: 'Une image est requise pour créer un pin'
      };
    }

    // Vérifier que l'URL est valide
    try {
      new URL(content.imageUrl);
    } catch {
      return {
        isValid: false,
        error: 'L\'URL de l\'image n\'est pas valide'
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

    // Taille max: 20 MB
    const maxSize = 20 * 1024 * 1024; // 20 MB
    if (imageFile.size > maxSize) {
      return {
        isValid: false,
        error: 'Image trop volumineuse. Maximum 20 Mo.'
      };
    }

    return { isValid: true };
  }
}
```

---

## Étape 5: Intégrer dans l'Application

### 5.1 Utiliser le Publisher

Dans `src/components/CreatePostPage.tsx`:

```typescript
import { PinterestPublisher } from '../services/publishers/PinterestPublisher';

const pinterestPublisher = new PinterestPublisher();

async function handlePinterestPublish() {
  try {
    // 1. Récupérer la connexion Pinterest
    const connection = await getSocialConnection('pinterest');

    if (!connection || !connection.access_token) {
      alert('Veuillez connecter votre compte Pinterest');
      return;
    }

    // 2. Récupérer les tableaux
    setStatus('Chargement des tableaux...');
    const boards = await pinterestPublisher.getUserBoards(connection.access_token);

    if (boards.length === 0) {
      alert('Aucun tableau trouvé. Créez un tableau sur Pinterest d\'abord.');
      return;
    }

    // 3. Laisser l'utilisateur choisir le tableau
    const selectedBoard = boards[0]; // Ou via un sélecteur UI

    // 4. Upload de l'image vers votre storage (Supabase)
    setStatus('Upload de l\'image...');
    const imageUrl = await uploadImageToStorage(selectedImage);

    // 5. Créer le pin
    setStatus('Création du pin...');
    const result = await pinterestPublisher.createPin(
      connection.access_token,
      {
        boardId: selectedBoard.id,
        title: pinTitle,
        description: pinDescription,
        imageUrl: imageUrl,
        link: 'https://votredomaine.com', // Optionnel
        altText: pinTitle
      }
    );

    if (result.success) {
      alert(`Pin créé! URL: ${result.pinUrl}`);
    } else {
      alert(`Erreur: ${result.error}`);
    }
  } catch (error) {
    console.error('Erreur publication Pinterest:', error);
    alert('Erreur lors de la publication');
  }
}
```

### 5.2 Ajouter un Sélecteur de Tableau

```typescript
function BoardSelector({ boards, onBoardSelect }: {
  boards: Board[];
  onBoardSelect: (board: Board) => void;
}) {
  const [selectedBoardId, setSelectedBoardId] = useState(boards[0]?.id);

  return (
    <div className="space-y-2">
      <label className="text-sm text-muted-foreground">
        Tableau Pinterest
      </label>
      <select
        value={selectedBoardId}
        onChange={(e) => {
          const board = boards.find(b => b.id === e.target.value);
          if (board) {
            setSelectedBoardId(board.id);
            onBoardSelect(board);
          }
        }}
        className="w-full p-2 rounded-lg bg-secondary border border-border"
      >
        {boards.map(board => (
          <option key={board.id} value={board.id}>
            {board.name} ({board.pinCount} pins)
          </option>
        ))}
      </select>

      <button
        onClick={() => handleCreateBoard()}
        className="text-sm text-blue-500 hover:underline"
      >
        + Créer un nouveau tableau
      </button>
    </div>
  );
}
```

### 5.3 Formulaire de Création de Pin

```typescript
function PinForm() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  return (
    <div className="space-y-4">
      <div>
        <label className="text-sm text-muted-foreground">
          Titre du pin (requis)
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={100}
          placeholder="Ex: Recette de cookies délicieux"
          className="w-full p-2 rounded-lg bg-secondary border border-border"
        />
        <span className="text-xs text-muted-foreground">
          {title.length}/100 caractères
        </span>
      </div>

      <div>
        <label className="text-sm text-muted-foreground">
          Description (optionnel)
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={500}
          rows={4}
          placeholder="Décrivez votre pin..."
          className="w-full p-2 rounded-lg bg-secondary border border-border"
        />
        <span className="text-xs text-muted-foreground">
          {description.length}/500 caractères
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
3. Cliquez sur "Connecter" pour Pinterest
4. Autorisez l'application
5. Vérifiez la connexion réussie

### 6.2 Test de Création de Pin

1. Créez un tableau de test sur Pinterest (si vous n'en avez pas):
   - Allez sur [pinterest.com](https://www.pinterest.com)
   - Cliquez sur votre profil
   - Cliquez sur "Créer" > "Tableau"
   - Nom: "Test BasiraPublishing"

2. Dans votre application:
   - Allez sur "Créer une Publication"
   - Sélectionnez Pinterest
   - Choisissez une image attractive
   - Titre: `"Test de publication depuis BasiraPublishing"`
   - Description: `"Application de gestion multi-réseaux pour créateurs de contenu"`
   - Sélectionnez le tableau "Test BasiraPublishing"
   - Cliquez sur "Publier"

3. Vérifiez sur [pinterest.com](https://www.pinterest.com):
   - Allez sur votre profil
   - Ouvrez le tableau "Test BasiraPublishing"
   - Le pin devrait apparaître

---

## Étape 7: Contraintes et Limites

### 7.1 Limites Techniques

| Contrainte | Limite |
|------------|--------|
| **Titre** | Max 100 caractères |
| **Description** | Max 500 caractères |
| **Taille image** | Max 20 Mo |
| **Dimensions image** | Min 100x100px, recommandé 1000x1500px |
| **Ratio image** | 2:3 (vertical) recommandé |
| **Formats image** | JPG, PNG, GIF, WEBP |
| **Taille vidéo** | Max 2 Go |
| **Durée vidéo** | 4 secondes - 15 minutes |
| **Pins/jour** | ~200 (limite non officielle) |

### 7.2 Limites API

| Action | Limite |
|--------|--------|
| **Appels API/jour** | 1,000 (niveau standard) |
| **Pins créés/jour** | ~200 |
| **Boards créés/jour** | ~50 |

### 7.3 Bonnes Pratiques Pinterest

Pinterest favorise le contenu visuel de qualité:
- ✅ Images verticales (ratio 2:3)
- ✅ Résolution élevée (1000x1500px ou plus)
- ✅ Texte superposé lisible
- ✅ Couleurs vives et contrastées
- ✅ Descriptions riches en mots-clés
- ❌ Images floues ou pixelisées
- ❌ Spam ou contenu répétitif
- ❌ Images trop horizontales

**Recommandations**:
- Épingler 5-30 fois par jour (réparti)
- Utiliser des hashtags pertinents
- Créer des tableaux thématiques
- Ajouter des liens vers votre site

---

## Étape 8: Refresh Token

### 8.1 Expiration des Tokens

Les tokens Pinterest **n'expirent jamais** par défaut, sauf si:
- L'utilisateur révoque l'accès
- L'application est désactivée
- Le mot de passe Pinterest est changé

### 8.2 Gestion des Erreurs d'Authentification

```typescript
/**
 * Vérifie si le token Pinterest est toujours valide
 */
async function checkPinterestTokenValidity(accessToken: string): Promise<boolean> {
  try {
    const publisher = new PinterestPublisher();
    await publisher.getUserInfo(accessToken);
    return true;
  } catch (error) {
    logger.error('Pinterest token invalid', error);
    return false;
  }
}

/**
 * Utilisation avant publication
 */
async function publishToPinterest() {
  const connection = await getSocialConnection('pinterest');

  if (!connection) {
    alert('Compte non connecté');
    return;
  }

  // Vérifier la validité
  const isValid = await checkPinterestTokenValidity(connection.access_token);

  if (!isValid) {
    alert('Votre session Pinterest a expiré. Veuillez vous reconnecter.');
    await deleteConnection('pinterest');
    return;
  }

  // Continuer la publication...
}
```

---

## Étape 9: Troubleshooting

### Erreur: "Invalid image URL"

**Cause**: L'URL de l'image n'est pas accessible publiquement

**Solution**:
- Assurez-vous que l'image est hébergée sur un serveur accessible (Supabase Storage public)
- Vérifiez que l'URL commence par `https://` (pas `http://`)
- Testez l'URL dans un navigateur

### Erreur: "Board not found"

**Cause**: Board ID invalide ou supprimé

**Solution**:
- Rafraîchir la liste des tableaux avant publication
- Vérifier que le tableau existe toujours sur Pinterest
- Demander à l'utilisateur de sélectionner un autre tableau

### Erreur: "Image too large"

**Cause**: Image > 20 Mo

**Solution**:
```typescript
// Compresser l'image avant upload
async function compressImage(file: File): Promise<File> {
  // Utiliser une librairie comme browser-image-compression
  const options = {
    maxSizeMB: 10,
    maxWidthOrHeight: 1920
  };
  const compressed = await imageCompression(file, options);
  return compressed;
}
```

### Erreur: "Invalid title"

**Cause**: Titre vide ou trop long

**Solution**:
- Vérifier que le titre contient 1-100 caractères
- Utiliser la validation avant publication

### Pin créé mais image manquante

**Cause**: Pinterest n'a pas pu télécharger l'image depuis l'URL

**Solution**:
- Vérifier que l'URL est accessible publiquement
- Attendre quelques minutes (Pinterest peut mettre du temps à traiter)
- Vérifier les permissions CORS si l'image est sur votre domaine

---

## Résumé des Fichiers Modifiés

✅ **Configuration existante**:
- `src/config/oauth.ts` - Configuration Pinterest OAuth
- `src/types/social.ts` - Type `pinterest` ajouté

✨ **Nouveau fichier créé**:
- `src/services/publishers/PinterestPublisher.ts` - Service de publication

---

## Checklist Complète

### Configuration
- [ ] Compte Pinterest créé
- [ ] Compte converti en Pinterest Business
- [ ] Application Pinterest créée
- [ ] Redirect URIs configurées
- [ ] Credentials récupérés
- [ ] Variables d'environnement configurées
- [ ] Au moins 1 tableau créé sur Pinterest

### Développement
- [ ] `PinterestPublisher.ts` créé et implémenté
- [ ] Intégration dans `CreatePostPage.tsx`
- [ ] Sélecteur de tableau ajouté
- [ ] Formulaire de pin créé (titre, description)
- [ ] Upload d'images vers storage public
- [ ] Validation d'image implémentée

### Tests
- [ ] Test de connexion OAuth
- [ ] Test de récupération des tableaux
- [ ] Test de création de pin avec image
- [ ] Test de création de pin avec lien externe
- [ ] Vérification sur pinterest.com
- [ ] Test de gestion d'erreurs

### Production
- [ ] Tests avec différentes tailles d'images
- [ ] Tests avec différents ratios d'images
- [ ] Monitoring des limites API
- [ ] Optimisation des images (compression)

---

## Prochaine Étape

Wave 2 terminée! Passez à **Wave 3 (Complémentaires)** avec **Threads** (Guide suivant: `docs/oauth-guides/THREADS.md`)

**Temps estimé pour Pinterest**: 4-6 heures
**Complexité**: ⭐⭐ Facile (API simple, pas d'upload complexe)

---

**📚 Ressources Officielles**:
- [Pinterest API Documentation](https://developers.pinterest.com/docs/api/v5/)
- [Pins API](https://developers.pinterest.com/docs/api/v5/#tag/pins)
- [Boards API](https://developers.pinterest.com/docs/api/v5/#tag/boards)
- [OAuth 2.0](https://developers.pinterest.com/docs/getting-started/authentication/)
- [Best Practices](https://developers.pinterest.com/docs/getting-started/best-practices/)

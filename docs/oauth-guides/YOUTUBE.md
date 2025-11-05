# Guide d'Intégration YouTube

## Vue d'ensemble

YouTube fait partie de l'écosystème Google et utilise Google OAuth 2.0. L'API YouTube Data permet d'uploader des vidéos, gérer des playlists, et récupérer des statistiques détaillées.

**Niveau de Difficulté**: ⭐⭐⭐ Moyen
**Temps d'Intégration Estimé**: 6-8 heures
**Prérequis**: Compte Google + Chaîne YouTube

---

## Étape 1: Prérequis

### 1.1 Compte Requis

Vous devez avoir:
- ✅ Un compte Google
- ✅ Une chaîne YouTube créée
- ✅ Chaîne vérifiée (pour uploader vidéos > 15 minutes)

### 1.2 Créer une Chaîne YouTube

Si vous n'avez pas encore de chaîne:

1. Allez sur [youtube.com](https://www.youtube.com)
2. Connectez-vous avec votre compte Google
3. Cliquez sur votre avatar en haut à droite
4. Sélectionnez **"Créer une chaîne"**
5. Choisissez un nom pour votre chaîne
6. Personnalisez avec avatar et bannière

### 1.3 Vérifier votre Chaîne

Pour uploader des vidéos > 15 minutes:

1. Allez sur [youtube.com/verify](https://www.youtube.com/verify)
2. Sélectionnez votre pays
3. Choisissez la vérification par SMS ou appel vocal
4. Entrez le code de vérification reçu

---

## Étape 2: Créer un Projet Google Cloud

### 2.1 Accéder à Google Cloud Console

1. Allez sur [console.cloud.google.com](https://console.cloud.google.com)
2. Connectez-vous avec votre compte Google
3. Acceptez les conditions d'utilisation

### 2.2 Créer un Nouveau Projet

1. Cliquez sur le sélecteur de projet (en haut à gauche)
2. Cliquez sur **"Nouveau projet"**
3. Remplissez les informations:
   - **Nom du projet**: `BasiraPublishing`
   - **Organisation**: Laissez vide (ou sélectionnez si vous avez)
4. Cliquez sur **"Créer"**

**⏱️ Temps de création**: 30 secondes à 1 minute

### 2.3 Activer l'API YouTube Data v3

1. Dans le menu (☰), allez dans **"APIs & Services" > "Library"**
2. Recherchez **"YouTube Data API v3"**
3. Cliquez sur l'API
4. Cliquez sur **"Enable"** (Activer)

**⚠️ Important**: Sans cette étape, les appels API échoueront avec une erreur 403.

---

## Étape 3: Configurer l'Écran de Consentement OAuth

### 3.1 Créer l'Écran de Consentement

1. Allez dans **"APIs & Services" > "OAuth consent screen"**
2. Sélectionnez **"External"** (pour utilisateurs hors organisation)
3. Cliquez sur **"Create"**

### 3.2 Remplir les Informations

**Informations de l'application**:
- **App name**: `BasiraPublishing`
- **User support email**: `votre.email@example.com`
- **App logo**: (Optionnel) Uploadez votre logo

**Domaines de l'application**:
- **Application home page**: `https://votredomaine.com`
- **Application privacy policy**: `https://votredomaine.com/privacy`
- **Application terms of service**: `https://votredomaine.com/terms`

**Authorized domains**:
```
votredomaine.com
vercel.app
```

**Developer contact information**:
- Email de contact: `votre.email@example.com`

3. Cliquez sur **"Save and Continue"**

### 3.3 Ajouter les Scopes (Permissions)

1. Cliquez sur **"Add or Remove Scopes"**
2. Recherchez et ajoutez ces scopes:

| Scope | Description |
|-------|-------------|
| `https://www.googleapis.com/auth/youtube.upload` | Upload de vidéos |
| `https://www.googleapis.com/auth/youtube` | Gestion complète de la chaîne |
| `https://www.googleapis.com/auth/youtube.readonly` | Lecture des infos |
| `https://www.googleapis.com/auth/userinfo.profile` | Infos de profil |

3. Cliquez sur **"Update"**
4. Cliquez sur **"Save and Continue"**

### 3.4 Ajouter des Utilisateurs de Test

En mode développement, seuls les utilisateurs de test peuvent utiliser l'app:

1. Cliquez sur **"Add Users"**
2. Ajoutez les adresses Gmail des testeurs:
   ```
   votreemail@gmail.com
   testeur1@gmail.com
   testeur2@gmail.com
   ```
3. Cliquez sur **"Save and Continue"**

**⚠️ Très Important**: Sans cette étape, vous obtiendrez une erreur "Access blocked" lors de l'OAuth!

---

## Étape 4: Créer les Credentials OAuth

### 4.1 Créer un OAuth 2.0 Client ID

1. Allez dans **"APIs & Services" > "Credentials"**
2. Cliquez sur **"Create Credentials" > "OAuth client ID"**
3. Sélectionnez **"Web application"**

### 4.2 Configurer le Client

**Nom**:
```
BasiraPublishing Web Client
```

**Authorized JavaScript origins**:
```
http://localhost:5173
https://votredomaine.com
https://votredomaine.vercel.app
```

**Authorized redirect URIs**:
```
http://localhost:5173/oauth/callback
https://votredomaine.com/oauth/callback
https://votredomaine.vercel.app/oauth/callback
```

4. Cliquez sur **"Create"**

### 4.3 Récupérer les Credentials

Une popup s'affiche avec:
- **Client ID**: `1234567890-abcdefghijklmnop.apps.googleusercontent.com`
- **Client Secret**: `GOCSPX-abcdefghijklmnopqrstuvwxyz`

**💾 Copiez et sauvegardez ces valeurs!**

---

## Étape 5: Configuration OAuth dans le Projet

### 5.1 Variables d'Environnement

Dans votre fichier `.env`:

```env
# YouTube OAuth (Google)
VITE_YOUTUBE_CLIENT_ID=votre_client_id_google.apps.googleusercontent.com
VITE_YOUTUBE_CLIENT_SECRET=GOCSPX-votre_client_secret

# URL de base
VITE_APP_URL=http://localhost:5173
```

### 5.2 Vérifier la Configuration OAuth

Le fichier `src/config/oauth.ts` contient déjà la configuration YouTube:

```typescript
export const youtubeConfig: OAuthConfig = {
  clientId: import.meta.env.VITE_YOUTUBE_CLIENT_ID || '',
  clientSecret: import.meta.env.VITE_YOUTUBE_CLIENT_SECRET || '',
  redirectUri: getRedirectUri('youtube'),
  authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenUrl: 'https://oauth2.googleapis.com/token',
  scopes: [
    'https://www.googleapis.com/auth/youtube.upload',
    'https://www.googleapis.com/auth/youtube',
    'https://www.googleapis.com/auth/youtube.readonly',
    'https://www.googleapis.com/auth/userinfo.profile'
  ],
  responseType: 'code'
};
```

---

## Étape 6: Implémenter le Publisher YouTube

### 6.1 Créer le Fichier Publisher

Créez le fichier `src/services/publishers/YouTubePublisher.ts`:

```typescript
/**
 * Service de publication YouTube
 * Permet d'uploader des vidéos sur YouTube avec métadonnées
 *
 * ⚠️ YouTube nécessite un upload en plusieurs étapes:
 * 1. Initialiser l'upload avec métadonnées
 * 2. Uploader la vidéo en chunks
 * 3. Vérifier le statut du traitement
 */

import { logger } from '../../utils/logger';

export interface VideoMetadata {
  title: string;              // Max 100 caractères
  description: string;        // Max 5000 caractères
  tags?: string[];           // Max 500 caractères total
  categoryId?: string;       // ID de catégorie YouTube
  privacyStatus: 'public' | 'private' | 'unlisted';
  madeForKids?: boolean;
  embeddable?: boolean;
  publicStatsViewable?: boolean;
}

export interface VideoUploadResult {
  success: boolean;
  videoId?: string;
  videoUrl?: string;
  error?: string;
}

export interface ChannelInfo {
  id: string;
  title: string;
  customUrl?: string;
  thumbnailUrl: string;
  subscriberCount: number;
}

/**
 * Service de publication YouTube
 */
export class YouTubePublisher {
  private readonly baseUrl = 'https://www.googleapis.com/youtube/v3';
  private readonly uploadUrl = 'https://www.googleapis.com/upload/youtube/v3';

  /**
   * Upload une vidéo sur YouTube
   * Utilise l'API resumable upload pour grandes vidéos
   *
   * @param accessToken Token d'accès Google
   * @param videoFile Fichier vidéo à uploader
   * @param metadata Métadonnées de la vidéo
   * @returns Résultat de l'upload
   */
  async uploadVideo(
    accessToken: string,
    videoFile: File,
    metadata: VideoMetadata
  ): Promise<VideoUploadResult> {
    try {
      logger.info('Starting YouTube video upload', {
        title: metadata.title,
        size: videoFile.size
      });

      // Validation
      const validation = this.validateVideo(videoFile, metadata);
      if (!validation.isValid) {
        return { success: false, error: validation.error };
      }

      // Étape 1: Initialiser l'upload resumable
      const uploadUrl = await this.initializeResumableUpload(
        accessToken,
        metadata
      );

      // Étape 2: Uploader le fichier vidéo
      const videoId = await this.uploadVideoFile(
        uploadUrl,
        videoFile,
        accessToken
      );

      // Étape 3: Construire l'URL de la vidéo
      const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;

      logger.info('Video uploaded successfully', {
        videoId,
        videoUrl
      });

      return {
        success: true,
        videoId,
        videoUrl
      };
    } catch (error) {
      logger.error('Error uploading video to YouTube', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue'
      };
    }
  }

  /**
   * Initialise un upload resumable
   * Retourne l'URL où uploader le fichier vidéo
   */
  private async initializeResumableUpload(
    accessToken: string,
    metadata: VideoMetadata
  ): Promise<string> {
    const url = `${this.uploadUrl}/videos?uploadType=resumable&part=snippet,status`;

    const body = {
      snippet: {
        title: metadata.title,
        description: metadata.description,
        tags: metadata.tags || [],
        categoryId: metadata.categoryId || '22' // People & Blogs par défaut
      },
      status: {
        privacyStatus: metadata.privacyStatus,
        selfDeclaredMadeForKids: metadata.madeForKids || false,
        embeddable: metadata.embeddable !== false,
        publicStatsViewable: metadata.publicStatsViewable !== false
      }
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'X-Upload-Content-Type': 'video/*'
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(
        error.error?.message || 'Échec de l\'initialisation de l\'upload'
      );
    }

    // L'URL d'upload est retournée dans le header 'Location'
    const uploadUrl = response.headers.get('Location');
    if (!uploadUrl) {
      throw new Error('Upload URL not received');
    }

    logger.info('Resumable upload initialized', { uploadUrl });
    return uploadUrl;
  }

  /**
   * Upload le fichier vidéo vers l'URL resumable
   */
  private async uploadVideoFile(
    uploadUrl: string,
    videoFile: File,
    accessToken: string
  ): Promise<string> {
    logger.info('Uploading video file', {
      size: videoFile.size,
      type: videoFile.type
    });

    const response = await fetch(uploadUrl, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'video/*'
      },
      body: videoFile
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Échec de l\'upload vidéo');
    }

    const data = await response.json();
    const videoId = data.id;

    if (!videoId) {
      throw new Error('Video ID not received');
    }

    logger.info('Video file uploaded successfully', { videoId });
    return videoId;
  }

  /**
   * Récupère les informations de la chaîne YouTube
   */
  async getChannelInfo(accessToken: string): Promise<ChannelInfo> {
    try {
      const url = `${this.baseUrl}/channels?part=snippet,statistics&mine=true`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de récupérer les infos');
      }

      const data = await response.json();

      if (!data.items || data.items.length === 0) {
        throw new Error('Aucune chaîne trouvée');
      }

      const channel = data.items[0];

      return {
        id: channel.id,
        title: channel.snippet.title,
        customUrl: channel.snippet.customUrl,
        thumbnailUrl: channel.snippet.thumbnails.default.url,
        subscriberCount: parseInt(channel.statistics.subscriberCount) || 0
      };
    } catch (error) {
      logger.error('Error fetching YouTube channel info', error);
      throw error;
    }
  }

  /**
   * Récupère les statistiques d'une vidéo
   */
  async getVideoStatistics(
    accessToken: string,
    videoId: string
  ): Promise<any> {
    try {
      const url = `${this.baseUrl}/videos?part=statistics,snippet&id=${videoId}`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de récupérer les stats');
      }

      const data = await response.json();

      if (!data.items || data.items.length === 0) {
        throw new Error('Vidéo non trouvée');
      }

      const video = data.items[0];

      return {
        videoId: video.id,
        title: video.snippet.title,
        publishedAt: video.snippet.publishedAt,
        viewCount: parseInt(video.statistics.viewCount) || 0,
        likeCount: parseInt(video.statistics.likeCount) || 0,
        commentCount: parseInt(video.statistics.commentCount) || 0
      };
    } catch (error) {
      logger.error('Error fetching video statistics', error);
      throw error;
    }
  }

  /**
   * Liste les vidéos de la chaîne
   */
  async listVideos(
    accessToken: string,
    maxResults: number = 20
  ): Promise<any[]> {
    try {
      // Récupérer l'ID de la playlist "Uploads"
      const channelInfo = await this.getChannelInfo(accessToken);

      const url = `${this.baseUrl}/playlistItems?part=snippet&playlistId=${channelInfo.id}&maxResults=${maxResults}`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de lister les vidéos');
      }

      const data = await response.json();
      return data.items || [];
    } catch (error) {
      logger.error('Error listing YouTube videos', error);
      throw error;
    }
  }

  /**
   * Supprime une vidéo
   */
  async deleteVideo(
    accessToken: string,
    videoId: string
  ): Promise<boolean> {
    try {
      logger.info('Deleting YouTube video', { videoId });

      const url = `${this.baseUrl}/videos?id=${videoId}`;

      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de supprimer la vidéo');
      }

      logger.info('Video deleted successfully', { videoId });
      return true;
    } catch (error) {
      logger.error('Error deleting video', error);
      throw error;
    }
  }

  /**
   * Valide une vidéo avant upload
   */
  validateVideo(
    videoFile: File,
    metadata: VideoMetadata
  ): { isValid: boolean; error?: string } {
    // Formats acceptés
    const validFormats = [
      'video/mp4',
      'video/quicktime',
      'video/x-msvideo',
      'video/x-flv',
      'video/3gpp',
      'video/webm',
      'video/x-ms-wmv'
    ];

    if (!validFormats.includes(videoFile.type)) {
      return {
        isValid: false,
        error: 'Format vidéo non supporté. Utilisez MP4, MOV, AVI, FLV, 3GPP, WEBM ou WMV.'
      };
    }

    // Taille max: 256 GB (ou 12h de vidéo)
    const maxSize = 256 * 1024 * 1024 * 1024; // 256 GB
    if (videoFile.size > maxSize) {
      return {
        isValid: false,
        error: 'Vidéo trop volumineuse. Maximum 256 Go.'
      };
    }

    // Titre
    if (!metadata.title || metadata.title.length > 100) {
      return {
        isValid: false,
        error: 'Le titre doit contenir entre 1 et 100 caractères.'
      };
    }

    // Description
    if (metadata.description && metadata.description.length > 5000) {
      return {
        isValid: false,
        error: 'La description ne peut pas dépasser 5000 caractères.'
      };
    }

    // Tags
    if (metadata.tags) {
      const totalTagsLength = metadata.tags.join('').length;
      if (totalTagsLength > 500) {
        return {
          isValid: false,
          error: 'La longueur totale des tags ne peut pas dépasser 500 caractères.'
        };
      }
    }

    return { isValid: true };
  }

  /**
   * Liste des catégories YouTube disponibles
   */
  getCategories(): { id: string; name: string }[] {
    return [
      { id: '1', name: 'Film & Animation' },
      { id: '2', name: 'Autos & Vehicles' },
      { id: '10', name: 'Music' },
      { id: '15', name: 'Pets & Animals' },
      { id: '17', name: 'Sports' },
      { id: '19', name: 'Travel & Events' },
      { id: '20', name: 'Gaming' },
      { id: '22', name: 'People & Blogs' },
      { id: '23', name: 'Comedy' },
      { id: '24', name: 'Entertainment' },
      { id: '25', name: 'News & Politics' },
      { id: '26', name: 'Howto & Style' },
      { id: '27', name: 'Education' },
      { id: '28', name: 'Science & Technology' },
      { id: '29', name: 'Nonprofits & Activism' }
    ];
  }
}
```

---

## Étape 7: Intégrer dans l'Application

### 7.1 Utiliser le Publisher

Dans `src/components/CreatePostPage.tsx`:

```typescript
import { YouTubePublisher } from '../services/publishers/YouTubePublisher';

const youtubePublisher = new YouTubePublisher();

async function handleYouTubePublish() {
  try {
    // 1. Récupérer la connexion YouTube
    const connection = await getSocialConnection('youtube');

    if (!connection || !connection.access_token) {
      alert('Veuillez connecter votre compte YouTube');
      return;
    }

    // 2. Préparer les métadonnées
    const metadata = {
      title: videoTitle, // Max 100 caractères
      description: videoDescription, // Max 5000 caractères
      tags: videoTags, // Array de tags
      categoryId: selectedCategory, // ID de catégorie
      privacyStatus: 'public', // ou 'private', 'unlisted'
      madeForKids: false,
      embeddable: true,
      publicStatsViewable: true
    };

    // 3. Valider
    const validation = youtubePublisher.validateVideo(selectedVideo, metadata);
    if (!validation.isValid) {
      alert(validation.error);
      return;
    }

    // 4. Uploader
    setStatus('Upload vers YouTube...');
    const result = await youtubePublisher.uploadVideo(
      connection.access_token,
      selectedVideo,
      metadata
    );

    if (result.success) {
      alert(`Vidéo publiée! URL: ${result.videoUrl}`);
    } else {
      alert(`Erreur: ${result.error}`);
    }
  } catch (error) {
    console.error('Erreur publication YouTube:', error);
    alert('Erreur lors de la publication');
  }
}
```

### 7.2 Ajouter un Sélecteur de Catégorie

```typescript
function CategorySelector() {
  const categories = youtubePublisher.getCategories();

  return (
    <select
      value={selectedCategory}
      onChange={(e) => setSelectedCategory(e.target.value)}
      className="w-full p-2 rounded-lg bg-secondary border border-border"
    >
      {categories.map(cat => (
        <option key={cat.id} value={cat.id}>
          {cat.name}
        </option>
      ))}
    </select>
  );
}
```

---

## Étape 8: Tester l'Intégration

### 8.1 Test de Connexion OAuth

1. Lancez l'application: `npm run dev`
2. Allez sur "Comptes Connectés"
3. Cliquez sur "Connecter" pour YouTube
4. Sélectionnez votre compte Google
5. Acceptez les permissions demandées
6. Vérifiez la connexion réussie

### 8.2 Test de Publication

1. Préparez une vidéo de test:
   - Format: MP4
   - Durée: 10-60 secondes (test rapide)
   - Taille: < 500 Mo

2. Remplissez les métadonnées:
   - **Titre**: `"Test de publication depuis BasiraPublishing"`
   - **Description**: `"Vidéo de test uploadée via notre application de gestion multi-réseaux"`
   - **Tags**: `["test", "basira", "publishing"]`
   - **Catégorie**: `Science & Technology`
   - **Visibilité**: `unlisted` (non listée pour test)

3. Cliquez sur "Publier"

**⏱️ Temps d'upload**: Dépend de la taille (5-30 secondes pour 100 Mo)

### 8.3 Vérifier sur YouTube

1. Allez sur [youtube.com](https://www.youtube.com)
2. Cliquez sur votre avatar > **"Votre chaîne"**
3. Allez dans **"Contenu"**
4. La vidéo devrait apparaître dans vos uploads

---

## Étape 9: Contraintes et Limites

### 9.1 Limites Techniques

| Contrainte | Limite |
|------------|--------|
| **Taille vidéo** | Max 256 Go |
| **Durée vidéo** | Max 12 heures |
| **Formats vidéo** | MP4, MOV, AVI, FLV, 3GPP, WEBM, WMV |
| **Résolution** | Max 8K (7680x4320) |
| **Titre** | Max 100 caractères |
| **Description** | Max 5000 caractères |
| **Tags** | Max 500 caractères total |
| **Uploads/jour** | ~50-100 (compte standard) |

### 9.2 Quotas API

YouTube utilise un système de quotas:

| Action | Coût en Points | Quota Journalier |
|--------|----------------|------------------|
| **Upload vidéo** | 1600 points | 10 000 points |
| **Lire infos chaîne** | 1 point | par défaut |
| **Lire stats vidéo** | 1 point | |
| **Supprimer vidéo** | 50 points | |

**Calcul**: Avec 10 000 points/jour, vous pouvez uploader ~6 vidéos/jour.

**⚠️ Important**: Demandez une augmentation de quota si nécessaire via Google Cloud Console.

### 9.3 Traitement Vidéo

Après upload, YouTube traite la vidéo:
- **SD (360p, 480p)**: 5-15 minutes
- **HD (720p, 1080p)**: 15-30 minutes
- **4K/8K**: 30-60 minutes

La vidéo est visible immédiatement mais en basse qualité. Les qualités supérieures apparaissent progressivement.

---

## Étape 10: Refresh Token

### 10.1 Expiration des Tokens

Les tokens Google expirent après **1 heure**, mais le refresh token est permanent (jusqu'à révocation).

### 10.2 Implémenter le Refresh

```typescript
/**
 * Rafraîchit un access token Google expiré
 */
async function refreshYouTubeToken(refreshToken: string): Promise<string> {
  const url = 'https://oauth2.googleapis.com/token';

  const body = new URLSearchParams({
    client_id: import.meta.env.VITE_YOUTUBE_CLIENT_ID,
    client_secret: import.meta.env.VITE_YOUTUBE_CLIENT_SECRET,
    grant_type: 'refresh_token',
    refresh_token: refreshToken
  });

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error_description || 'Échec du refresh token');
  }

  const data = await response.json();
  return data.access_token;
}
```

### 10.3 Utilisation Automatique

```typescript
async function getValidAccessToken(platform: 'youtube'): Promise<string> {
  const connection = await getSocialConnection(platform);

  if (!connection) {
    throw new Error('Compte non connecté');
  }

  // Vérifier si le token est expiré
  if (Date.now() >= connection.expires_at) {
    logger.info('Access token expired, refreshing...');

    // Rafraîchir le token
    const newAccessToken = await refreshYouTubeToken(connection.refresh_token);

    // Mettre à jour dans la base de données
    await updateConnection(platform, {
      access_token: newAccessToken,
      expires_at: Date.now() + (60 * 60 * 1000) // 1 heure
    });

    return newAccessToken;
  }

  return connection.access_token;
}
```

---

## Étape 11: Troubleshooting

### Erreur: "Access blocked: This app's request is invalid"

**Cause**: L'écran de consentement OAuth n'est pas configuré correctement

**Solution**:
1. Vérifiez que l'écran de consentement est créé
2. Ajoutez votre email dans les "Test users"
3. Vérifiez les redirect URIs

### Erreur: "The request cannot be completed because you have exceeded your quota"

**Cause**: Quota API YouTube dépassé

**Solution**:
1. Vérifiez votre quota dans Google Cloud Console
2. Attendez 24h pour le reset du quota
3. Demandez une augmentation de quota

### Erreur: "Invalid video format"

**Cause**: Format vidéo non supporté

**Solution**:
```typescript
// Convertir en MP4 H.264 avant upload
// Formats recommandés: MP4, MOV, AVI
```

### Erreur: "Video is too long"

**Cause**: Chaîne non vérifiée (limite 15 min)

**Solution**:
1. Allez sur [youtube.com/verify](https://www.youtube.com/verify)
2. Vérifiez votre chaîne par SMS
3. La limite passe à 12 heures

### Upload très lent

**Cause**: Vidéo volumineuse ou connexion lente

**Solution**:
- Compresser la vidéo avant upload
- Utiliser un codec plus efficace (H.264)
- Implémenter un upload par chunks avec progression

---

## Résumé des Fichiers Modifiés

✅ **Configuration existante**:
- `src/config/oauth.ts` - Configuration YouTube OAuth
- `src/types/social.ts` - Type `youtube` ajouté

✨ **Nouveau fichier créé**:
- `src/services/publishers/YouTubePublisher.ts` - Service de publication

---

## Checklist Complète

### Configuration
- [ ] Compte Google créé
- [ ] Chaîne YouTube créée et vérifiée
- [ ] Projet Google Cloud créé
- [ ] API YouTube Data v3 activée
- [ ] Écran de consentement OAuth configuré
- [ ] Utilisateurs de test ajoutés
- [ ] OAuth Client ID créé
- [ ] Variables d'environnement configurées

### Développement
- [ ] `YouTubePublisher.ts` créé et implémenté
- [ ] Intégration dans `CreatePostPage.tsx`
- [ ] Sélecteur de catégorie ajouté
- [ ] Validation de vidéo implémentée
- [ ] Refresh token implémenté

### Tests
- [ ] Test de connexion OAuth
- [ ] Test d'upload vidéo courte
- [ ] Test d'upload vidéo longue (> 15 min)
- [ ] Test de métadonnées (titre, description, tags)
- [ ] Vérification sur YouTube
- [ ] Test de gestion d'erreurs

### Production
- [ ] Passer l'app en mode "Production" (après tests)
- [ ] Soumettre pour vérification Google (si nécessaire)
- [ ] Demander augmentation de quota
- [ ] Monitoring des quotas

---

## Prochaine Étape

Wave 1 (Essentielles) terminée! Passez à **Wave 2 (Populaires)** avec **Twitter/X** (Guide suivant: `docs/oauth-guides/TWITTER.md`)

**Temps estimé pour YouTube**: 6-8 heures
**Complexité**: ⭐⭐⭐ Moyen (configuration Google Cloud)

---

**📚 Ressources Officielles**:
- [YouTube Data API v3](https://developers.google.com/youtube/v3)
- [Uploading Videos](https://developers.google.com/youtube/v3/guides/uploading_a_video)
- [API Quotas](https://developers.google.com/youtube/v3/getting-started#quota)
- [OAuth 2.0 Google](https://developers.google.com/identity/protocols/oauth2)

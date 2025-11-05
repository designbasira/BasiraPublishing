# Guide d'Intégration TikTok

## Vue d'ensemble

TikTok propose une API robuste pour les créateurs et entreprises permettant de publier des vidéos et gérer du contenu. L'intégration nécessite un compte TikTok Business et une validation par TikTok.

**Niveau de Difficulté**: ⭐⭐⭐⭐ Difficile
**Temps d'Intégration Estimé**: 8-12 heures
**Prérequis**: Compte TikTok Business + Validation d'application

---

## Étape 1: Prérequis

### 1.1 Compte TikTok Requis

Vous devez avoir:
- ✅ Un compte TikTok Business (pas un compte personnel standard)
- ✅ Compte vérifié avec au moins 1000 followers (recommandé)
- ✅ Application approuvée par TikTok for Developers

**⚠️ Important**: TikTok a des critères stricts pour approuver les applications. Le processus peut prendre 1-2 semaines.

### 1.2 Convertir en Compte Business

1. Ouvrez l'application TikTok sur mobile
2. Allez dans **"Profil" > "Menu" (☰) > "Paramètres et confidentialité"**
3. Sélectionnez **"Gérer le compte"**
4. Choisissez **"Passer à un compte professionnel"**
5. Sélectionnez une catégorie pour votre entreprise
6. Remplissez les informations professionnelles

---

## Étape 2: Créer une Application TikTok for Developers

### 2.1 Inscription sur TikTok for Developers

1. Allez sur [developers.tiktok.com](https://developers.tiktok.com/)
2. Cliquez sur **"Register"** ou **"Login"**
3. Connectez-vous avec votre compte TikTok Business
4. Acceptez les conditions d'utilisation

### 2.2 Créer une Application

1. Dans le dashboard, cliquez sur **"Manage apps"**
2. Cliquez sur **"Connect an app"**
3. Remplissez les informations:

   **App Information**:
   - **App name**: `BasiraPublishing`
   - **App description**: `Application de gestion et publication multi-réseaux sociaux pour créateurs de contenu`
   - **Category**: `Social Media Management`
   - **Platform**: `Web`

   **App Details**:
   - **Website URL**: `https://votredomaine.com`
   - **Privacy Policy URL**: `https://votredomaine.com/privacy`
   - **Terms of Service URL**: `https://votredomaine.com/terms`

   **Contact Information**:
   - Email professionnel
   - Numéro de téléphone

4. Cliquez sur **"Submit"**

### 2.3 Attendre l'Approbation

- TikTok examine manuellement chaque application
- Délai: **1-2 semaines** en moyenne
- Vous recevrez un email de confirmation

**Pendant l'attente**, vous pouvez continuer le développement en mode "sandbox" avec vos propres comptes.

---

## Étape 3: Configuration de l'Application

### 3.1 Obtenir les Credentials

Une fois approuvé:

1. Allez dans le dashboard TikTok for Developers
2. Sélectionnez votre application
3. Dans **"Basic Information"**, notez:
   - **Client Key** (équivalent du Client ID)
   - **Client Secret**

### 3.2 Configurer les Redirect URIs

1. Dans l'onglet **"Login Kit"**
2. Section **"Redirect URIs"**, ajoutez:
   ```
   http://localhost:5173/oauth/callback
   https://votredomaine.com/oauth/callback
   https://votredomaine.vercel.app/oauth/callback
   ```

3. Cliquez sur **"Save"**

### 3.3 Demander les Permissions (Scopes)

TikTok utilise des "scopes" pour contrôler l'accès. Vous devez demander:

Dans l'onglet **"Permissions"**:

| Scope | Description | Usage |
|-------|-------------|-------|
| `user.info.basic` | Informations de base | Nom d'utilisateur, avatar |
| `video.list` | Lister les vidéos | Récupérer les vidéos existantes |
| `video.upload` | Uploader des vidéos | **Essentiel pour publier** |
| `video.publish` | Publier des vidéos | **Essentiel pour publier** |

**⚠️ Note**: Les scopes `video.upload` et `video.publish` nécessitent une justification détaillée lors de la demande.

---

## Étape 4: Configuration OAuth dans le Projet

### 4.1 Variables d'Environnement

Dans votre fichier `.env`:

```env
# TikTok OAuth
VITE_TIKTOK_CLIENT_KEY=votre_client_key_tiktok
VITE_TIKTOK_CLIENT_SECRET=votre_client_secret_tiktok

# URL de base
VITE_APP_URL=http://localhost:5173
```

### 4.2 Vérifier la Configuration OAuth

Le fichier `src/config/oauth.ts` contient déjà la configuration TikTok:

```typescript
export const tiktokConfig: OAuthConfig = {
  clientId: import.meta.env.VITE_TIKTOK_CLIENT_KEY || '',
  clientSecret: import.meta.env.VITE_TIKTOK_CLIENT_SECRET || '',
  redirectUri: getRedirectUri('tiktok'),
  authorizationUrl: 'https://www.tiktok.com/v2/auth/authorize',
  tokenUrl: 'https://open.tiktokapis.com/v2/oauth/token/',
  scopes: [
    'user.info.basic',
    'video.list',
    'video.upload',
    'video.publish'
  ],
  responseType: 'code'
};
```

---

## Étape 5: Implémenter le Publisher TikTok

### 5.1 Créer le Fichier Publisher

Créez le fichier `src/services/publishers/TikTokPublisher.ts`:

```typescript
/**
 * Service de publication TikTok
 * Permet d'uploader et publier des vidéos sur TikTok
 *
 * ⚠️ TikTok nécessite un processus en 3 étapes:
 * 1. Initialiser l'upload
 * 2. Uploader la vidéo
 * 3. Publier la vidéo
 */

import { logger } from '../../utils/logger';

export interface VideoContent {
  videoUrl: string;           // URL de la vidéo à uploader
  caption: string;            // Description (max 2200 caractères)
  privacyLevel?: 'PUBLIC' | 'SELF_ONLY' | 'MUTUAL_FOLLOW_FRIENDS';
  disableComment?: boolean;
  disableDuet?: boolean;
  disableStitch?: boolean;
  brandContentToggle?: boolean;
  brandOrganicToggle?: boolean;
}

export interface PublishResult {
  success: boolean;
  publishId?: string;
  shareUrl?: string;
  error?: string;
}

export interface UploadSession {
  uploadUrl: string;
  publishId: string;
}

/**
 * Service de publication TikTok
 */
export class TikTokPublisher {
  private readonly baseUrl = 'https://open.tiktokapis.com';
  private readonly apiVersion = 'v2';

  /**
   * Publie une vidéo sur TikTok
   * Processus complet en 3 étapes
   *
   * @param accessToken Token d'accès utilisateur
   * @param content Contenu vidéo à publier
   * @returns Résultat de la publication
   */
  async publishVideo(
    accessToken: string,
    content: VideoContent
  ): Promise<PublishResult> {
    try {
      logger.info('Starting TikTok video publication', {
        captionLength: content.caption.length
      });

      // Étape 1: Initialiser la session d'upload
      const session = await this.initializeUpload(accessToken, content);

      // Étape 2: Uploader la vidéo
      await this.uploadVideo(session.uploadUrl, content.videoUrl);

      // Étape 3: Publier la vidéo
      const result = await this.publishUploadedVideo(
        accessToken,
        session.publishId
      );

      logger.info('Video published successfully', {
        publishId: result.publishId
      });

      return result;
    } catch (error) {
      logger.error('Error publishing video to TikTok', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue'
      };
    }
  }

  /**
   * Étape 1: Initialise la session d'upload
   * Créé un emplacement temporaire pour uploader la vidéo
   */
  private async initializeUpload(
    accessToken: string,
    content: VideoContent
  ): Promise<UploadSession> {
    const url = `${this.baseUrl}/${this.apiVersion}/post/publish/video/init/`;

    const body = {
      post_info: {
        title: content.caption,
        privacy_level: content.privacyLevel || 'PUBLIC',
        disable_comment: content.disableComment || false,
        disable_duet: content.disableDuet || false,
        disable_stitch: content.disableStitch || false,
        video_cover_timestamp_ms: 1000 // Miniature à 1 seconde
      },
      source_info: {
        source: 'PULL_FROM_URL',
        video_url: content.videoUrl
      }
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(
        error.error?.message || 'Échec de l\'initialisation de l\'upload'
      );
    }

    const data = await response.json();

    if (data.error?.code !== 'ok') {
      throw new Error(data.error?.message || 'Erreur inconnue');
    }

    logger.info('Upload session initialized', {
      publishId: data.data.publish_id
    });

    return {
      uploadUrl: data.data.upload_url,
      publishId: data.data.publish_id
    };
  }

  /**
   * Étape 2: Upload la vidéo vers l'URL fournie
   * TikTok télécharge la vidéo depuis l'URL source
   */
  private async uploadVideo(
    uploadUrl: string,
    videoUrl: string
  ): Promise<void> {
    logger.info('Uploading video to TikTok', { videoUrl });

    // TikTok télécharge depuis videoUrl automatiquement
    // Pas besoin d'upload manuel si on utilise PULL_FROM_URL

    // Attendre que TikTok traite la vidéo (30-60 secondes)
    await this.waitForProcessing();

    logger.info('Video upload completed');
  }

  /**
   * Attend que TikTok traite la vidéo
   */
  private async waitForProcessing(): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, 45000)); // 45 secondes
  }

  /**
   * Étape 3: Publie la vidéo uploadée
   */
  private async publishUploadedVideo(
    accessToken: string,
    publishId: string
  ): Promise<PublishResult> {
    const url = `${this.baseUrl}/${this.apiVersion}/post/publish/status/fetch/`;

    const body = {
      publish_id: publishId
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Échec de la publication');
    }

    const data = await response.json();

    if (data.error?.code !== 'ok') {
      throw new Error(data.error?.message || 'Erreur de publication');
    }

    const status = data.data.status;

    // Vérifier le statut
    if (status === 'PUBLISH_COMPLETE') {
      return {
        success: true,
        publishId: publishId,
        shareUrl: data.data.share_url
      };
    } else if (status === 'PROCESSING') {
      // Toujours en traitement, réessayer plus tard
      throw new Error('Vidéo en cours de traitement. Réessayez dans 1 minute.');
    } else if (status === 'FAILED') {
      throw new Error('La publication a échoué. Vérifiez le format de la vidéo.');
    }

    throw new Error(`Statut inconnu: ${status}`);
  }

  /**
   * Récupère les informations du profil utilisateur
   */
  async getUserInfo(accessToken: string): Promise<any> {
    try {
      const url = `${this.baseUrl}/${this.apiVersion}/user/info/`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de récupérer les infos');
      }

      const data = await response.json();

      return {
        userId: data.data.user.open_id,
        username: data.data.user.union_id,
        displayName: data.data.user.display_name,
        avatarUrl: data.data.user.avatar_url
      };
    } catch (error) {
      logger.error('Error fetching TikTok user info', error);
      throw error;
    }
  }

  /**
   * Liste les vidéos publiées de l'utilisateur
   */
  async listVideos(
    accessToken: string,
    maxResults: number = 20
  ): Promise<any[]> {
    try {
      const url = `${this.baseUrl}/${this.apiVersion}/video/list/`;

      const body = {
        max_count: maxResults
      };

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Impossible de lister les vidéos');
      }

      const data = await response.json();

      return data.data.videos || [];
    } catch (error) {
      logger.error('Error listing TikTok videos', error);
      throw error;
    }
  }

  /**
   * Vérifie si une vidéo respecte les contraintes TikTok
   */
  validateVideo(videoFile: File): { isValid: boolean; error?: string } {
    // Formats acceptés
    const validFormats = ['video/mp4', 'video/quicktime', 'video/webm'];
    if (!validFormats.includes(videoFile.type)) {
      return {
        isValid: false,
        error: 'Format vidéo non supporté. Utilisez MP4, MOV ou WEBM.'
      };
    }

    // Taille max: 4 Go
    const maxSize = 4 * 1024 * 1024 * 1024; // 4 GB
    if (videoFile.size > maxSize) {
      return {
        isValid: false,
        error: 'Vidéo trop volumineuse. Maximum 4 Go.'
      };
    }

    return { isValid: true };
  }
}
```

---

## Étape 6: Upload de Vidéos depuis le Client

### 6.1 Créer un Service d'Upload

Créez `src/services/uploads/VideoUploader.ts`:

```typescript
/**
 * Service d'upload de vidéos
 * Upload vers un stockage temporaire avant publication
 */

import { supabase } from '../../api/supabaseClient';
import { logger } from '../../utils/logger';

export class VideoUploader {
  /**
   * Upload une vidéo vers Supabase Storage
   * Retourne l'URL publique accessible par TikTok
   */
  async uploadToStorage(
    videoFile: File,
    userId: string
  ): Promise<string> {
    try {
      logger.info('Uploading video to storage', {
        filename: videoFile.name,
        size: videoFile.size
      });

      const filename = `${userId}/${Date.now()}_${videoFile.name}`;

      const { data, error } = await supabase.storage
        .from('videos')
        .upload(filename, videoFile, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) {
        throw error;
      }

      // Obtenir l'URL publique
      const { data: urlData } = supabase.storage
        .from('videos')
        .getPublicUrl(filename);

      logger.info('Video uploaded successfully', { url: urlData.publicUrl });

      return urlData.publicUrl;
    } catch (error) {
      logger.error('Error uploading video', error);
      throw error;
    }
  }

  /**
   * Supprime une vidéo du storage après publication
   */
  async deleteFromStorage(videoUrl: string): Promise<void> {
    try {
      // Extraire le path du fichier depuis l'URL
      const urlParts = videoUrl.split('/videos/');
      if (urlParts.length < 2) return;

      const filePath = urlParts[1];

      await supabase.storage
        .from('videos')
        .remove([filePath]);

      logger.info('Video deleted from storage', { filePath });
    } catch (error) {
      logger.error('Error deleting video', error);
    }
  }
}
```

### 6.2 Créer le Bucket Supabase

Dans le Supabase Dashboard:

1. Allez dans **"Storage"**
2. Cliquez sur **"Create Bucket"**
3. Nom: `videos`
4. **Public bucket**: ✅ Oui (pour que TikTok puisse télécharger)
5. Cliquez sur **"Create"**

**Policies RLS** pour le bucket:

```sql
-- Autoriser les utilisateurs authentifiés à uploader
CREATE POLICY "Users can upload videos"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'videos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Autoriser les utilisateurs à supprimer leurs vidéos
CREATE POLICY "Users can delete their videos"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'videos' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Autoriser lecture publique (pour TikTok)
CREATE POLICY "Public video access"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'videos');
```

---

## Étape 7: Intégrer dans l'Application

### 7.1 Utiliser le Publisher

Dans `src/components/CreatePostPage.tsx`:

```typescript
import { TikTokPublisher } from '../services/publishers/TikTokPublisher';
import { VideoUploader } from '../services/uploads/VideoUploader';

const tiktokPublisher = new TikTokPublisher();
const videoUploader = new VideoUploader();

async function handleTikTokPublish() {
  try {
    // 1. Récupérer la connexion TikTok
    const connection = await getSocialConnection('tiktok');

    if (!connection || !connection.access_token) {
      alert('Veuillez connecter votre compte TikTok');
      return;
    }

    // 2. Valider la vidéo
    const validation = tiktokPublisher.validateVideo(selectedVideo);
    if (!validation.isValid) {
      alert(validation.error);
      return;
    }

    // 3. Uploader la vidéo vers Supabase Storage
    setStatus('Upload de la vidéo...');
    const videoUrl = await videoUploader.uploadToStorage(
      selectedVideo,
      userId
    );

    // 4. Publier sur TikTok
    setStatus('Publication sur TikTok...');
    const result = await tiktokPublisher.publishVideo(
      connection.access_token,
      {
        videoUrl: videoUrl,
        caption: postContent,
        privacyLevel: 'PUBLIC',
        disableComment: false,
        disableDuet: false,
        disableStitch: false
      }
    );

    if (result.success) {
      alert(`Vidéo publiée! URL: ${result.shareUrl}`);

      // 5. Nettoyer le storage (optionnel)
      await videoUploader.deleteFromStorage(videoUrl);
    } else {
      alert(`Erreur: ${result.error}`);
    }
  } catch (error) {
    console.error('Erreur publication TikTok:', error);
    alert('Erreur lors de la publication');
  }
}
```

---

## Étape 8: Tester l'Intégration

### 8.1 Test de Connexion OAuth

1. Lancez l'application: `npm run dev`
2. Allez sur "Comptes Connectés"
3. Cliquez sur "Connecter" pour TikTok
4. Autorisez les permissions
5. Vérifiez la connexion réussie

### 8.2 Test de Publication

1. Préparez une vidéo de test:
   - Format: MP4
   - Durée: 15-60 secondes
   - Taille: < 100 Mo (pour test rapide)

2. Allez sur "Créer une Publication"
3. Sélectionnez TikTok
4. Uploadez la vidéo
5. Ajoutez un caption: `"Test de publication depuis BasiraPublishing 🚀"`
6. Cliquez sur "Publier"

**⏱️ Temps d'attente**: 45-60 secondes (traitement vidéo par TikTok)

### 8.3 Vérifier sur TikTok

1. Ouvrez l'app TikTok sur mobile
2. Allez sur votre profil
3. La vidéo devrait apparaître dans vos posts

---

## Étape 9: Contraintes et Limites

### 9.1 Limites Techniques

| Contrainte | Limite |
|------------|--------|
| **Taille vidéo** | Max 4 Go |
| **Durée vidéo** | 3 secondes - 10 minutes |
| **Formats vidéo** | MP4, MOV, WEBM |
| **Ratio aspect** | 9:16 (vertical) recommandé |
| **Résolution** | Min 720x1280, Max 4K |
| **Caption** | Max 2200 caractères |
| **Hashtags** | Max 30 hashtags |
| **Publications/jour** | ~30-50 (limite non officielle) |

### 9.2 Formats Vidéo Recommandés

**Format Optimal**:
```
- Codec: H.264
- Résolution: 1080x1920 (9:16)
- Frame rate: 30 fps
- Bitrate: 8-12 Mbps
- Audio: AAC, 48 kHz
```

### 9.3 Temps de Traitement

- **Upload**: 10-30 secondes (selon taille)
- **Traitement TikTok**: 30-60 secondes
- **Publication**: 5-10 secondes
- **Total**: ~1-2 minutes par vidéo

---

## Étape 10: Troubleshooting

### Erreur: "Invalid video format"

**Cause**: Format vidéo non supporté

**Solution**:
```typescript
// Convertir la vidéo en MP4 H.264 avant upload
// Utilisez ffmpeg ou un service de conversion
```

### Erreur: "Video processing timeout"

**Cause**: TikTok prend trop de temps à traiter la vidéo

**Solution**:
- Réduire la taille/résolution de la vidéo
- Réessayer après 2 minutes
- Vérifier que la vidéo n'est pas corrompue

### Erreur: "Access token expired"

**Cause**: Token TikTok expiré (durée: ~24 heures)

**Solution**:
```typescript
// Implémenter le refresh token
async function refreshTikTokToken(refreshToken: string): Promise<string> {
  const response = await fetch(
    'https://open.tiktokapis.com/v2/oauth/token/',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_key: import.meta.env.VITE_TIKTOK_CLIENT_KEY,
        client_secret: import.meta.env.VITE_TIKTOK_CLIENT_SECRET,
        grant_type: 'refresh_token',
        refresh_token: refreshToken
      })
    }
  );

  const data = await response.json();
  return data.access_token;
}
```

### Erreur: "Scope not granted"

**Cause**: Permissions `video.upload` ou `video.publish` non accordées

**Solution**:
1. Vérifier dans le dashboard TikTok for Developers
2. Demander les permissions manquantes
3. Demander à l'utilisateur de réautoriser l'application

### Vidéo publiée mais non visible

**Cause**: En mode sandbox, les vidéos peuvent être privées

**Solution**:
- Vérifiez `privacyLevel: 'PUBLIC'`
- Assurez-vous que votre app est en mode "Live" (production)

---

## Résumé des Fichiers Modifiés

✅ **Configuration existante**:
- `src/config/oauth.ts` - Configuration TikTok OAuth
- `src/types/social.ts` - Type `tiktok` ajouté

✨ **Nouveaux fichiers créés**:
- `src/services/publishers/TikTokPublisher.ts` - Service de publication
- `src/services/uploads/VideoUploader.ts` - Service d'upload vidéos

📝 **Infrastructure Supabase**:
- Bucket `videos` avec policies RLS

---

## Checklist Complète

### Configuration
- [ ] Compte TikTok Business créé
- [ ] Application TikTok for Developers créée
- [ ] Application approuvée par TikTok (1-2 semaines)
- [ ] Permissions `video.upload` et `video.publish` obtenues
- [ ] Variables d'environnement configurées
- [ ] Bucket Supabase `videos` créé avec policies

### Développement
- [ ] `TikTokPublisher.ts` créé et implémenté
- [ ] `VideoUploader.ts` créé et implémenté
- [ ] Intégration dans `CreatePostPage.tsx`
- [ ] Validation de formats vidéo
- [ ] Refresh token implémenté

### Tests
- [ ] Test de connexion OAuth
- [ ] Test d'upload vidéo vers Supabase
- [ ] Test de publication vidéo courte (15 sec)
- [ ] Test de publication vidéo longue (2-3 min)
- [ ] Vérification sur l'app TikTok mobile
- [ ] Test de gestion d'erreurs

### Production
- [ ] Application TikTok en mode "Live"
- [ ] Tests avec utilisateurs réels
- [ ] Monitoring des limites de taux
- [ ] Gestion des erreurs de traitement

---

## Prochaine Étape

Une fois TikTok fonctionnel, passez à **YouTube** (Guide suivant: `docs/oauth-guides/YOUTUBE.md`)

**Temps estimé pour TikTok**: 8-12 heures
**Complexité**: ⭐⭐⭐⭐ Difficile (validation requise, processus multi-étapes)

---

**📚 Ressources Officielles**:
- [TikTok for Developers](https://developers.tiktok.com/)
- [Content Posting API](https://developers.tiktok.com/doc/content-posting-api-get-started/)
- [Login Kit](https://developers.tiktok.com/doc/login-kit-web/)
- [Video Upload Guide](https://developers.tiktok.com/doc/content-posting-api-video-upload/)

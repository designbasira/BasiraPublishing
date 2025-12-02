/**
 * CloudStorageIntegration - Intégration Google Drive et Dropbox
 *
 * INT-002: Google Drive/Dropbox pour l'import de médias
 *
 * Ce service permet:
 * - Connexion à Google Drive et Dropbox
 * - Parcours des fichiers cloud
 * - Import de médias dans la bibliothèque
 */

// Types
export type CloudProvider = 'google-drive' | 'dropbox' | 'onedrive';

export interface CloudFile {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  thumbnailUrl?: string;
  downloadUrl?: string;
  path: string;
  isFolder: boolean;
  modifiedAt: string;
  provider: CloudProvider;
}

export interface CloudAuth {
  provider: CloudProvider;
  accessToken: string;
  refreshToken?: string;
  expiresAt: number;
}

export interface CloudStorageConfig {
  googleClientId?: string;
  dropboxAppKey?: string;
  onedriveClientId?: string;
}

// Configuration OAuth
const OAUTH_CONFIG = {
  'google-drive': {
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    scopes: ['https://www.googleapis.com/auth/drive.readonly'],
  },
  dropbox: {
    authUrl: 'https://www.dropbox.com/oauth2/authorize',
    tokenUrl: 'https://api.dropboxapi.com/oauth2/token',
    scopes: [],
  },
  onedrive: {
    authUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
    tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
    scopes: ['Files.Read', 'Files.Read.All'],
  },
};

/**
 * Service d'intégration stockage cloud
 */
class CloudStorageIntegrationService {
  private config: CloudStorageConfig = {};
  private authentications: Map<CloudProvider, CloudAuth> = new Map();
  private pickerLoaded = false;

  /**
   * Initialiser l'intégration
   */
  initialize(config: CloudStorageConfig): void {
    this.config = config;

    // Charger les tokens sauvegardés
    this.loadSavedAuth();

    console.log('[CloudStorage] Integration initialized');
  }

  /**
   * Charger les authentifications sauvegardées
   */
  private loadSavedAuth(): void {
    const saved = localStorage.getItem('cloud-storage-auth');
    if (saved) {
      try {
        const auths = JSON.parse(saved);
        Object.entries(auths).forEach(([provider, auth]) => {
          const typedAuth = auth as CloudAuth;
          if (typedAuth.expiresAt > Date.now()) {
            this.authentications.set(provider as CloudProvider, typedAuth);
          }
        });
      } catch {
        // Ignorer les erreurs de parsing
      }
    }
  }

  /**
   * Sauvegarder les authentifications
   */
  private saveAuth(): void {
    const auths: Record<string, CloudAuth> = {};
    this.authentications.forEach((auth, provider) => {
      auths[provider] = auth;
    });
    localStorage.setItem('cloud-storage-auth', JSON.stringify(auths));
  }

  /**
   * Vérifier si un provider est connecté
   */
  isConnected(provider: CloudProvider): boolean {
    const auth = this.authentications.get(provider);
    return auth !== undefined && auth.expiresAt > Date.now();
  }

  /**
   * Connecter un provider
   */
  async connect(provider: CloudProvider): Promise<boolean> {
    const oauth = OAUTH_CONFIG[provider];

    // Construire l'URL d'autorisation
    let authUrl = oauth.authUrl + '?';
    const params: Record<string, string> = {
      response_type: 'token',
      redirect_uri: `${window.location.origin}/auth/callback/${provider}`,
    };

    if (provider === 'google-drive' && this.config.googleClientId) {
      params.client_id = this.config.googleClientId;
      params.scope = oauth.scopes.join(' ');
    } else if (provider === 'dropbox' && this.config.dropboxAppKey) {
      params.client_id = this.config.dropboxAppKey;
    } else if (provider === 'onedrive' && this.config.onedriveClientId) {
      params.client_id = this.config.onedriveClientId;
      params.scope = oauth.scopes.join(' ');
    }

    authUrl += new URLSearchParams(params).toString();

    // Ouvrir la fenêtre d'autorisation
    const popup = window.open(authUrl, `${provider}-auth`, 'width=600,height=700');

    return new Promise((resolve) => {
      // Écouter le message de callback
      const handleMessage = (event: MessageEvent) => {
        if (event.origin !== window.location.origin) return;

        if (event.data.type === 'oauth-callback' && event.data.provider === provider) {
          window.removeEventListener('message', handleMessage);
          popup?.close();

          if (event.data.accessToken) {
            this.authentications.set(provider, {
              provider,
              accessToken: event.data.accessToken,
              expiresAt: Date.now() + 3600 * 1000, // 1 heure
            });
            this.saveAuth();
            resolve(true);
          } else {
            resolve(false);
          }
        }
      };

      window.addEventListener('message', handleMessage);

      // Timeout après 5 minutes
      setTimeout(() => {
        window.removeEventListener('message', handleMessage);
        popup?.close();
        resolve(false);
      }, 5 * 60 * 1000);
    });
  }

  /**
   * Déconnecter un provider
   */
  disconnect(provider: CloudProvider): void {
    this.authentications.delete(provider);
    this.saveAuth();
  }

  /**
   * Ouvrir le sélecteur de fichiers Google Drive
   */
  async openGoogleDrivePicker(): Promise<CloudFile[]> {
    if (!this.isConnected('google-drive')) {
      throw new Error('Google Drive not connected');
    }

    // Charger l'API Google Picker
    await this.loadGooglePicker();

    const auth = this.authentications.get('google-drive')!;

    return new Promise((resolve) => {
      const view = new google.picker.DocsView()
        .setIncludeFolders(false)
        .setMimeTypes('image/png,image/jpeg,image/gif,video/mp4,video/quicktime')
        .setSelectFolderEnabled(false);

      const picker = new google.picker.PickerBuilder()
        .addView(view)
        .setOAuthToken(auth.accessToken)
        .setCallback((data: any) => {
          if (data.action === google.picker.Action.PICKED) {
            const files: CloudFile[] = data.docs.map((doc: any) => ({
              id: doc.id,
              name: doc.name,
              mimeType: doc.mimeType,
              size: doc.sizeBytes || 0,
              thumbnailUrl: doc.thumbnails?.[0]?.url,
              downloadUrl: `https://www.googleapis.com/drive/v3/files/${doc.id}?alt=media`,
              path: doc.name,
              isFolder: false,
              modifiedAt: doc.lastEditedUtc,
              provider: 'google-drive' as CloudProvider,
            }));
            resolve(files);
          } else if (data.action === google.picker.Action.CANCEL) {
            resolve([]);
          }
        })
        .build();

      picker.setVisible(true);
    });
  }

  /**
   * Charger l'API Google Picker
   */
  private loadGooglePicker(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.pickerLoaded) {
        resolve();
        return;
      }

      // Charger le script gapi
      const script = document.createElement('script');
      script.src = 'https://apis.google.com/js/api.js';
      script.onload = () => {
        gapi.load('picker', () => {
          this.pickerLoaded = true;
          resolve();
        });
      };
      script.onerror = () => reject(new Error('Failed to load Google Picker API'));
      document.head.appendChild(script);
    });
  }

  /**
   * Ouvrir le sélecteur de fichiers Dropbox
   */
  async openDropboxChooser(): Promise<CloudFile[]> {
    if (!this.config.dropboxAppKey) {
      throw new Error('Dropbox app key not configured');
    }

    // Charger le SDK Dropbox Chooser
    await this.loadDropboxChooser();

    return new Promise((resolve) => {
      (window as any).Dropbox.choose({
        success: (files: any[]) => {
          const cloudFiles: CloudFile[] = files.map((file) => ({
            id: file.id,
            name: file.name,
            mimeType: this.getMimeType(file.name),
            size: file.bytes,
            thumbnailUrl: file.thumbnailLink,
            downloadUrl: file.link,
            path: file.name,
            isFolder: false,
            modifiedAt: new Date().toISOString(),
            provider: 'dropbox' as CloudProvider,
          }));
          resolve(cloudFiles);
        },
        cancel: () => {
          resolve([]);
        },
        linkType: 'direct',
        multiselect: true,
        extensions: ['.png', '.jpg', '.jpeg', '.gif', '.mp4', '.mov', '.webp'],
        folderselect: false,
      });
    });
  }

  /**
   * Charger le SDK Dropbox Chooser
   */
  private loadDropboxChooser(): Promise<void> {
    return new Promise((resolve, reject) => {
      if ((window as any).Dropbox?.choose) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://www.dropbox.com/static/api/2/dropins.js';
      script.id = 'dropboxjs';
      script.dataset.appKey = this.config.dropboxAppKey;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load Dropbox SDK'));
      document.head.appendChild(script);
    });
  }

  /**
   * Lister les fichiers d'un dossier (pour navigation manuelle)
   */
  async listFiles(provider: CloudProvider, folderId?: string): Promise<CloudFile[]> {
    if (!this.isConnected(provider)) {
      throw new Error(`${provider} not connected`);
    }

    const auth = this.authentications.get(provider)!;

    switch (provider) {
      case 'google-drive':
        return this.listGoogleDriveFiles(auth.accessToken, folderId);
      case 'dropbox':
        return this.listDropboxFiles(auth.accessToken, folderId);
      default:
        return [];
    }
  }

  /**
   * Lister les fichiers Google Drive
   */
  private async listGoogleDriveFiles(accessToken: string, folderId?: string): Promise<CloudFile[]> {
    const query = folderId
      ? `'${folderId}' in parents and trashed = false`
      : "'root' in parents and trashed = false";

    const response = await fetch(
      `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name,mimeType,size,thumbnailLink,modifiedTime)`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    if (!response.ok) {
      throw new Error('Failed to list Google Drive files');
    }

    const data = await response.json();

    return data.files.map((file: any) => ({
      id: file.id,
      name: file.name,
      mimeType: file.mimeType,
      size: parseInt(file.size) || 0,
      thumbnailUrl: file.thumbnailLink,
      downloadUrl: `https://www.googleapis.com/drive/v3/files/${file.id}?alt=media`,
      path: file.name,
      isFolder: file.mimeType === 'application/vnd.google-apps.folder',
      modifiedAt: file.modifiedTime,
      provider: 'google-drive' as CloudProvider,
    }));
  }

  /**
   * Lister les fichiers Dropbox
   */
  private async listDropboxFiles(accessToken: string, folderId?: string): Promise<CloudFile[]> {
    const response = await fetch('https://api.dropboxapi.com/2/files/list_folder', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        path: folderId || '',
        limit: 100,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to list Dropbox files');
    }

    const data = await response.json();

    return data.entries.map((entry: any) => ({
      id: entry.id,
      name: entry.name,
      mimeType: this.getMimeType(entry.name),
      size: entry.size || 0,
      thumbnailUrl: undefined,
      downloadUrl: undefined,
      path: entry.path_lower,
      isFolder: entry['.tag'] === 'folder',
      modifiedAt: entry.server_modified,
      provider: 'dropbox' as CloudProvider,
    }));
  }

  /**
   * Télécharger un fichier
   */
  async downloadFile(file: CloudFile): Promise<Blob> {
    const auth = this.authentications.get(file.provider);
    if (!auth) {
      throw new Error(`${file.provider} not connected`);
    }

    const response = await fetch(file.downloadUrl!, {
      headers: { Authorization: `Bearer ${auth.accessToken}` },
    });

    if (!response.ok) {
      throw new Error('Failed to download file');
    }

    return response.blob();
  }

  /**
   * Obtenir le type MIME à partir de l'extension
   */
  private getMimeType(filename: string): string {
    const ext = filename.split('.').pop()?.toLowerCase();
    const mimeTypes: Record<string, string> = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      webp: 'image/webp',
      mp4: 'video/mp4',
      mov: 'video/quicktime',
      avi: 'video/x-msvideo',
      pdf: 'application/pdf',
    };
    return mimeTypes[ext || ''] || 'application/octet-stream';
  }

  /**
   * Obtenir les providers connectés
   */
  getConnectedProviders(): CloudProvider[] {
    return Array.from(this.authentications.keys()).filter((provider) =>
      this.isConnected(provider)
    );
  }
}

// Déclarations pour les APIs externes
declare const gapi: any;
declare const google: any;

export const cloudStorageIntegration = new CloudStorageIntegrationService();
export default cloudStorageIntegration;

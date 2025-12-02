/**
 * CanvaIntegration - Intégration avec Canva
 *
 * INT-001: Intégrer Canva pour l'édition d'images
 *
 * Ce service permet:
 * - Ouverture de l'éditeur Canva
 * - Import d'images depuis Canva
 * - Édition d'images existantes dans Canva
 */

// Types
export interface CanvaDesign {
  id: string;
  title: string;
  exportUrl: string;
  thumbnailUrl: string;
  width: number;
  height: number;
  createdAt: string;
  modifiedAt: string;
}

export interface CanvaConfig {
  apiKey: string;
  brandTemplateId?: string;
  defaultDesignType?: CanvaDesignType;
}

export type CanvaDesignType =
  | 'instagram-post'
  | 'instagram-story'
  | 'facebook-post'
  | 'twitter-post'
  | 'linkedin-post'
  | 'pinterest-pin'
  | 'youtube-thumbnail'
  | 'custom';

// Dimensions par type de design
const DESIGN_DIMENSIONS: Record<CanvaDesignType, { width: number; height: number }> = {
  'instagram-post': { width: 1080, height: 1080 },
  'instagram-story': { width: 1080, height: 1920 },
  'facebook-post': { width: 1200, height: 630 },
  'twitter-post': { width: 1200, height: 675 },
  'linkedin-post': { width: 1200, height: 627 },
  'pinterest-pin': { width: 1000, height: 1500 },
  'youtube-thumbnail': { width: 1280, height: 720 },
  custom: { width: 1080, height: 1080 },
};

/**
 * Service d'intégration Canva
 */
class CanvaIntegrationService {
  private apiKey: string | null = null;
  private isInitialized = false;

  /**
   * Initialiser l'intégration Canva
   */
  async initialize(config: CanvaConfig): Promise<void> {
    this.apiKey = config.apiKey;

    // Charger le SDK Canva
    await this.loadCanvaSDK();

    this.isInitialized = true;
    console.log('[Canva] Integration initialized');
  }

  /**
   * Charger le SDK Canva dynamiquement
   */
  private loadCanvaSDK(): Promise<void> {
    return new Promise((resolve, reject) => {
      // Vérifier si déjà chargé
      if ((window as any).Canva) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://sdk.canva.com/designbutton/v2/api.js';
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load Canva SDK'));

      document.head.appendChild(script);
    });
  }

  /**
   * Ouvrir l'éditeur Canva pour créer un nouveau design
   */
  async createDesign(
    designType: CanvaDesignType = 'instagram-post',
    onComplete?: (design: CanvaDesign) => void
  ): Promise<void> {
    if (!this.isInitialized) {
      throw new Error('Canva integration not initialized');
    }

    const dimensions = DESIGN_DIMENSIONS[designType];

    // Simulation - En production, utiliser le SDK Canva réel
    console.log('[Canva] Opening editor for new design:', designType);

    // L'API Canva Button SDK
    // window.Canva.DesignButton.initialize({
    //   apiKey: this.apiKey,
    // }).then((api) => {
    //   api.createDesign({
    //     design: {
    //       type: designType,
    //     },
    //     onDesignPublish: (opts) => {
    //       if (onComplete) {
    //         onComplete({
    //           id: opts.designId,
    //           title: opts.designTitle,
    //           exportUrl: opts.exportUrl,
    //           thumbnailUrl: opts.thumbnailUrl,
    //           width: dimensions.width,
    //           height: dimensions.height,
    //           createdAt: new Date().toISOString(),
    //           modifiedAt: new Date().toISOString(),
    //         });
    //       }
    //     },
    //   });
    // });

    // Pour démo, ouvrir la page Canva
    const canvaUrl = `https://www.canva.com/design/new?width=${dimensions.width}&height=${dimensions.height}`;
    window.open(canvaUrl, '_blank', 'width=1200,height=800');
  }

  /**
   * Ouvrir l'éditeur Canva pour modifier une image existante
   */
  async editImage(
    imageUrl: string,
    designType: CanvaDesignType = 'custom',
    onComplete?: (design: CanvaDesign) => void
  ): Promise<void> {
    if (!this.isInitialized) {
      throw new Error('Canva integration not initialized');
    }

    console.log('[Canva] Opening editor for existing image:', imageUrl);

    // En production, utiliser le SDK Canva réel avec l'image comme background
    // Pour démo, ouvrir Canva
    window.open('https://www.canva.com/photo-editor/', '_blank', 'width=1200,height=800');
  }

  /**
   * Obtenir les templates de marque disponibles
   */
  async getBrandTemplates(): Promise<CanvaDesign[]> {
    if (!this.isInitialized) {
      throw new Error('Canva integration not initialized');
    }

    // En production, appeler l'API Canva pour récupérer les templates
    // Pour démo, retourner des données mockées
    return [
      {
        id: 'template-1',
        title: 'Template Instagram Post',
        exportUrl: '',
        thumbnailUrl: '/templates/instagram-1.jpg',
        width: 1080,
        height: 1080,
        createdAt: new Date().toISOString(),
        modifiedAt: new Date().toISOString(),
      },
      {
        id: 'template-2',
        title: 'Template Story',
        exportUrl: '',
        thumbnailUrl: '/templates/story-1.jpg',
        width: 1080,
        height: 1920,
        createdAt: new Date().toISOString(),
        modifiedAt: new Date().toISOString(),
      },
    ];
  }

  /**
   * Obtenir les dimensions pour un type de design
   */
  getDimensions(designType: CanvaDesignType): { width: number; height: number } {
    return DESIGN_DIMENSIONS[designType];
  }

  /**
   * Vérifier si l'intégration est initialisée
   */
  isReady(): boolean {
    return this.isInitialized;
  }
}

export const canvaIntegration = new CanvaIntegrationService();
export default canvaIntegration;

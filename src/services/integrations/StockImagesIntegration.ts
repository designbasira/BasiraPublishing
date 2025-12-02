/**
 * StockImagesIntegration - Intégration Unsplash et Pexels
 *
 * INT-003: Unsplash/Pexels pour les images libres
 *
 * Ce service permet:
 * - Recherche d'images libres de droits
 * - Téléchargement et attribution
 * - Collections et favoris
 */

// Types
export type StockProvider = 'unsplash' | 'pexels' | 'pixabay';

export interface StockImage {
  id: string;
  provider: StockProvider;
  urls: {
    raw?: string;
    full: string;
    regular: string;
    small: string;
    thumb: string;
  };
  width: number;
  height: number;
  color?: string;
  description?: string;
  alt?: string;
  photographer: {
    name: string;
    url: string;
    username?: string;
  };
  downloadUrl: string;
  attributionHtml: string;
  license: string;
}

export interface StockSearchParams {
  query: string;
  page?: number;
  perPage?: number;
  orientation?: 'landscape' | 'portrait' | 'squarish';
  color?: string;
  orderBy?: 'relevant' | 'latest';
}

export interface StockSearchResult {
  images: StockImage[];
  total: number;
  totalPages: number;
  currentPage: number;
}

export interface StockConfig {
  unsplashAccessKey?: string;
  pexelsApiKey?: string;
  pixabayApiKey?: string;
}

/**
 * Service d'intégration images stock
 */
class StockImagesIntegrationService {
  private config: StockConfig = {};

  /**
   * Initialiser l'intégration
   */
  initialize(config: StockConfig): void {
    this.config = config;
    console.log('[StockImages] Integration initialized');
  }

  /**
   * Rechercher des images sur Unsplash
   */
  async searchUnsplash(params: StockSearchParams): Promise<StockSearchResult> {
    if (!this.config.unsplashAccessKey) {
      throw new Error('Unsplash API key not configured');
    }

    const queryParams = new URLSearchParams({
      query: params.query,
      page: (params.page || 1).toString(),
      per_page: (params.perPage || 20).toString(),
      order_by: params.orderBy || 'relevant',
    });

    if (params.orientation) {
      queryParams.set('orientation', params.orientation);
    }

    if (params.color) {
      queryParams.set('color', params.color);
    }

    const response = await fetch(
      `https://api.unsplash.com/search/photos?${queryParams}`,
      {
        headers: {
          Authorization: `Client-ID ${this.config.unsplashAccessKey}`,
          'Accept-Version': 'v1',
        },
      }
    );

    if (!response.ok) {
      throw new Error('Unsplash API error');
    }

    const data = await response.json();

    return {
      images: data.results.map((photo: any) => this.mapUnsplashPhoto(photo)),
      total: data.total,
      totalPages: data.total_pages,
      currentPage: params.page || 1,
    };
  }

  /**
   * Mapper une photo Unsplash
   */
  private mapUnsplashPhoto(photo: any): StockImage {
    return {
      id: photo.id,
      provider: 'unsplash',
      urls: {
        raw: photo.urls.raw,
        full: photo.urls.full,
        regular: photo.urls.regular,
        small: photo.urls.small,
        thumb: photo.urls.thumb,
      },
      width: photo.width,
      height: photo.height,
      color: photo.color,
      description: photo.description,
      alt: photo.alt_description,
      photographer: {
        name: photo.user.name,
        url: photo.user.links.html,
        username: photo.user.username,
      },
      downloadUrl: photo.links.download_location,
      attributionHtml: `Photo by <a href="${photo.user.links.html}?utm_source=basira&utm_medium=referral">${photo.user.name}</a> on <a href="https://unsplash.com/?utm_source=basira&utm_medium=referral">Unsplash</a>`,
      license: 'Unsplash License',
    };
  }

  /**
   * Rechercher des images sur Pexels
   */
  async searchPexels(params: StockSearchParams): Promise<StockSearchResult> {
    if (!this.config.pexelsApiKey) {
      throw new Error('Pexels API key not configured');
    }

    const queryParams = new URLSearchParams({
      query: params.query,
      page: (params.page || 1).toString(),
      per_page: (params.perPage || 20).toString(),
    });

    if (params.orientation) {
      queryParams.set('orientation', params.orientation);
    }

    if (params.color) {
      queryParams.set('color', params.color);
    }

    const response = await fetch(
      `https://api.pexels.com/v1/search?${queryParams}`,
      {
        headers: {
          Authorization: this.config.pexelsApiKey,
        },
      }
    );

    if (!response.ok) {
      throw new Error('Pexels API error');
    }

    const data = await response.json();
    const perPage = params.perPage || 20;

    return {
      images: data.photos.map((photo: any) => this.mapPexelsPhoto(photo)),
      total: data.total_results,
      totalPages: Math.ceil(data.total_results / perPage),
      currentPage: params.page || 1,
    };
  }

  /**
   * Mapper une photo Pexels
   */
  private mapPexelsPhoto(photo: any): StockImage {
    return {
      id: photo.id.toString(),
      provider: 'pexels',
      urls: {
        full: photo.src.original,
        regular: photo.src.large,
        small: photo.src.medium,
        thumb: photo.src.tiny,
      },
      width: photo.width,
      height: photo.height,
      color: photo.avg_color,
      description: photo.alt,
      alt: photo.alt,
      photographer: {
        name: photo.photographer,
        url: photo.photographer_url,
      },
      downloadUrl: photo.src.original,
      attributionHtml: `Photo by <a href="${photo.photographer_url}">${photo.photographer}</a> on <a href="https://www.pexels.com">Pexels</a>`,
      license: 'Pexels License',
    };
  }

  /**
   * Rechercher sur tous les providers configurés
   */
  async searchAll(params: StockSearchParams): Promise<Map<StockProvider, StockSearchResult>> {
    const results = new Map<StockProvider, StockSearchResult>();
    const promises: Promise<void>[] = [];

    if (this.config.unsplashAccessKey) {
      promises.push(
        this.searchUnsplash(params)
          .then((result) => results.set('unsplash', result))
          .catch((error) => console.error('[Unsplash] Search error:', error))
      );
    }

    if (this.config.pexelsApiKey) {
      promises.push(
        this.searchPexels(params)
          .then((result) => results.set('pexels', result))
          .catch((error) => console.error('[Pexels] Search error:', error))
      );
    }

    await Promise.all(promises);

    return results;
  }

  /**
   * Télécharger une image (déclenche le compteur de téléchargement)
   */
  async downloadImage(image: StockImage): Promise<Blob> {
    // Pour Unsplash, on doit d'abord notifier le téléchargement
    if (image.provider === 'unsplash' && this.config.unsplashAccessKey) {
      try {
        await fetch(image.downloadUrl, {
          headers: {
            Authorization: `Client-ID ${this.config.unsplashAccessKey}`,
          },
        });
      } catch {
        // Ignorer les erreurs de tracking
      }
    }

    // Télécharger l'image
    const response = await fetch(image.urls.full);
    if (!response.ok) {
      throw new Error('Failed to download image');
    }

    return response.blob();
  }

  /**
   * Obtenir des images populaires/curated
   */
  async getCurated(provider: StockProvider, page = 1, perPage = 20): Promise<StockSearchResult> {
    switch (provider) {
      case 'unsplash':
        return this.getUnsplashCurated(page, perPage);
      case 'pexels':
        return this.getPexelsCurated(page, perPage);
      default:
        return { images: [], total: 0, totalPages: 0, currentPage: page };
    }
  }

  /**
   * Obtenir les photos curated Unsplash
   */
  private async getUnsplashCurated(page: number, perPage: number): Promise<StockSearchResult> {
    if (!this.config.unsplashAccessKey) {
      throw new Error('Unsplash API key not configured');
    }

    const response = await fetch(
      `https://api.unsplash.com/photos?page=${page}&per_page=${perPage}&order_by=popular`,
      {
        headers: {
          Authorization: `Client-ID ${this.config.unsplashAccessKey}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error('Unsplash API error');
    }

    const photos = await response.json();
    const total = parseInt(response.headers.get('x-total') || '1000');

    return {
      images: photos.map((photo: any) => this.mapUnsplashPhoto(photo)),
      total,
      totalPages: Math.ceil(total / perPage),
      currentPage: page,
    };
  }

  /**
   * Obtenir les photos curated Pexels
   */
  private async getPexelsCurated(page: number, perPage: number): Promise<StockSearchResult> {
    if (!this.config.pexelsApiKey) {
      throw new Error('Pexels API key not configured');
    }

    const response = await fetch(
      `https://api.pexels.com/v1/curated?page=${page}&per_page=${perPage}`,
      {
        headers: {
          Authorization: this.config.pexelsApiKey,
        },
      }
    );

    if (!response.ok) {
      throw new Error('Pexels API error');
    }

    const data = await response.json();

    return {
      images: data.photos.map((photo: any) => this.mapPexelsPhoto(photo)),
      total: data.total_results || 1000,
      totalPages: Math.ceil((data.total_results || 1000) / perPage),
      currentPage: page,
    };
  }

  /**
   * Obtenir les collections Unsplash
   */
  async getUnsplashCollections(page = 1, perPage = 10): Promise<any[]> {
    if (!this.config.unsplashAccessKey) {
      throw new Error('Unsplash API key not configured');
    }

    const response = await fetch(
      `https://api.unsplash.com/collections?page=${page}&per_page=${perPage}`,
      {
        headers: {
          Authorization: `Client-ID ${this.config.unsplashAccessKey}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error('Unsplash API error');
    }

    return response.json();
  }

  /**
   * Vérifier les providers configurés
   */
  getAvailableProviders(): StockProvider[] {
    const providers: StockProvider[] = [];
    if (this.config.unsplashAccessKey) providers.push('unsplash');
    if (this.config.pexelsApiKey) providers.push('pexels');
    if (this.config.pixabayApiKey) providers.push('pixabay');
    return providers;
  }

  /**
   * Construire l'URL de téléchargement optimisé
   */
  getOptimizedUrl(image: StockImage, maxWidth = 1920): string {
    if (image.provider === 'unsplash' && image.urls.raw) {
      return `${image.urls.raw}&w=${maxWidth}&q=80&fm=jpg`;
    }
    return image.urls.regular;
  }
}

export const stockImagesIntegration = new StockImagesIntegrationService();
export default stockImagesIntegration;

/**
 * ImageResizeService - Redimensionnement automatique des images
 *
 * MEDIA-001: Service de redimensionnement d'images pour chaque plateforme
 *
 * Chaque réseau social a ses propres spécifications de dimensions.
 * Ce service redimensionne automatiquement les images pour les optimiser.
 */

import { createModuleLogger } from '../../utils/logger';

const log = createModuleLogger('ImageResizeService');

// Spécifications des dimensions par plateforme
export interface PlatformImageSpec {
  platform: string;
  formats: {
    name: string;
    width: number;
    height: number;
    aspectRatio: string;
    maxFileSize: number; // en bytes
    description: string;
  }[];
}

// Spécifications des dimensions pour chaque plateforme
export const PLATFORM_IMAGE_SPECS: Record<string, PlatformImageSpec> = {
  instagram: {
    platform: 'instagram',
    formats: [
      { name: 'feed_square', width: 1080, height: 1080, aspectRatio: '1:1', maxFileSize: 30 * 1024 * 1024, description: 'Post carré' },
      { name: 'feed_portrait', width: 1080, height: 1350, aspectRatio: '4:5', maxFileSize: 30 * 1024 * 1024, description: 'Post portrait' },
      { name: 'feed_landscape', width: 1080, height: 566, aspectRatio: '1.91:1', maxFileSize: 30 * 1024 * 1024, description: 'Post paysage' },
      { name: 'story', width: 1080, height: 1920, aspectRatio: '9:16', maxFileSize: 30 * 1024 * 1024, description: 'Story' },
      { name: 'reels', width: 1080, height: 1920, aspectRatio: '9:16', maxFileSize: 30 * 1024 * 1024, description: 'Reels' },
      { name: 'profile', width: 320, height: 320, aspectRatio: '1:1', maxFileSize: 10 * 1024 * 1024, description: 'Photo de profil' },
    ],
  },
  facebook: {
    platform: 'facebook',
    formats: [
      { name: 'feed', width: 1200, height: 630, aspectRatio: '1.91:1', maxFileSize: 30 * 1024 * 1024, description: 'Post fil d\'actualité' },
      { name: 'feed_square', width: 1200, height: 1200, aspectRatio: '1:1', maxFileSize: 30 * 1024 * 1024, description: 'Post carré' },
      { name: 'story', width: 1080, height: 1920, aspectRatio: '9:16', maxFileSize: 30 * 1024 * 1024, description: 'Story' },
      { name: 'cover', width: 820, height: 312, aspectRatio: '2.63:1', maxFileSize: 10 * 1024 * 1024, description: 'Photo de couverture' },
      { name: 'profile', width: 170, height: 170, aspectRatio: '1:1', maxFileSize: 10 * 1024 * 1024, description: 'Photo de profil' },
      { name: 'event', width: 1920, height: 1005, aspectRatio: '1.91:1', maxFileSize: 10 * 1024 * 1024, description: 'Image d\'événement' },
    ],
  },
  twitter: {
    platform: 'twitter',
    formats: [
      { name: 'tweet', width: 1200, height: 675, aspectRatio: '16:9', maxFileSize: 5 * 1024 * 1024, description: 'Image de tweet' },
      { name: 'tweet_square', width: 1200, height: 1200, aspectRatio: '1:1', maxFileSize: 5 * 1024 * 1024, description: 'Tweet carré' },
      { name: 'header', width: 1500, height: 500, aspectRatio: '3:1', maxFileSize: 5 * 1024 * 1024, description: 'Bannière' },
      { name: 'profile', width: 400, height: 400, aspectRatio: '1:1', maxFileSize: 2 * 1024 * 1024, description: 'Photo de profil' },
    ],
  },
  linkedin: {
    platform: 'linkedin',
    formats: [
      { name: 'post', width: 1200, height: 627, aspectRatio: '1.91:1', maxFileSize: 10 * 1024 * 1024, description: 'Post' },
      { name: 'post_square', width: 1200, height: 1200, aspectRatio: '1:1', maxFileSize: 10 * 1024 * 1024, description: 'Post carré' },
      { name: 'cover', width: 1584, height: 396, aspectRatio: '4:1', maxFileSize: 8 * 1024 * 1024, description: 'Bannière' },
      { name: 'profile', width: 400, height: 400, aspectRatio: '1:1', maxFileSize: 8 * 1024 * 1024, description: 'Photo de profil' },
      { name: 'company_cover', width: 1128, height: 191, aspectRatio: '5.9:1', maxFileSize: 8 * 1024 * 1024, description: 'Couverture entreprise' },
    ],
  },
  tiktok: {
    platform: 'tiktok',
    formats: [
      { name: 'video_cover', width: 1080, height: 1920, aspectRatio: '9:16', maxFileSize: 10 * 1024 * 1024, description: 'Couverture vidéo' },
      { name: 'profile', width: 200, height: 200, aspectRatio: '1:1', maxFileSize: 5 * 1024 * 1024, description: 'Photo de profil' },
    ],
  },
  youtube: {
    platform: 'youtube',
    formats: [
      { name: 'thumbnail', width: 1280, height: 720, aspectRatio: '16:9', maxFileSize: 2 * 1024 * 1024, description: 'Miniature' },
      { name: 'banner', width: 2560, height: 1440, aspectRatio: '16:9', maxFileSize: 6 * 1024 * 1024, description: 'Bannière chaîne' },
      { name: 'profile', width: 800, height: 800, aspectRatio: '1:1', maxFileSize: 2 * 1024 * 1024, description: 'Photo de profil' },
    ],
  },
  pinterest: {
    platform: 'pinterest',
    formats: [
      { name: 'pin', width: 1000, height: 1500, aspectRatio: '2:3', maxFileSize: 20 * 1024 * 1024, description: 'Pin standard' },
      { name: 'pin_square', width: 1000, height: 1000, aspectRatio: '1:1', maxFileSize: 20 * 1024 * 1024, description: 'Pin carré' },
      { name: 'pin_long', width: 1000, height: 2100, aspectRatio: '1:2.1', maxFileSize: 20 * 1024 * 1024, description: 'Pin long' },
      { name: 'profile', width: 165, height: 165, aspectRatio: '1:1', maxFileSize: 10 * 1024 * 1024, description: 'Photo de profil' },
    ],
  },
  threads: {
    platform: 'threads',
    formats: [
      { name: 'post_square', width: 1080, height: 1080, aspectRatio: '1:1', maxFileSize: 30 * 1024 * 1024, description: 'Post carré' },
      { name: 'post_portrait', width: 1080, height: 1350, aspectRatio: '4:5', maxFileSize: 30 * 1024 * 1024, description: 'Post portrait' },
      { name: 'post_landscape', width: 1080, height: 566, aspectRatio: '1.91:1', maxFileSize: 30 * 1024 * 1024, description: 'Post paysage' },
    ],
  },
  snapchat: {
    platform: 'snapchat',
    formats: [
      { name: 'snap', width: 1080, height: 1920, aspectRatio: '9:16', maxFileSize: 30 * 1024 * 1024, description: 'Snap/Story' },
      { name: 'profile', width: 320, height: 320, aspectRatio: '1:1', maxFileSize: 5 * 1024 * 1024, description: 'Photo de profil' },
    ],
  },
  reddit: {
    platform: 'reddit',
    formats: [
      { name: 'post', width: 1200, height: 628, aspectRatio: '1.91:1', maxFileSize: 20 * 1024 * 1024, description: 'Image de post' },
      { name: 'banner', width: 1920, height: 384, aspectRatio: '5:1', maxFileSize: 5 * 1024 * 1024, description: 'Bannière' },
      { name: 'profile', width: 256, height: 256, aspectRatio: '1:1', maxFileSize: 5 * 1024 * 1024, description: 'Avatar' },
    ],
  },
  telegram: {
    platform: 'telegram',
    formats: [
      { name: 'photo', width: 1280, height: 1280, aspectRatio: '1:1', maxFileSize: 10 * 1024 * 1024, description: 'Photo' },
      { name: 'photo_landscape', width: 1280, height: 720, aspectRatio: '16:9', maxFileSize: 10 * 1024 * 1024, description: 'Photo paysage' },
      { name: 'profile', width: 512, height: 512, aspectRatio: '1:1', maxFileSize: 5 * 1024 * 1024, description: 'Photo de profil' },
    ],
  },
};

export interface ResizeOptions {
  quality?: number; // 0-1, défaut 0.85
  format?: 'jpeg' | 'png' | 'webp';
  fit?: 'cover' | 'contain' | 'fill';
  background?: string; // Couleur de fond pour 'contain'
}

export interface ResizedImage {
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
  originalWidth: number;
  originalHeight: number;
  format: string;
  size: number;
}

class ImageResizeServiceClass {
  /**
   * Charge une image depuis un fichier
   */
  async loadImage(file: File | Blob): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  /**
   * Charge une image depuis une URL
   */
  async loadImageFromUrl(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });
  }

  /**
   * Redimensionne une image aux dimensions spécifiées
   */
  async resizeImage(
    source: File | Blob | HTMLImageElement | string,
    targetWidth: number,
    targetHeight: number,
    options: ResizeOptions = {}
  ): Promise<ResizedImage> {
    const { quality = 0.85, format = 'jpeg', fit = 'cover', background = '#ffffff' } = options;

    // Charger l'image si nécessaire
    let img: HTMLImageElement;
    if (source instanceof HTMLImageElement) {
      img = source;
    } else if (typeof source === 'string') {
      img = await this.loadImageFromUrl(source);
    } else {
      img = await this.loadImage(source);
    }

    const originalWidth = img.naturalWidth;
    const originalHeight = img.naturalHeight;

    // Créer le canvas
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;

    canvas.width = targetWidth;
    canvas.height = targetHeight;

    // Remplir le fond si nécessaire
    if (fit === 'contain') {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, targetWidth, targetHeight);
    }

    // Calculer les dimensions et positions selon le mode
    let sx = 0, sy = 0, sw = originalWidth, sh = originalHeight;
    let dx = 0, dy = 0, dw = targetWidth, dh = targetHeight;

    if (fit === 'cover') {
      // Couvrir tout le canvas en recadrant si nécessaire
      const scale = Math.max(targetWidth / originalWidth, targetHeight / originalHeight);
      sw = targetWidth / scale;
      sh = targetHeight / scale;
      sx = (originalWidth - sw) / 2;
      sy = (originalHeight - sh) / 2;
    } else if (fit === 'contain') {
      // S'inscrire dans le canvas sans recadrer
      const scale = Math.min(targetWidth / originalWidth, targetHeight / originalHeight);
      dw = originalWidth * scale;
      dh = originalHeight * scale;
      dx = (targetWidth - dw) / 2;
      dy = (targetHeight - dh) / 2;
    }
    // fit === 'fill' utilise les valeurs par défaut (étirement)

    // Dessiner l'image
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);

    // Convertir en blob
    const mimeType = `image/${format}`;
    const blob = await new Promise<Blob>((resolve) => {
      canvas.toBlob((b) => resolve(b!), mimeType, quality);
    });

    const dataUrl = canvas.toDataURL(mimeType, quality);

    // Nettoyer
    URL.revokeObjectURL(img.src);

    log.info('Image resized', {
      original: `${originalWidth}x${originalHeight}`,
      target: `${targetWidth}x${targetHeight}`,
      size: blob.size,
    });

    return {
      blob,
      dataUrl,
      width: targetWidth,
      height: targetHeight,
      originalWidth,
      originalHeight,
      format,
      size: blob.size,
    };
  }

  /**
   * Redimensionne une image pour une plateforme et un format spécifique
   */
  async resizeForPlatform(
    source: File | Blob | HTMLImageElement | string,
    platform: string,
    formatName: string,
    options: ResizeOptions = {}
  ): Promise<ResizedImage | null> {
    const spec = PLATFORM_IMAGE_SPECS[platform.toLowerCase()];
    if (!spec) {
      log.error(`Unknown platform: ${platform}`);
      return null;
    }

    const format = spec.formats.find((f) => f.name === formatName);
    if (!format) {
      log.error(`Unknown format ${formatName} for platform ${platform}`);
      return null;
    }

    return this.resizeImage(source, format.width, format.height, options);
  }

  /**
   * Redimensionne une image pour plusieurs plateformes à la fois
   */
  async resizeForMultiplePlatforms(
    source: File | Blob | HTMLImageElement | string,
    platforms: { platform: string; format: string }[],
    options: ResizeOptions = {}
  ): Promise<Map<string, ResizedImage>> {
    const results = new Map<string, ResizedImage>();

    // Charger l'image une seule fois
    let img: HTMLImageElement;
    if (source instanceof HTMLImageElement) {
      img = source;
    } else if (typeof source === 'string') {
      img = await this.loadImageFromUrl(source);
    } else {
      img = await this.loadImage(source);
    }

    for (const { platform, format } of platforms) {
      const key = `${platform}_${format}`;
      const result = await this.resizeForPlatform(img, platform, format, options);
      if (result) {
        results.set(key, result);
      }
    }

    return results;
  }

  /**
   * Obtient le meilleur format pour une image selon son ratio d'aspect
   */
  getBestFormatForAspectRatio(
    platform: string,
    width: number,
    height: number
  ): string | null {
    const spec = PLATFORM_IMAGE_SPECS[platform.toLowerCase()];
    if (!spec) return null;

    const aspectRatio = width / height;

    // Trouver le format le plus proche
    let bestFormat = spec.formats[0];
    let minDiff = Infinity;

    for (const format of spec.formats) {
      const [w, h] = format.aspectRatio.split(':').map(Number);
      const formatRatio = w / h;
      const diff = Math.abs(aspectRatio - formatRatio);

      if (diff < minDiff) {
        minDiff = diff;
        bestFormat = format;
      }
    }

    return bestFormat.name;
  }

  /**
   * Obtient tous les formats disponibles pour une plateforme
   */
  getFormatsForPlatform(platform: string) {
    return PLATFORM_IMAGE_SPECS[platform.toLowerCase()]?.formats || [];
  }

  /**
   * Obtient les spécifications pour toutes les plateformes
   */
  getAllPlatformSpecs() {
    return PLATFORM_IMAGE_SPECS;
  }

  /**
   * Compresse une image pour respecter une taille maximale
   */
  async compressToMaxSize(
    source: File | Blob | HTMLImageElement | string,
    maxSizeBytes: number,
    options: ResizeOptions = {}
  ): Promise<ResizedImage> {
    let quality = options.quality || 0.85;
    const format = options.format || 'jpeg';

    // Charger l'image
    let img: HTMLImageElement;
    if (source instanceof HTMLImageElement) {
      img = source;
    } else if (typeof source === 'string') {
      img = await this.loadImageFromUrl(source);
    } else {
      img = await this.loadImage(source);
    }

    let result = await this.resizeImage(
      img,
      img.naturalWidth,
      img.naturalHeight,
      { ...options, quality }
    );

    // Réduire la qualité progressivement si nécessaire
    while (result.size > maxSizeBytes && quality > 0.1) {
      quality -= 0.1;
      result = await this.resizeImage(
        img,
        img.naturalWidth,
        img.naturalHeight,
        { ...options, quality, format }
      );
    }

    // Si toujours trop gros, réduire les dimensions
    let scale = 1;
    while (result.size > maxSizeBytes && scale > 0.3) {
      scale -= 0.1;
      result = await this.resizeImage(
        img,
        Math.round(img.naturalWidth * scale),
        Math.round(img.naturalHeight * scale),
        { ...options, quality: 0.8, format }
      );
    }

    return result;
  }

  /**
   * Génère une miniature
   */
  async generateThumbnail(
    source: File | Blob | HTMLImageElement | string,
    maxSize: number = 200
  ): Promise<ResizedImage> {
    // Charger l'image
    let img: HTMLImageElement;
    if (source instanceof HTMLImageElement) {
      img = source;
    } else if (typeof source === 'string') {
      img = await this.loadImageFromUrl(source);
    } else {
      img = await this.loadImage(source);
    }

    const aspectRatio = img.naturalWidth / img.naturalHeight;
    let width: number, height: number;

    if (aspectRatio > 1) {
      width = maxSize;
      height = Math.round(maxSize / aspectRatio);
    } else {
      height = maxSize;
      width = Math.round(maxSize * aspectRatio);
    }

    return this.resizeImage(img, width, height, { quality: 0.7 });
  }

  /**
   * Recadre une image selon une zone spécifique
   */
  async cropImage(
    source: File | Blob | HTMLImageElement | string,
    cropX: number,
    cropY: number,
    cropWidth: number,
    cropHeight: number,
    options: ResizeOptions = {}
  ): Promise<ResizedImage> {
    const { quality = 0.85, format = 'jpeg' } = options;

    // Charger l'image
    let img: HTMLImageElement;
    if (source instanceof HTMLImageElement) {
      img = source;
    } else if (typeof source === 'string') {
      img = await this.loadImageFromUrl(source);
    } else {
      img = await this.loadImage(source);
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;

    canvas.width = cropWidth;
    canvas.height = cropHeight;

    ctx.drawImage(
      img,
      cropX, cropY, cropWidth, cropHeight,
      0, 0, cropWidth, cropHeight
    );

    const mimeType = `image/${format}`;
    const blob = await new Promise<Blob>((resolve) => {
      canvas.toBlob((b) => resolve(b!), mimeType, quality);
    });

    const dataUrl = canvas.toDataURL(mimeType, quality);

    URL.revokeObjectURL(img.src);

    return {
      blob,
      dataUrl,
      width: cropWidth,
      height: cropHeight,
      originalWidth: img.naturalWidth,
      originalHeight: img.naturalHeight,
      format,
      size: blob.size,
    };
  }

  /**
   * Ajoute un filigrane à une image
   */
  async addWatermark(
    source: File | Blob | HTMLImageElement | string,
    watermark: string | HTMLImageElement,
    position: 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' = 'bottom-right',
    opacity: number = 0.5,
    scale: number = 0.2
  ): Promise<ResizedImage> {
    // Charger l'image source
    let img: HTMLImageElement;
    if (source instanceof HTMLImageElement) {
      img = source;
    } else if (typeof source === 'string') {
      img = await this.loadImageFromUrl(source);
    } else {
      img = await this.loadImage(source);
    }

    // Charger le filigrane
    let watermarkImg: HTMLImageElement;
    if (watermark instanceof HTMLImageElement) {
      watermarkImg = watermark;
    } else {
      watermarkImg = await this.loadImageFromUrl(watermark);
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;

    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;

    // Dessiner l'image principale
    ctx.drawImage(img, 0, 0);

    // Calculer la taille du filigrane
    const wmWidth = img.naturalWidth * scale;
    const wmHeight = (watermarkImg.naturalHeight / watermarkImg.naturalWidth) * wmWidth;

    // Calculer la position
    let x = 0, y = 0;
    const padding = 20;

    switch (position) {
      case 'center':
        x = (img.naturalWidth - wmWidth) / 2;
        y = (img.naturalHeight - wmHeight) / 2;
        break;
      case 'top-left':
        x = padding;
        y = padding;
        break;
      case 'top-right':
        x = img.naturalWidth - wmWidth - padding;
        y = padding;
        break;
      case 'bottom-left':
        x = padding;
        y = img.naturalHeight - wmHeight - padding;
        break;
      case 'bottom-right':
        x = img.naturalWidth - wmWidth - padding;
        y = img.naturalHeight - wmHeight - padding;
        break;
    }

    // Dessiner le filigrane avec opacité
    ctx.globalAlpha = opacity;
    ctx.drawImage(watermarkImg, x, y, wmWidth, wmHeight);
    ctx.globalAlpha = 1;

    const blob = await new Promise<Blob>((resolve) => {
      canvas.toBlob((b) => resolve(b!), 'image/png', 0.9);
    });

    const dataUrl = canvas.toDataURL('image/png', 0.9);

    URL.revokeObjectURL(img.src);
    URL.revokeObjectURL(watermarkImg.src);

    return {
      blob,
      dataUrl,
      width: img.naturalWidth,
      height: img.naturalHeight,
      originalWidth: img.naturalWidth,
      originalHeight: img.naturalHeight,
      format: 'png',
      size: blob.size,
    };
  }
}

export const ImageResizeService = new ImageResizeServiceClass();
export default ImageResizeService;

/**
 * VideoConversionService - Conversion et optimisation de vidéos
 *
 * MEDIA-002: Service de conversion vidéo pour chaque plateforme
 *
 * Note: Les conversions vidéo côté client sont limitées.
 * Ce service prépare les métadonnées et utilise FFmpeg.wasm pour les opérations de base.
 * Pour des conversions plus complexes, un backend dédié est recommandé.
 */

import { createModuleLogger } from '../../utils/logger';

const log = createModuleLogger('VideoConversionService');

// Spécifications vidéo par plateforme
export interface PlatformVideoSpec {
  platform: string;
  formats: {
    name: string;
    maxWidth: number;
    maxHeight: number;
    aspectRatios: string[];
    maxDuration: number; // en secondes
    maxFileSize: number; // en bytes
    supportedFormats: string[];
    recommendedBitrate: number; // en kbps
    description: string;
  }[];
}

export const PLATFORM_VIDEO_SPECS: Record<string, PlatformVideoSpec> = {
  instagram: {
    platform: 'instagram',
    formats: [
      {
        name: 'feed',
        maxWidth: 1080,
        maxHeight: 1350,
        aspectRatios: ['1:1', '4:5', '16:9'],
        maxDuration: 60,
        maxFileSize: 250 * 1024 * 1024,
        supportedFormats: ['mp4', 'mov'],
        recommendedBitrate: 3500,
        description: 'Vidéo de fil',
      },
      {
        name: 'reels',
        maxWidth: 1080,
        maxHeight: 1920,
        aspectRatios: ['9:16'],
        maxDuration: 90,
        maxFileSize: 250 * 1024 * 1024,
        supportedFormats: ['mp4', 'mov'],
        recommendedBitrate: 5000,
        description: 'Reels',
      },
      {
        name: 'story',
        maxWidth: 1080,
        maxHeight: 1920,
        aspectRatios: ['9:16'],
        maxDuration: 15,
        maxFileSize: 250 * 1024 * 1024,
        supportedFormats: ['mp4', 'mov'],
        recommendedBitrate: 5000,
        description: 'Story',
      },
    ],
  },
  facebook: {
    platform: 'facebook',
    formats: [
      {
        name: 'feed',
        maxWidth: 1920,
        maxHeight: 1080,
        aspectRatios: ['16:9', '9:16', '1:1', '4:5'],
        maxDuration: 240 * 60, // 4 heures
        maxFileSize: 10 * 1024 * 1024 * 1024, // 10 GB
        supportedFormats: ['mp4', 'mov', 'avi', 'webm'],
        recommendedBitrate: 4000,
        description: 'Vidéo de fil',
      },
      {
        name: 'story',
        maxWidth: 1080,
        maxHeight: 1920,
        aspectRatios: ['9:16'],
        maxDuration: 120,
        maxFileSize: 4 * 1024 * 1024 * 1024,
        supportedFormats: ['mp4', 'mov'],
        recommendedBitrate: 5000,
        description: 'Story',
      },
      {
        name: 'reels',
        maxWidth: 1080,
        maxHeight: 1920,
        aspectRatios: ['9:16'],
        maxDuration: 90,
        maxFileSize: 4 * 1024 * 1024 * 1024,
        supportedFormats: ['mp4', 'mov'],
        recommendedBitrate: 5000,
        description: 'Reels',
      },
    ],
  },
  tiktok: {
    platform: 'tiktok',
    formats: [
      {
        name: 'video',
        maxWidth: 1080,
        maxHeight: 1920,
        aspectRatios: ['9:16'],
        maxDuration: 600, // 10 minutes
        maxFileSize: 287 * 1024 * 1024,
        supportedFormats: ['mp4', 'webm', 'mov'],
        recommendedBitrate: 6000,
        description: 'Vidéo TikTok',
      },
    ],
  },
  youtube: {
    platform: 'youtube',
    formats: [
      {
        name: 'standard',
        maxWidth: 3840, // 4K
        maxHeight: 2160,
        aspectRatios: ['16:9', '4:3', '1:1'],
        maxDuration: 12 * 60 * 60, // 12 heures
        maxFileSize: 256 * 1024 * 1024 * 1024, // 256 GB
        supportedFormats: ['mp4', 'mov', 'avi', 'webm', 'mkv'],
        recommendedBitrate: 8000,
        description: 'Vidéo standard',
      },
      {
        name: 'shorts',
        maxWidth: 1080,
        maxHeight: 1920,
        aspectRatios: ['9:16'],
        maxDuration: 60,
        maxFileSize: 256 * 1024 * 1024 * 1024,
        supportedFormats: ['mp4', 'mov', 'webm'],
        recommendedBitrate: 5000,
        description: 'YouTube Shorts',
      },
    ],
  },
  twitter: {
    platform: 'twitter',
    formats: [
      {
        name: 'tweet',
        maxWidth: 1920,
        maxHeight: 1200,
        aspectRatios: ['16:9', '1:1'],
        maxDuration: 140,
        maxFileSize: 512 * 1024 * 1024,
        supportedFormats: ['mp4'],
        recommendedBitrate: 5000,
        description: 'Vidéo de tweet',
      },
    ],
  },
  linkedin: {
    platform: 'linkedin',
    formats: [
      {
        name: 'post',
        maxWidth: 1920,
        maxHeight: 1080,
        aspectRatios: ['16:9', '1:1', '9:16'],
        maxDuration: 600,
        maxFileSize: 5 * 1024 * 1024 * 1024,
        supportedFormats: ['mp4', 'avi', 'asf', 'mov', 'webm'],
        recommendedBitrate: 4000,
        description: 'Vidéo de post',
      },
    ],
  },
  pinterest: {
    platform: 'pinterest',
    formats: [
      {
        name: 'pin',
        maxWidth: 1080,
        maxHeight: 1920,
        aspectRatios: ['1:1', '2:3', '9:16'],
        maxDuration: 60,
        maxFileSize: 2 * 1024 * 1024 * 1024,
        supportedFormats: ['mp4', 'mov'],
        recommendedBitrate: 4000,
        description: 'Pin vidéo',
      },
    ],
  },
  snapchat: {
    platform: 'snapchat',
    formats: [
      {
        name: 'snap',
        maxWidth: 1080,
        maxHeight: 1920,
        aspectRatios: ['9:16'],
        maxDuration: 60,
        maxFileSize: 32 * 1024 * 1024,
        supportedFormats: ['mp4', 'mov'],
        recommendedBitrate: 5000,
        description: 'Snap vidéo',
      },
    ],
  },
  telegram: {
    platform: 'telegram',
    formats: [
      {
        name: 'video',
        maxWidth: 1920,
        maxHeight: 1080,
        aspectRatios: ['16:9', '1:1', '9:16', '4:3'],
        maxDuration: 600,
        maxFileSize: 2 * 1024 * 1024 * 1024,
        supportedFormats: ['mp4', 'mov', 'avi', 'webm'],
        recommendedBitrate: 4000,
        description: 'Vidéo',
      },
    ],
  },
  reddit: {
    platform: 'reddit',
    formats: [
      {
        name: 'post',
        maxWidth: 1920,
        maxHeight: 1080,
        aspectRatios: ['16:9', '1:1', '4:3'],
        maxDuration: 900,
        maxFileSize: 1 * 1024 * 1024 * 1024,
        supportedFormats: ['mp4', 'mov'],
        recommendedBitrate: 4000,
        description: 'Vidéo de post',
      },
    ],
  },
};

export interface VideoMetadata {
  duration: number;
  width: number;
  height: number;
  aspectRatio: string;
  codec: string;
  bitrate: number;
  fileSize: number;
  format: string;
}

export interface VideoValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  metadata?: VideoMetadata;
  recommendations?: {
    resize?: { width: number; height: number };
    compress?: { targetBitrate: number };
    trim?: { maxDuration: number };
  };
}

export interface ConversionProgress {
  percent: number;
  stage: 'analyzing' | 'converting' | 'finalizing';
  message: string;
}

class VideoConversionServiceClass {
  /**
   * Extrait les métadonnées d'une vidéo
   */
  async getVideoMetadata(file: File | Blob): Promise<VideoMetadata> {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.preload = 'metadata';

      video.onloadedmetadata = () => {
        const duration = video.duration;
        const width = video.videoWidth;
        const height = video.videoHeight;

        // Calculer le ratio d'aspect
        const gcd = this.calculateGCD(width, height);
        const aspectRatio = `${width / gcd}:${height / gcd}`;

        // Estimer le bitrate
        const estimatedBitrate = Math.round((file.size * 8) / duration / 1000);

        URL.revokeObjectURL(video.src);

        resolve({
          duration,
          width,
          height,
          aspectRatio,
          codec: 'unknown', // Nécessite une analyse plus poussée
          bitrate: estimatedBitrate,
          fileSize: file.size,
          format: file.type.split('/')[1] || 'unknown',
        });
      };

      video.onerror = () => {
        URL.revokeObjectURL(video.src);
        reject(new Error('Impossible de lire la vidéo'));
      };

      video.src = URL.createObjectURL(file);
    });
  }

  /**
   * Valide une vidéo pour une plateforme spécifique
   */
  async validateForPlatform(
    file: File | Blob,
    platform: string,
    formatName?: string
  ): Promise<VideoValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    try {
      const metadata = await this.getVideoMetadata(file);
      const spec = PLATFORM_VIDEO_SPECS[platform.toLowerCase()];

      if (!spec) {
        return {
          isValid: false,
          errors: [`Plateforme inconnue: ${platform}`],
          warnings: [],
          metadata,
        };
      }

      // Trouver le format approprié
      const format = formatName
        ? spec.formats.find((f) => f.name === formatName)
        : spec.formats[0];

      if (!format) {
        return {
          isValid: false,
          errors: [`Format inconnu: ${formatName}`],
          warnings: [],
          metadata,
        };
      }

      const recommendations: VideoValidationResult['recommendations'] = {};

      // Vérifier la durée
      if (metadata.duration > format.maxDuration) {
        errors.push(
          `Durée trop longue: ${Math.round(metadata.duration)}s (max: ${format.maxDuration}s)`
        );
        recommendations.trim = { maxDuration: format.maxDuration };
      }

      // Vérifier la taille du fichier
      if (metadata.fileSize > format.maxFileSize) {
        errors.push(
          `Fichier trop volumineux: ${this.formatSize(metadata.fileSize)} (max: ${this.formatSize(format.maxFileSize)})`
        );
        recommendations.compress = { targetBitrate: format.recommendedBitrate };
      }

      // Vérifier les dimensions
      if (metadata.width > format.maxWidth || metadata.height > format.maxHeight) {
        warnings.push(
          `Résolution élevée: ${metadata.width}x${metadata.height}. Sera redimensionnée.`
        );
        recommendations.resize = {
          width: Math.min(metadata.width, format.maxWidth),
          height: Math.min(metadata.height, format.maxHeight),
        };
      }

      // Vérifier le ratio d'aspect
      const simpleRatio = this.simplifyAspectRatio(metadata.aspectRatio);
      if (!format.aspectRatios.includes(simpleRatio)) {
        warnings.push(
          `Ratio d'aspect ${simpleRatio} non optimal. Recommandé: ${format.aspectRatios.join(', ')}`
        );
      }

      // Vérifier le format de fichier
      const fileFormat = metadata.format.toLowerCase();
      if (!format.supportedFormats.includes(fileFormat)) {
        errors.push(
          `Format non supporté: ${fileFormat}. Supportés: ${format.supportedFormats.join(', ')}`
        );
      }

      // Vérifier le bitrate
      if (metadata.bitrate > format.recommendedBitrate * 2) {
        warnings.push(
          `Bitrate élevé: ${metadata.bitrate} kbps. Recommandé: ${format.recommendedBitrate} kbps`
        );
        if (!recommendations.compress) {
          recommendations.compress = { targetBitrate: format.recommendedBitrate };
        }
      }

      return {
        isValid: errors.length === 0,
        errors,
        warnings,
        metadata,
        recommendations: Object.keys(recommendations).length > 0 ? recommendations : undefined,
      };
    } catch (err) {
      log.error('Error validating video', err);
      return {
        isValid: false,
        errors: ['Erreur lors de l\'analyse de la vidéo'],
        warnings: [],
      };
    }
  }

  /**
   * Génère une miniature à partir d'une vidéo
   */
  async generateThumbnail(
    file: File | Blob,
    timestamp: number = 0,
    width: number = 320
  ): Promise<Blob> {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.preload = 'auto';
      video.muted = true;

      video.onloadeddata = () => {
        // S'assurer que le timestamp est dans les limites
        const seekTime = Math.min(timestamp, video.duration);
        video.currentTime = seekTime;
      };

      video.onseeked = () => {
        const canvas = document.createElement('canvas');
        const aspectRatio = video.videoHeight / video.videoWidth;

        canvas.width = width;
        canvas.height = Math.round(width * aspectRatio);

        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(video.src);
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Impossible de générer la miniature'));
            }
          },
          'image/jpeg',
          0.85
        );
      };

      video.onerror = () => {
        URL.revokeObjectURL(video.src);
        reject(new Error('Erreur lors du chargement de la vidéo'));
      };

      video.src = URL.createObjectURL(file);
    });
  }

  /**
   * Génère plusieurs miniatures à intervalles réguliers
   */
  async generateThumbnailGrid(
    file: File | Blob,
    count: number = 9,
    width: number = 320
  ): Promise<Blob[]> {
    const metadata = await this.getVideoMetadata(file);
    const interval = metadata.duration / (count + 1);
    const thumbnails: Blob[] = [];

    for (let i = 1; i <= count; i++) {
      try {
        const thumbnail = await this.generateThumbnail(file, interval * i, width);
        thumbnails.push(thumbnail);
      } catch (err) {
        log.warn(`Failed to generate thumbnail at ${interval * i}s`, err);
      }
    }

    return thumbnails;
  }

  /**
   * Obtient les spécifications vidéo pour une plateforme
   */
  getSpecsForPlatform(platform: string) {
    return PLATFORM_VIDEO_SPECS[platform.toLowerCase()];
  }

  /**
   * Obtient toutes les spécifications vidéo
   */
  getAllPlatformSpecs() {
    return PLATFORM_VIDEO_SPECS;
  }

  /**
   * Trouve le meilleur format pour une vidéo donnée
   */
  findBestFormat(
    platform: string,
    width: number,
    height: number,
    duration: number
  ): string | null {
    const spec = PLATFORM_VIDEO_SPECS[platform.toLowerCase()];
    if (!spec) return null;

    const aspectRatio = this.simplifyAspectRatio(`${width}:${height}`);

    // Trouver un format compatible
    for (const format of spec.formats) {
      if (
        duration <= format.maxDuration &&
        width <= format.maxWidth &&
        height <= format.maxHeight
      ) {
        // Vérifier si le ratio est compatible
        if (format.aspectRatios.includes(aspectRatio)) {
          return format.name;
        }
      }
    }

    // Retourner le premier format par défaut
    return spec.formats[0]?.name || null;
  }

  /**
   * Calcule le PGCD pour simplifier les ratios
   */
  private calculateGCD(a: number, b: number): number {
    return b === 0 ? a : this.calculateGCD(b, a % b);
  }

  /**
   * Simplifie un ratio d'aspect vers les formats standards
   */
  private simplifyAspectRatio(ratio: string): string {
    const [w, h] = ratio.split(':').map(Number);
    const decimal = w / h;

    // Mapper vers les ratios standards
    if (Math.abs(decimal - 1) < 0.1) return '1:1';
    if (Math.abs(decimal - 16 / 9) < 0.1) return '16:9';
    if (Math.abs(decimal - 9 / 16) < 0.1) return '9:16';
    if (Math.abs(decimal - 4 / 5) < 0.1) return '4:5';
    if (Math.abs(decimal - 4 / 3) < 0.1) return '4:3';
    if (Math.abs(decimal - 2 / 3) < 0.1) return '2:3';

    // Retourner le ratio original simplifié
    const gcd = this.calculateGCD(w, h);
    return `${w / gcd}:${h / gcd}`;
  }

  /**
   * Formate une taille en bytes
   */
  private formatSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  }

  /**
   * Estime le temps de conversion
   */
  estimateConversionTime(fileSize: number, targetBitrate: number): number {
    // Estimation grossière basée sur la taille et le bitrate
    const seconds = (fileSize / (targetBitrate * 125)) * 2; // *2 pour marge
    return Math.max(5, Math.round(seconds));
  }

  /**
   * Prépare les paramètres de conversion recommandés
   */
  getConversionParams(
    platform: string,
    formatName?: string,
    metadata?: VideoMetadata
  ): {
    width: number;
    height: number;
    bitrate: number;
    maxDuration: number;
    format: string;
  } | null {
    const spec = PLATFORM_VIDEO_SPECS[platform.toLowerCase()];
    if (!spec) return null;

    const format = formatName
      ? spec.formats.find((f) => f.name === formatName)
      : spec.formats[0];

    if (!format) return null;

    // Calculer les dimensions optimales
    let width = format.maxWidth;
    let height = format.maxHeight;

    if (metadata) {
      const sourceRatio = metadata.width / metadata.height;
      const targetRatio = format.maxWidth / format.maxHeight;

      if (sourceRatio > targetRatio) {
        width = Math.min(metadata.width, format.maxWidth);
        height = Math.round(width / sourceRatio);
      } else {
        height = Math.min(metadata.height, format.maxHeight);
        width = Math.round(height * sourceRatio);
      }

      // Assurer des dimensions paires (requis pour la plupart des encodeurs)
      width = Math.floor(width / 2) * 2;
      height = Math.floor(height / 2) * 2;
    }

    return {
      width,
      height,
      bitrate: format.recommendedBitrate,
      maxDuration: format.maxDuration,
      format: format.supportedFormats[0],
    };
  }
}

export const VideoConversionService = new VideoConversionServiceClass();
export default VideoConversionService;

/**
 * Constantes des plateformes sociales
 *
 * @description Définit toutes les plateformes supportées avec leurs métadonnées
 * @责任 Configuration centralisée des plateformes
 */

import {
  Instagram,
  Youtube,
  X,
  MessageCircle,
  Send,
  Facebook,
  MessageSquare,
  Pin,
  Camera,
  Phone,
  AtSign
} from "lucide-react";
import { SocialPlatform } from '../types/social';

import { createModuleLogger } from '../utils/logger';

const log = createModuleLogger('socialPlatforms');

/**
 * Métadonnées d'une plateforme sociale
 */
export interface PlatformMetadata {
  /** Identifiant unique de la plateforme */
  id: SocialPlatform;
  /** Nom affiché à l'utilisateur */
  displayName: string;
  /** Icône Lucide React */
  icon: any;
  /** Couleur de marque officielle (hex) */
  brandColor: string;
  /** Longueur maximale du texte */
  maxTextLength: number;
  /** Formats d'images supportés */
  supportedImageFormats: string[];
  /** Formats de vidéos supportés */
  supportedVideoFormats: string[];
  /** Actif dans l'application */
  isActive: boolean;
}

/**
 * Liste complète des plateformes sociales supportées
 *
 * @constant
 * @type {ReadonlyArray<PlatformMetadata>}
 */
export const SOCIAL_PLATFORMS: ReadonlyArray<PlatformMetadata> = [
  {
    id: 'instagram',
    displayName: 'Instagram',
    icon: Instagram,
    brandColor: '#E1306C',
    maxTextLength: 2200,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4', 'mov'],
    isActive: true,
  },
  {
    id: 'tiktok',
    displayName: 'TikTok',
    icon: MessageCircle,
    brandColor: '#000000',
    maxTextLength: 2200,
    supportedImageFormats: [],
    supportedVideoFormats: ['mp4', 'mov'],
    isActive: true,
  },
  {
    id: 'youtube',
    displayName: 'YouTube',
    icon: Youtube,
    brandColor: '#FF0000',
    maxTextLength: 5000,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4', 'mov', 'avi'],
    isActive: true,
  },
  {
    id: 'twitter',
    displayName: 'X (Twitter)',
    icon: X,
    brandColor: '#000000',
    maxTextLength: 280,
    supportedImageFormats: ['jpg', 'jpeg', 'png', 'gif'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'facebook',
    displayName: 'Facebook',
    icon: Facebook,
    brandColor: '#1877F2',
    maxTextLength: 63206,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4', 'mov'],
    isActive: true,
  },
  {
    id: 'linkedin',
    displayName: 'LinkedIn',
    icon: MessageSquare,
    brandColor: '#0A66C2',
    maxTextLength: 3000,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'pinterest',
    displayName: 'Pinterest',
    icon: Pin,
    brandColor: '#E60023',
    maxTextLength: 500,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: [],
    isActive: true,
  },
  {
    id: 'snapchat',
    displayName: 'Snapchat',
    icon: Camera,
    brandColor: '#FFFC00',
    maxTextLength: 250,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'whatsapp',
    displayName: 'WhatsApp',
    icon: Phone,
    brandColor: '#25D366',
    maxTextLength: 65536,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'threads',
    displayName: 'Threads',
    icon: AtSign,
    brandColor: '#000000',
    maxTextLength: 500,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'reddit',
    displayName: 'Reddit',
    icon: MessageSquare,
    brandColor: '#FF4500',
    maxTextLength: 40000,
    supportedImageFormats: ['jpg', 'jpeg', 'png', 'gif'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'telegram',
    displayName: 'Telegram',
    icon: Send,
    brandColor: '#0088cc',
    maxTextLength: 4096,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
] as const;

/**
 * Récupère les métadonnées d'une plateforme par son ID
 *
 * @param {SocialPlatform} platformId - Identifiant de la plateforme
 * @returns {PlatformMetadata | undefined} Métadonnées ou undefined si non trouvé
 *
 * @example
 * const meta = getPlatformMetadata('instagram');
 * console.log(meta?.maxTextLength); // 2200
 */
export function getPlatformMetadata(platformId: SocialPlatform): PlatformMetadata | undefined {
  return SOCIAL_PLATFORMS.find(p => p.id === platformId);
}

/**
 * Récupère toutes les plateformes actives
 *
 * @returns {ReadonlyArray<PlatformMetadata>} Liste des plateformes actives
 */
export function getActivePlatforms(): ReadonlyArray<PlatformMetadata> {
  return SOCIAL_PLATFORMS.filter(p => p.isActive);
}

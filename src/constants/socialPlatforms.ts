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
  AtSign,
  Globe,
  Video,
  Music,
  FileText,
  Gamepad2,
  Radio,
  Mic,
  Users,
  MapPin,
  Rss,
  Tv,
  Hash,
  Star,
  Zap,
  Headphones,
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
  // --- Afrique ---
  {
    id: 'facebook-messenger',
    displayName: 'Messenger',
    icon: MessageCircle,
    brandColor: '#0084FF',
    maxTextLength: 20000,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'viber',
    displayName: 'Viber',
    icon: Phone,
    brandColor: '#7360F2',
    maxTextLength: 7000,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'imo',
    displayName: 'IMO',
    icon: MessageCircle,
    brandColor: '#00BCD4',
    maxTextLength: 5000,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'ayoba',
    displayName: 'Ayoba',
    icon: MessageCircle,
    brandColor: '#00A651',
    maxTextLength: 5000,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'eskimi',
    displayName: 'Eskimi',
    icon: Globe,
    brandColor: '#FF6600',
    maxTextLength: 5000,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: [],
    isActive: true,
  },
  {
    id: 'nairaland',
    displayName: 'Nairaland',
    icon: Globe,
    brandColor: '#006633',
    maxTextLength: 10000,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: [],
    isActive: true,
  },
  {
    id: 'tiktok-lite',
    displayName: 'TikTok Lite',
    icon: Music,
    brandColor: '#000000',
    maxTextLength: 2200,
    supportedImageFormats: [],
    supportedVideoFormats: ['mp4', 'mov'],
    isActive: true,
  },
  // --- Amérique du Nord ---
  {
    id: 'discord',
    displayName: 'Discord',
    icon: Gamepad2,
    brandColor: '#5865F2',
    maxTextLength: 2000,
    supportedImageFormats: ['jpg', 'jpeg', 'png', 'gif'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'twitch',
    displayName: 'Twitch',
    icon: Tv,
    brandColor: '#9146FF',
    maxTextLength: 500,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'tumblr',
    displayName: 'Tumblr',
    icon: FileText,
    brandColor: '#36465D',
    maxTextLength: 50000,
    supportedImageFormats: ['jpg', 'jpeg', 'png', 'gif'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'bereal',
    displayName: 'BeReal',
    icon: Camera,
    brandColor: '#000000',
    maxTextLength: 500,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: [],
    isActive: true,
  },
  {
    id: 'nextdoor',
    displayName: 'Nextdoor',
    icon: MapPin,
    brandColor: '#00B246',
    maxTextLength: 10000,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'quora',
    displayName: 'Quora',
    icon: FileText,
    brandColor: '#B92B27',
    maxTextLength: 100000,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: [],
    isActive: true,
  },
  {
    id: 'patreon',
    displayName: 'Patreon',
    icon: Star,
    brandColor: '#FF424D',
    maxTextLength: 50000,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'substack',
    displayName: 'Substack',
    icon: FileText,
    brandColor: '#FF6719',
    maxTextLength: 100000,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: [],
    isActive: true,
  },
  {
    id: 'bluesky',
    displayName: 'Bluesky',
    icon: Globe,
    brandColor: '#0085FF',
    maxTextLength: 300,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: [],
    isActive: true,
  },
  {
    id: 'mastodon',
    displayName: 'Mastodon',
    icon: Globe,
    brandColor: '#6364FF',
    maxTextLength: 500,
    supportedImageFormats: ['jpg', 'jpeg', 'png', 'gif'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'truth-social',
    displayName: 'Truth Social',
    icon: Globe,
    brandColor: '#5448EE',
    maxTextLength: 500,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'clubhouse',
    displayName: 'Clubhouse',
    icon: Mic,
    brandColor: '#F2E6CE',
    maxTextLength: 1000,
    supportedImageFormats: [],
    supportedVideoFormats: [],
    isActive: true,
  },
  // --- Amérique du Sud ---
  {
    id: 'kwai',
    displayName: 'Kwai',
    icon: Video,
    brandColor: '#FF6100',
    maxTextLength: 2200,
    supportedImageFormats: [],
    supportedVideoFormats: ['mp4', 'mov'],
    isActive: true,
  },
  {
    id: 'likee',
    displayName: 'Likee',
    icon: Video,
    brandColor: '#E8275F',
    maxTextLength: 2200,
    supportedImageFormats: [],
    supportedVideoFormats: ['mp4', 'mov'],
    isActive: true,
  },
  // --- Europe ---
  {
    id: 'vkontakte',
    displayName: 'VKontakte',
    icon: Globe,
    brandColor: '#0077FF',
    maxTextLength: 15895,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'odnoklassniki',
    displayName: 'Odnoklassniki',
    icon: Globe,
    brandColor: '#EE8208',
    maxTextLength: 15000,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'tenten',
    displayName: 'Ten Ten',
    icon: Radio,
    brandColor: '#FF3B5C',
    maxTextLength: 500,
    supportedImageFormats: [],
    supportedVideoFormats: [],
    isActive: true,
  },
  {
    id: 'jodel',
    displayName: 'Jodel',
    icon: MapPin,
    brandColor: '#FF9908',
    maxTextLength: 234,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: [],
    isActive: true,
  },
  // --- Asie ---
  {
    id: 'wechat',
    displayName: 'WeChat',
    icon: MessageCircle,
    brandColor: '#07C160',
    maxTextLength: 10000,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'qq',
    displayName: 'QQ',
    icon: MessageCircle,
    brandColor: '#12B7F5',
    maxTextLength: 10000,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'qzone',
    displayName: 'Qzone',
    icon: Globe,
    brandColor: '#FECE00',
    maxTextLength: 10000,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'sina-weibo',
    displayName: 'Sina Weibo',
    icon: Globe,
    brandColor: '#E6162D',
    maxTextLength: 2000,
    supportedImageFormats: ['jpg', 'jpeg', 'png', 'gif'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'douyin',
    displayName: 'Douyin',
    icon: Music,
    brandColor: '#000000',
    maxTextLength: 2200,
    supportedImageFormats: [],
    supportedVideoFormats: ['mp4', 'mov'],
    isActive: true,
  },
  {
    id: 'xiaohongshu',
    displayName: 'Xiaohongshu',
    icon: Camera,
    brandColor: '#FF2442',
    maxTextLength: 1000,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'bilibili',
    displayName: 'Bilibili',
    icon: Tv,
    brandColor: '#00A1D6',
    maxTextLength: 2000,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'line',
    displayName: 'LINE',
    icon: MessageCircle,
    brandColor: '#06C755',
    maxTextLength: 10000,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'kakaotalk',
    displayName: 'KakaoTalk',
    icon: MessageCircle,
    brandColor: '#FEE500',
    maxTextLength: 5000,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'kakaostory',
    displayName: 'KakaoStory',
    icon: Globe,
    brandColor: '#FEE500',
    maxTextLength: 5000,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'zalo',
    displayName: 'Zalo',
    icon: MessageCircle,
    brandColor: '#0068FF',
    maxTextLength: 5000,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'naver-band',
    displayName: 'Naver Band',
    icon: Users,
    brandColor: '#1EC800',
    maxTextLength: 10000,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'sharechat',
    displayName: 'ShareChat',
    icon: Globe,
    brandColor: '#FF1D53',
    maxTextLength: 2200,
    supportedImageFormats: ['jpg', 'jpeg', 'png'],
    supportedVideoFormats: ['mp4'],
    isActive: true,
  },
  {
    id: 'moj',
    displayName: 'Moj',
    icon: Video,
    brandColor: '#E91E63',
    maxTextLength: 2200,
    supportedImageFormats: [],
    supportedVideoFormats: ['mp4', 'mov'],
    isActive: true,
  },
  {
    id: 'chingari',
    displayName: 'Chingari',
    icon: Video,
    brandColor: '#FF6347',
    maxTextLength: 2200,
    supportedImageFormats: [],
    supportedVideoFormats: ['mp4', 'mov'],
    isActive: true,
  },
];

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

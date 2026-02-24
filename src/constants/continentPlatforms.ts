/**
 * Mapping des plateformes sociales par continent
 * avec coordonnées pour le globe 3D (cobe)
 */

import { SocialPlatform } from '../types/social';

export type ContinentId = 'africa' | 'north-america' | 'south-america' | 'europe' | 'asia' | 'oceania';

export interface ContinentInfo {
  id: ContinentId;
  name: string;
  emoji: string;
  /** Latitude en radians pour la rotation du globe */
  phi: number;
  /** Longitude en radians pour la rotation du globe */
  theta: number;
  platforms: SocialPlatform[];
}

export const CONTINENTS: ContinentInfo[] = [
  {
    id: 'africa',
    name: 'Afrique',
    emoji: '🌍',
    phi: 0.3,
    theta: 0.2,
    platforms: [
      'facebook', 'instagram', 'whatsapp', 'facebook-messenger',
      'youtube', 'tiktok', 'twitter', 'linkedin', 'snapchat',
      'telegram', 'viber', 'imo', 'ayoba', 'eskimi', 'nairaland',
      'pinterest', 'threads', 'tiktok-lite',
    ],
  },
  {
    id: 'north-america',
    name: 'Amerique du Nord',
    emoji: '🌎',
    phi: 0.8,
    theta: -1.8,
    platforms: [
      'facebook', 'instagram', 'youtube', 'twitter', 'tiktok',
      'snapchat', 'linkedin', 'pinterest', 'reddit', 'threads',
      'whatsapp', 'facebook-messenger', 'telegram',
      'discord', 'twitch', 'tumblr', 'bereal', 'nextdoor',
      'quora', 'patreon', 'substack', 'bluesky', 'mastodon',
      'truth-social', 'clubhouse',
    ],
  },
  {
    id: 'south-america',
    name: 'Amerique du Sud',
    emoji: '🌎',
    phi: -0.3,
    theta: -1.0,
    platforms: [
      'facebook', 'instagram', 'whatsapp', 'youtube', 'tiktok',
      'twitter', 'linkedin', 'snapchat', 'pinterest', 'telegram',
      'facebook-messenger', 'threads',
      'kwai', 'likee',
    ],
  },
  {
    id: 'europe',
    name: 'Europe',
    emoji: '🌍',
    phi: 0.8,
    theta: 0.3,
    platforms: [
      'facebook', 'instagram', 'youtube', 'twitter', 'tiktok',
      'snapchat', 'linkedin', 'pinterest', 'reddit', 'threads',
      'whatsapp', 'facebook-messenger', 'telegram',
      'discord', 'twitch', 'tumblr', 'bereal', 'bluesky', 'mastodon',
      'vkontakte', 'odnoklassniki', 'tenten', 'jodel',
    ],
  },
  {
    id: 'asia',
    name: 'Asie',
    emoji: '🌏',
    phi: 0.5,
    theta: 1.5,
    platforms: [
      'facebook', 'instagram', 'youtube', 'twitter', 'tiktok',
      'snapchat', 'linkedin', 'pinterest', 'whatsapp', 'telegram',
      'facebook-messenger', 'threads', 'line',
      'wechat', 'qq', 'qzone', 'sina-weibo', 'douyin',
      'xiaohongshu', 'bilibili', 'kakaotalk', 'kakaostory',
      'zalo', 'naver-band', 'sharechat', 'moj', 'chingari', 'viber',
    ],
  },
  {
    id: 'oceania',
    name: 'Oceanie',
    emoji: '🌏',
    phi: -0.5,
    theta: 2.5,
    platforms: [
      'facebook', 'instagram', 'youtube', 'twitter', 'tiktok',
      'snapchat', 'linkedin', 'pinterest', 'reddit', 'threads',
      'whatsapp', 'facebook-messenger', 'telegram',
      'discord', 'twitch', 'bereal', 'bluesky', 'mastodon',
    ],
  },
];

/**
 * Retourne les plateformes pour un continent donné
 */
export function getPlatformsForContinent(continentId: ContinentId): SocialPlatform[] {
  const continent = CONTINENTS.find(c => c.id === continentId);
  return continent?.platforms || [];
}

/**
 * Retourne les continents pour une plateforme donnée
 */
export function getContinentsForPlatform(platformId: SocialPlatform): ContinentId[] {
  return CONTINENTS
    .filter(c => c.platforms.includes(platformId))
    .map(c => c.id);
}

/**
 * Retourne les infos d'un continent
 */
export function getContinentInfo(continentId: ContinentId): ContinentInfo | undefined {
  return CONTINENTS.find(c => c.id === continentId);
}

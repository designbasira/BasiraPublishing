/**
 * Validateurs d'entrées utilisateur
 *
 * @description Valide et nettoie toutes les données provenant de l'utilisateur
 * @responsibility Protection contre XSS, injections, données malveillantes
 * @security CRITIQUE - Ne jamais faire confiance aux inputs utilisateur
 */

import { SocialPlatform } from '../types/social';
import { getPlatformMetadata } from '../constants/socialPlatforms';

/**
 * Résultat d'une validation
 */
export interface ValidationResult {
  /** Validation réussie ou non */
  isValid: boolean;
  /** Message d'erreur si validation échouée */
  error?: string;
  /** Valeur nettoyée et sécurisée */
  sanitizedValue?: any;
}

/**
 * Nettoie une chaîne de caractères pour éviter les injections XSS
 *
 * @param {string} input - Texte à nettoyer
 * @returns {string} Texte nettoyé
 *
 * @security Supprime les balises HTML et caractères dangereux
 *
 * @example
 * sanitizeString('<script>alert("xss")</script>Hello') // 'Hello'
 */
export function sanitizeString(input: string): string {
  if (typeof input !== 'string') {
    return '';
  }

  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Supprime <script>
    .replace(/<[^>]*>/g, '') // Supprime toutes les balises HTML
    .replace(/javascript:/gi, '') // Supprime javascript:
    .replace(/on\w+\s*=/gi, '') // Supprime onclick=, onload=, etc.
    .trim();
}

/**
 * Valide un nom d'utilisateur
 *
 * @param {string} username - Nom d'utilisateur à valider
 * @returns {ValidationResult} Résultat de la validation
 *
 * @rules
 * - Entre 3 et 30 caractères
 * - Lettres, chiffres, underscore et tiret uniquement
 * - Pas d'espaces
 *
 * @example
 * validateUsername('john_doe123') // { isValid: true, sanitizedValue: 'john_doe123' }
 * validateUsername('a') // { isValid: false, error: '...' }
 */
export function validateUsername(username: string): ValidationResult {
  const sanitized = sanitizeString(username);

  if (!sanitized || sanitized.length < 3) {
    return {
      isValid: false,
      error: 'Le nom d\'utilisateur doit contenir au moins 3 caractères',
    };
  }

  if (sanitized.length > 30) {
    return {
      isValid: false,
      error: 'Le nom d\'utilisateur ne peut pas dépasser 30 caractères',
    };
  }

  const usernameRegex = /^[a-zA-Z0-9_-]+$/;
  if (!usernameRegex.test(sanitized)) {
    return {
      isValid: false,
      error: 'Le nom d\'utilisateur ne peut contenir que des lettres, chiffres, tirets et underscores',
    };
  }

  return {
    isValid: true,
    sanitizedValue: sanitized,
  };
}

/**
 * Valide le contenu d'un post pour une plateforme donnée
 *
 * @param {string} content - Contenu du post
 * @param {SocialPlatform} platform - Plateforme cible
 * @returns {ValidationResult} Résultat de la validation
 *
 * @rules
 * - Respecte la longueur maximale de la plateforme
 * - Nettoie les caractères dangereux
 * - Vérifie que le contenu n'est pas vide
 *
 * @example
 * validatePostContent('Hello world', 'twitter') // { isValid: true, ... }
 * validatePostContent('x'.repeat(1000), 'twitter') // { isValid: false, error: '...' }
 */
export function validatePostContent(content: string, platform: SocialPlatform): ValidationResult {
  const sanitized = sanitizeString(content);

  if (!sanitized || sanitized.length === 0) {
    return {
      isValid: false,
      error: 'Le contenu ne peut pas être vide',
    };
  }

  const platformMeta = getPlatformMetadata(platform);
  if (!platformMeta) {
    return {
      isValid: false,
      error: 'Plateforme non supportée',
    };
  }

  if (sanitized.length > platformMeta.maxTextLength) {
    return {
      isValid: false,
      error: `Le contenu dépasse la limite de ${platformMeta.maxTextLength} caractères pour ${platformMeta.displayName}`,
    };
  }

  return {
    isValid: true,
    sanitizedValue: sanitized,
  };
}

/**
 * Valide une URL
 *
 * @param {string} url - URL à valider
 * @returns {ValidationResult} Résultat de la validation
 *
 * @security Vérifie que l'URL est bien formée et sûre
 *
 * @example
 * validateUrl('https://example.com') // { isValid: true, ... }
 * validateUrl('javascript:alert(1)') // { isValid: false, ... }
 */
export function validateUrl(url: string): ValidationResult {
  const sanitized = sanitizeString(url);

  if (!sanitized) {
    return {
      isValid: false,
      error: 'L\'URL ne peut pas être vide',
    };
  }

  // Vérifie que l'URL commence par http:// ou https://
  if (!sanitized.startsWith('http://') && !sanitized.startsWith('https://')) {
    return {
      isValid: false,
      error: 'L\'URL doit commencer par http:// ou https://',
    };
  }

  try {
    new URL(sanitized);
    return {
      isValid: true,
      sanitizedValue: sanitized,
    };
  } catch {
    return {
      isValid: false,
      error: 'URL invalide',
    };
  }
}

/**
 * Valide un email
 *
 * @param {string} email - Email à valider
 * @returns {ValidationResult} Résultat de la validation
 *
 * @example
 * validateEmail('user@example.com') // { isValid: true, ... }
 * validateEmail('invalid-email') // { isValid: false, ... }
 */
export function validateEmail(email: string): ValidationResult {
  const sanitized = sanitizeString(email).toLowerCase();

  const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
  if (!emailRegex.test(sanitized)) {
    return {
      isValid: false,
      error: 'Format d\'email invalide',
    };
  }

  return {
    isValid: true,
    sanitizedValue: sanitized,
  };
}

/**
 * Valide que la plateforme existe et est supportée
 *
 * @param {string} platform - Nom de la plateforme
 * @returns {ValidationResult} Résultat de la validation
 */
export function validatePlatform(platform: string): ValidationResult {
  const sanitized = sanitizeString(platform).toLowerCase();

  const validPlatforms: SocialPlatform[] = [
    'instagram', 'tiktok', 'youtube', 'twitter', 'facebook',
    'linkedin', 'pinterest', 'snapchat', 'whatsapp', 'threads',
    'reddit', 'telegram',
    'facebook-messenger', 'viber', 'imo', 'ayoba', 'eskimi', 'nairaland', 'tiktok-lite',
    'discord', 'twitch', 'tumblr', 'bereal', 'nextdoor', 'quora', 'patreon', 'substack',
    'bluesky', 'mastodon', 'truth-social', 'clubhouse',
    'kwai', 'likee',
    'vkontakte', 'odnoklassniki', 'tenten', 'jodel',
    'wechat', 'qq', 'qzone', 'sina-weibo', 'douyin', 'xiaohongshu', 'bilibili',
    'line', 'kakaotalk', 'kakaostory', 'zalo', 'naver-band', 'sharechat', 'moj', 'chingari',
  ];

  if (!validPlatforms.includes(sanitized as SocialPlatform)) {
    return {
      isValid: false,
      error: 'Plateforme non supportée',
    };
  }

  return {
    isValid: true,
    sanitizedValue: sanitized as SocialPlatform,
  };
}

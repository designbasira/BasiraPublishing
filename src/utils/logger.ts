/**
 * Système de logging sécurisé
 *
 * @description Logger qui masque automatiquement les données sensibles
 * @responsibility Logs clairs sans exposer de secrets
 * @security CRITIQUE - Ne jamais logger de tokens, mots de passe, clés API
 */

/**
 * Mots-clés sensibles à masquer dans les logs
 * @constant
 */
const SENSITIVE_KEYWORDS = [
  'password',
  'token',
  'secret',
  'key',
  'api_key',
  'apikey',
  'access_token',
  'refresh_token',
  'client_secret',
  'authorization',
  'auth',
  'bearer',
  'credential',
  'private',
] as const;

/**
 * Niveaux de log
 */
export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
}

/**
 * Masque les données sensibles dans un objet
 *
 * @param {any} data - Données à masquer
 * @returns {any} Données masquées
 *
 * @security Remplace les valeurs sensibles par '***MASKED***'
 *
 * @example
 * maskSensitiveData({ password: '123', name: 'John' })
 * // { password: '***MASKED***', name: 'John' }
 */
function maskSensitiveData(data: any): any {
  if (typeof data !== 'object' || data === null) {
    return data;
  }

  if (Array.isArray(data)) {
    return data.map(item => maskSensitiveData(item));
  }

  const masked: any = {};
  for (const [key, value] of Object.entries(data)) {
    const lowerKey = key.toLowerCase();
    const isSensitive = SENSITIVE_KEYWORDS.some(keyword => lowerKey.includes(keyword));

    if (isSensitive) {
      masked[key] = '***MASKED***';
    } else if (typeof value === 'object') {
      masked[key] = maskSensitiveData(value);
    } else {
      masked[key] = value;
    }
  }

  return masked;
}

/**
 * Formate un message de log avec horodatage
 *
 * @param {LogLevel} level - Niveau de log
 * @param {string} message - Message
 * @param {any} data - Données additionnelles
 * @returns {string} Message formaté
 */
function formatLogMessage(level: LogLevel, message: string, data?: any): string {
  const timestamp = new Date().toISOString();
  const maskedData = data ? maskSensitiveData(data) : undefined;

  return maskedData
    ? `[${timestamp}] [${level}] ${message} | Data: ${JSON.stringify(maskedData)}`
    : `[${timestamp}] [${level}] ${message}`;
}

/**
 * Logger principal
 */
export const logger = {
  /**
   * Log de debug (développement uniquement)
   *
   * @param {string} message - Message de debug
   * @param {any} data - Données additionnelles
   *
   * @example
   * logger.debug('User loaded', { userId: 123 });
   */
  debug(message: string, data?: any): void {
    if (import.meta.env.DEV) {
      const formatted = formatLogMessage(LogLevel.DEBUG, message, data);
      console.log(formatted);
    }
  },

  /**
   * Log d'information
   *
   * @param {string} message - Message d'information
   * @param {any} data - Données additionnelles
   *
   * @example
   * logger.info('OAuth initiated', { platform: 'instagram' });
   */
  info(message: string, data?: any): void {
    const formatted = formatLogMessage(LogLevel.INFO, message, data);
    console.log(formatted);
  },

  /**
   * Log d'avertissement
   *
   * @param {string} message - Message d'avertissement
   * @param {any} data - Données additionnelles
   *
   * @example
   * logger.warn('Token expiring soon', { expiresIn: 300 });
   */
  warn(message: string, data?: any): void {
    const formatted = formatLogMessage(LogLevel.WARN, message, data);
    console.warn(formatted);
  },

  /**
   * Log d'erreur
   *
   * @param {string} message - Message d'erreur
   * @param {Error | any} error - Erreur capturée
   * @param {any} context - Contexte additionnel
   *
   * @security Les erreurs sont masquées automatiquement
   *
   * @example
   * logger.error('Failed to connect account', error, { platform: 'instagram' });
   */
  error(message: string, error?: Error | any, context?: any): void {
    const errorData = {
      message: error?.message || String(error),
      stack: import.meta.env.DEV ? error?.stack : undefined,
      context: context,
    };

    const formatted = formatLogMessage(LogLevel.ERROR, message, errorData);
    console.error(formatted);
  },
};

/**
 * Crée un logger avec préfixe pour un module spécifique
 *
 * @param {string} module - Nom du module
 * @returns {typeof logger} Logger avec préfixe
 *
 * @example
 * const log = createModuleLogger('OAuthManager');
 * log.info('Connection started'); // [INFO] [OAuthManager] Connection started
 */
export function createModuleLogger(module: string) {
  return {
    debug: (message: string, data?: any) => logger.debug(`[${module}] ${message}`, data),
    info: (message: string, data?: any) => logger.info(`[${module}] ${message}`, data),
    warn: (message: string, data?: any) => logger.warn(`[${module}] ${message}`, data),
    error: (message: string, error?: Error | any, context?: any) =>
      logger.error(`[${module}] ${message}`, error, context),
  };
}

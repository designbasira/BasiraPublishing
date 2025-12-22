import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Import all locales statically for reliability
import fr from '../locales/fr.json';
import en from '../locales/en.json';
import es from '../locales/es.json';
import it from '../locales/it.json';
import ptBR from '../locales/pt-BR.json';
import zh from '../locales/zh.json';
import ja from '../locales/ja.json';
import ko from '../locales/ko.json';
import id from '../locales/id.json';

import { createModuleLogger } from '../utils/logger';

const log = createModuleLogger('i18n');

/**
 * Clé localStorage pour la langue
 * IMPORTANT: Utilisée par toute l'application (landing page + dashboard)
 */
export const LANGUAGE_STORAGE_KEY = 'basirapublishing_language';

// Supported languages
export const SUPPORTED_LANGUAGES = ['fr', 'en', 'es', 'it', 'pt-BR', 'zh', 'ja', 'ko', 'id'] as const;
export type SupportedLanguage = typeof SUPPORTED_LANGUAGES[number];

/**
 * Récupère la langue sauvegardée ou détecte la langue du navigateur
 */
function getInitialLanguage(): SupportedLanguage {
  // 1. Priorité: langue sauvegardée dans localStorage
  const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
  if (savedLanguage && SUPPORTED_LANGUAGES.includes(savedLanguage as SupportedLanguage)) {
    return savedLanguage as SupportedLanguage;
  }

  // 2. Détecter la langue du navigateur
  const browserLang = navigator.language.toLowerCase();

  // Mapper les codes langue du navigateur vers nos codes
  const languageMap: Record<string, SupportedLanguage> = {
    'fr': 'fr',
    'fr-fr': 'fr',
    'en': 'en',
    'en-us': 'en',
    'en-gb': 'en',
    'es': 'es',
    'es-es': 'es',
    'it': 'it',
    'it-it': 'it',
    'pt': 'pt-BR',
    'pt-br': 'pt-BR',
    'zh': 'zh',
    'zh-cn': 'zh',
    'ja': 'ja',
    'ja-jp': 'ja',
    'ko': 'ko',
    'ko-kr': 'ko',
    'id': 'id',
    'id-id': 'id',
  };

  const detectedLang = languageMap[browserLang] || languageMap[browserLang.split('-')[0]] || 'fr';

  // Sauvegarder la langue détectée
  localStorage.setItem(LANGUAGE_STORAGE_KEY, detectedLang);

  return detectedLang;
}

/**
 * Change la langue et la sauvegarde
 */
export async function changeLanguage(languageCode: string): Promise<void> {
  log.debug('Changement de langue vers:', languageCode);
  localStorage.setItem(LANGUAGE_STORAGE_KEY, languageCode);

  try {
    await i18n.changeLanguage(languageCode);
    log.debug('Langue changée avec succès:', languageCode);
  } catch (error) {
    log.error('Erreur lors du changement de langue:', error);
    throw error;
  }
}

// Initialiser i18n avec la langue sauvegardée ou détectée
const initialLanguage = getInitialLanguage();

i18n
  .use(initReactI18next)
  .init({
    // All languages loaded statically for instant switching
    resources: {
      fr: { translation: fr },
      en: { translation: en },
      es: { translation: es },
      it: { translation: it },
      'pt-BR': { translation: ptBR },
      zh: { translation: zh },
      ja: { translation: ja },
      ko: { translation: ko },
      id: { translation: id },
    },
    lng: initialLanguage,
    fallbackLng: 'fr',
    supportedLngs: SUPPORTED_LANGUAGES as unknown as string[],
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  });

export default i18n;

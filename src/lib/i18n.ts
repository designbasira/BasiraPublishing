import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import HttpBackend from 'i18next-http-backend';

// Only import French as default/fallback - others loaded dynamically
import fr from '../locales/fr.json';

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
export function changeLanguage(languageCode: string): Promise<void> {
  console.log('[i18n] Changement de langue vers:', languageCode);
  localStorage.setItem(LANGUAGE_STORAGE_KEY, languageCode);
  return i18n.changeLanguage(languageCode);
}

// Initialiser i18n avec la langue sauvegardée ou détectée
const initialLanguage = getInitialLanguage();

i18n
  .use(HttpBackend) // Load translations from /locales/*.json dynamically
  .use(initReactI18next)
  .init({
    // Preload French as it's the default - others loaded on demand
    resources: {
      fr: { translation: fr },
    },
    // Backend configuration for dynamic loading
    backend: {
      loadPath: '/locales/{{lng}}.json',
    },
    lng: initialLanguage,
    fallbackLng: 'fr',
    supportedLngs: SUPPORTED_LANGUAGES as unknown as string[],
    // Only load current language, not all
    load: 'currentOnly',
    // Preload only French, load others on demand
    preload: ['fr'],
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  });

export default i18n;

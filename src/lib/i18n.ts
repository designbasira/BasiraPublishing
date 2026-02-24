import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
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

// Cache des langues déjà chargées
const loadedLanguages = new Set<string>();

/**
 * Charge dynamiquement une langue
 * Utilise dynamic import pour le code splitting
 */
async function loadLanguage(lng: SupportedLanguage): Promise<void> {
  if (loadedLanguages.has(lng)) {
    return; // Déjà chargé
  }

  try {
    let translations;

    // Dynamic imports pour chaque langue
    switch (lng) {
      case 'fr':
        translations = await import('../locales/fr.json');
        break;
      case 'en':
        translations = await import('../locales/en.json');
        break;
      case 'es':
        translations = await import('../locales/es.json');
        break;
      case 'it':
        translations = await import('../locales/it.json');
        break;
      case 'pt-BR':
        translations = await import('../locales/pt-BR.json');
        break;
      case 'zh':
        translations = await import('../locales/zh.json');
        break;
      case 'ja':
        translations = await import('../locales/ja.json');
        break;
      case 'ko':
        translations = await import('../locales/ko.json');
        break;
      case 'id':
        translations = await import('../locales/id.json');
        break;
      default:
        log.warn('Langue non supportée, fallback vers fr:', lng);
        translations = await import('../locales/fr.json');
    }

    i18n.addResourceBundle(lng, 'translation', translations.default || translations, true, true);
    loadedLanguages.add(lng);
    log.debug('Langue chargée dynamiquement:', lng);
  } catch (error) {
    log.error('Erreur lors du chargement de la langue:', lng, error);
    throw error;
  }
}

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
 * Charge dynamiquement la langue si nécessaire
 */
export async function changeLanguage(languageCode: string): Promise<void> {
  log.debug('Changement de langue vers:', languageCode);
  localStorage.setItem(LANGUAGE_STORAGE_KEY, languageCode);

  try {
    // Charger la langue dynamiquement si pas encore chargée
    if (!loadedLanguages.has(languageCode)) {
      await loadLanguage(languageCode as SupportedLanguage);
    }

    await i18n.changeLanguage(languageCode);
    log.debug('Langue changée avec succès:', languageCode);
  } catch (error) {
    log.error('Erreur lors du changement de langue:', error);
    throw error;
  }
}

// Initialiser i18n avec la langue détectée
const initialLanguage = getInitialLanguage();

// Charger la langue par défaut (fr) synchronement pour éviter le flash
// Les autres langues seront chargées à la demande
import fr from '../locales/fr.json';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      fr: { translation: fr },
    },
    lng: 'fr', // Démarrer avec fr, puis charger la langue correcte
    fallbackLng: 'fr',
    supportedLngs: SUPPORTED_LANGUAGES as unknown as string[],
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
  });

// Marquer fr comme chargé
loadedLanguages.add('fr');

// Charger la langue initiale si différente de fr
if (initialLanguage !== 'fr') {
  loadLanguage(initialLanguage).then(() => {
    i18n.changeLanguage(initialLanguage);
  }).catch((err) => {
    log.error('Erreur lors du chargement de la langue initiale:', err);
  });
}

export default i18n;

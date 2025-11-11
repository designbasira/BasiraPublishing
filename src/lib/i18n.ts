import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from '../locales/en.json';
import fr from '../locales/fr.json';
import es from '../locales/es.json';
import it from '../locales/it.json';
import ptBR from '../locales/pt-BR.json';
import zh from '../locales/zh.json';
import ja from '../locales/ja.json';
import ko from '../locales/ko.json';
import id from '../locales/id.json';

/**
 * Clé localStorage pour la langue
 * IMPORTANT: Utilisée par toute l'application (landing page + dashboard)
 */
export const LANGUAGE_STORAGE_KEY = 'basirapublishing_language';

/**
 * Récupère la langue sauvegardée ou détecte la langue du navigateur
 */
function getInitialLanguage(): string {
  // 1. Priorité: langue sauvegardée dans localStorage
  const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
  if (savedLanguage) {
    console.log('[i18n] Langue chargée depuis localStorage:', savedLanguage);
    return savedLanguage;
  }

  // 2. Détecter la langue du navigateur
  const browserLang = navigator.language.toLowerCase();
  console.log('[i18n] Langue du navigateur:', browserLang);

  // Mapper les codes langue du navigateur vers nos codes
  const languageMap: Record<string, string> = {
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
  console.log('[i18n] Langue détectée:', detectedLang);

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
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      fr: { translation: fr },
      es: { translation: es },
      it: { translation: it },
      'pt-BR': { translation: ptBR },
      zh: { translation: zh },
      ja: { translation: ja },
      ko: { translation: ko },
      id: { translation: id },
    },
    lng: initialLanguage, // Utiliser la langue déterminée
    fallbackLng: 'fr',
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false, // Éviter les problèmes de chargement
    },
  });

console.log('[i18n] Initialisé avec la langue:', initialLanguage);

export default i18n;

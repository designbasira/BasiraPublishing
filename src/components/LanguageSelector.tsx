import { useTranslation } from "react-i18next";
import { Globe } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useState, useRef, useEffect } from "react";
import { changeLanguage as changeLanguageCentralized } from "../lib/i18n";
import { useTheme } from "../contexts/ThemeContext";

import { createModuleLogger } from '../utils/logger';

const log = createModuleLogger('LanguageSelector');

const languages = [
  { code: "fr", name: "Français", flag: "🇫🇷" },
  { code: "en", name: "English", flag: "🇬🇧" },
  { code: "es", name: "Español", flag: "🇪🇸" },
  { code: "it", name: "Italiano", flag: "🇮🇹" },
  { code: "pt-BR", name: "Português", flag: "🇧🇷" },
  { code: "zh", name: "中文", flag: "🇨🇳" },
  { code: "ja", name: "日本語", flag: "🇯🇵" },
  { code: "ko", name: "한국어", flag: "🇰🇷" },
  { code: "id", name: "Bahasa Indonesia", flag: "🇮🇩" },
];

interface LanguageSelectorProps {
  direction?: 'up' | 'down';
}

export function LanguageSelector({ direction = 'down' }: LanguageSelectorProps) {
  const { i18n, t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const { theme } = useTheme();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const currentLanguage = languages.find((lang) => lang.code === i18n.language) || languages[0];

  const handleChangeLanguage = async (langCode: string) => {
    // Utiliser la fonction centralisée qui sauvegarde dans localStorage
    await changeLanguageCentralized(langCode);
    setIsOpen(false);
    log.debug('Langue changée vers:', langCode);
  };

  // Gérer la fermeture avec Escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen]);

  // Gérer la navigation au clavier dans le menu
  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIndex = (index + 1) % languages.length;
      const nextButton = menuRef.current?.querySelectorAll('button')[nextIndex] as HTMLButtonElement;
      nextButton?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIndex = (index - 1 + languages.length) % languages.length;
      const prevButton = menuRef.current?.querySelectorAll('button')[prevIndex] as HTMLButtonElement;
      prevButton?.focus();
    }
  };

  return (
    <div className="relative">
      <motion.button
        ref={buttonRef}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls="language-menu"
        aria-label={t('accessibility.language.select')}
        className="flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors"
        style={{
          borderColor: theme === 'light' ? 'rgba(244, 175, 55, 0.35)' : 'rgba(212, 175, 55, 0.3)',
          backgroundColor: theme === 'light' ? 'rgba(255, 195, 39, 0.1)' : 'rgba(212, 175, 55, 0.1)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = theme === 'light' ? 'rgba(255, 195, 39, 0.2)' : 'rgba(212, 175, 55, 0.2)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = theme === 'light' ? 'rgba(255, 195, 39, 0.1)' : 'rgba(212, 175, 55, 0.1)';
        }}
      >
        <Globe className="w-4 h-4" style={{ color: theme === 'light' ? '#ffc327' : '#d4af37' }} />
        <span className="text-sm">{currentLanguage.flag}</span>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              id="language-menu"
              ref={menuRef}
              role="menu"
              aria-label={t('accessibility.language.menu')}
              initial={{ opacity: 0, y: direction === 'up' ? 10 : -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: direction === 'up' ? 10 : -10 }}
              transition={{ duration: 0.2 }}
              className="absolute right-0 w-48 rounded-lg shadow-lg z-50 overflow-hidden"
              style={{
                [direction === 'up' ? 'bottom' : 'top']: '100%',
                [direction === 'up' ? 'marginBottom' : 'marginTop']: '0.5rem',
                background: theme === 'light'
                  ? 'rgba(217, 207, 187, 0.65)'
                  : 'rgba(19, 19, 26, 0.95)',
                border: theme === 'light'
                  ? '1px solid rgba(244, 175, 55, 0.35)'
                  : '1px solid rgba(212, 175, 55, 0.2)',
                backdropFilter: 'blur(18px)',
                boxShadow: theme === 'light'
                  ? '0 20px 45px rgba(33, 24, 14, 0.18)'
                  : '0 10px 30px rgba(0, 0, 0, 0.5)',
              }}
            >
            {languages.map((lang, index) => (
              <div key={lang.code}>
                <button
                  role="menuitem"
                  onClick={() => handleChangeLanguage(lang.code)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  tabIndex={0}
                  aria-current={i18n.language === lang.code ? 'true' : undefined}
                  className="w-full px-4 py-2 text-left transition-colors flex items-center gap-3 focus:outline-none focus:ring-2 focus:ring-inset"
                  style={{
                    backgroundColor: i18n.language === lang.code
                      ? theme === 'light' ? 'rgba(255, 195, 39, 0.2)' : 'rgba(212, 175, 55, 0.15)'
                      : 'transparent',
                    color: i18n.language === lang.code
                      ? theme === 'light' ? '#d19c05' : '#FFD700'
                      : theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.9)',
                  }}
                  onMouseEnter={(e) => {
                    if (i18n.language !== lang.code) {
                      e.currentTarget.style.backgroundColor = theme === 'light' ? 'rgba(255, 195, 39, 0.1)' : 'rgba(255, 255, 255, 0.05)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (i18n.language !== lang.code) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.outlineColor = theme === 'light' ? '#ffc327' : '#d4af37';
                  }}
                >
                  <span className="text-lg">{lang.flag}</span>
                  <span className="text-sm font-medium">{lang.name}</span>
                  {i18n.language === lang.code && (
                    <span className="ml-auto text-xs" style={{ color: theme === 'light' ? '#d19c05' : '#FFD700' }}>✓</span>
                  )}
                </button>
                {index < languages.length - 1 && (
                  <div
                    style={{
                      height: '1px',
                      backgroundColor: theme === 'light'
                        ? 'rgba(244, 175, 55, 0.25)'
                        : 'rgba(212, 175, 55, 0.2)',
                      marginLeft: '1rem',
                      marginRight: '1rem',
                    }}
                  />
                )}
              </div>
            ))}
          </motion.div>
        </>
      )}
      </AnimatePresence>
    </div>
  );
}

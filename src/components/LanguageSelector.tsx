import { useTranslation } from "react-i18next";
import { Globe } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { changeLanguage as changeLanguageCentralized } from "../lib/i18n";
import { useTheme } from "../contexts/ThemeContext";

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

export function LanguageSelector() {
  const { i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const { theme } = useTheme();

  const currentLanguage = languages.find((lang) => lang.code === i18n.language) || languages[0];

  const handleChangeLanguage = async (langCode: string) => {
    // Utiliser la fonction centralisée qui sauvegarde dans localStorage
    await changeLanguageCentralized(langCode);
    setIsOpen(false);
    console.log('[LanguageSelector] Langue changée vers:', langCode);
  };

  return (
    <div className="relative">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gold/30 bg-gold/10 hover:bg-gold/20 transition-colors"
      >
        <Globe className="w-4 h-4 text-gold" />
        <span className="text-sm">{currentLanguage.flag}</span>
      </motion.button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute right-0 mt-2 w-48 rounded-lg shadow-lg z-50 overflow-hidden"
            style={{
              backgroundColor: theme === 'light' ? '#ffffff' : 'var(--card)',
              border: theme === 'light' ? '1px solid rgba(255, 195, 39, 0.3)' : '1px solid var(--border)',
              backdropFilter: theme === 'light' ? 'blur(12px)' : 'none',
            }}
          >
            {languages.map((lang, index) => (
              <div key={lang.code}>
                <button
                  onClick={() => handleChangeLanguage(lang.code)}
                  className="w-full px-4 py-2 text-left transition-colors flex items-center gap-3"
                  style={{
                    backgroundColor: i18n.language === lang.code
                      ? theme === 'light' ? 'rgba(255, 195, 39, 0.1)' : 'rgba(212, 175, 55, 0.1)'
                      : 'transparent',
                    color: i18n.language === lang.code
                      ? theme === 'light' ? '#ffc327' : 'var(--gold-medium)'
                      : theme === 'light' ? '#4a4a4a' : 'var(--foreground)',
                  }}
                  onMouseEnter={(e) => {
                    if (i18n.language !== lang.code) {
                      e.currentTarget.style.backgroundColor = theme === 'light' ? 'rgba(255, 195, 39, 0.05)' : 'rgba(255, 255, 255, 0.05)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (i18n.language !== lang.code) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }
                  }}
                >
                  <span className="text-lg">{lang.flag}</span>
                  <span className="text-sm">{lang.name}</span>
                </button>
                {index < languages.length - 1 && (
                  <div
                    style={{
                      height: '1px',
                      backgroundColor: theme === 'light' ? '#ffc327' : 'rgba(212, 175, 55, 0.2)',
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
    </div>
  );
}

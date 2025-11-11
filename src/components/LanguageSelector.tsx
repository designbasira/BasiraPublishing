import { useTranslation } from "react-i18next";
import { Globe } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { changeLanguage as changeLanguageCentralized } from "../lib/i18n";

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
            className="absolute right-0 mt-2 w-48 bg-card border border-border rounded-lg shadow-lg z-50 overflow-hidden"
          >
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => handleChangeLanguage(lang.code)}
                className={`w-full px-4 py-2 text-left hover:bg-secondary transition-colors flex items-center gap-3 ${
                  i18n.language === lang.code
                    ? "bg-gold/10 text-gold"
                    : "text-foreground"
                }`}
              >
                <span className="text-lg">{lang.flag}</span>
                <span className="text-sm">{lang.name}</span>
              </button>
            ))}
          </motion.div>
        </>
      )}
    </div>
  );
}

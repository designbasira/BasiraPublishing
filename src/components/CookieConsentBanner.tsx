import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cookie, X } from 'lucide-react';
import { Button } from './ui/button';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const CONSENT_KEY = 'basirapublishing_cookie_consent';

/**
 * Bannière de consentement des cookies conforme RGPD
 * S'affiche uniquement si l'utilisateur n'a pas encore fait de choix
 * Sauvegarde le choix dans localStorage
 */
export function CookieConsentBanner() {
  const { t } = useTranslation();
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Vérifier si l'utilisateur a déjà fait un choix
    const consent = localStorage.getItem(CONSENT_KEY);
    if (!consent) {
      // Afficher la bannière après un court délai pour une meilleure UX
      setTimeout(() => {
        setShow(true);
      }, 1000);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem(CONSENT_KEY, 'accepted');
    setShow(false);
  };

  const handleDecline = () => {
    localStorage.setItem(CONSENT_KEY, 'declined');
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-background/95 backdrop-blur-sm border-t border-gold/30 shadow-lg"
        >
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              {/* Icône + Message */}
              <div className="flex items-center gap-3 flex-1 min-w-[300px]">
                <div className="bg-gold/10 p-2 rounded-lg flex-shrink-0">
                  <Cookie className="w-6 h-6 text-gold" />
                </div>
                <p className="text-sm text-foreground/90 leading-relaxed">
                  {t('legal.cookie_consent.message')}
                  {' '}
                  <Link to="/privacy-policy" className="text-gold hover:underline font-medium">
                    {t('legal.cookie_consent.learn_more')}
                  </Link>
                </p>
              </div>

              {/* Boutons d'action */}
              <div className="flex gap-2 flex-shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDecline}
                  className="border-border hover:border-gold/50"
                >
                  {t('legal.cookie_consent.decline')}
                </Button>
                <Button
                  size="sm"
                  onClick={handleAccept}
                  className="gold-gradient"
                >
                  {t('legal.cookie_consent.accept')}
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

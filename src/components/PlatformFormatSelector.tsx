/**
 * PlatformFormatSelector - Sélecteur de format par plateforme
 *
 * Permet à l'utilisateur de choisir le format de média pour chaque plateforme sélectionnée
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import {
  Instagram,
  Youtube,
  Twitter,
  Facebook,
  MessageCircle,
  MessageSquare,
  Pin,
  Camera,
  Phone,
  AtSign,
  Send,
  Image,
  Monitor,
  Smartphone,
  Square,
  RectangleHorizontal,
  RectangleVertical,
  Check
} from 'lucide-react';
import { PLATFORM_FORMATS, PlatformFormat } from '../services/PostService';
import { useTheme } from '../contexts/ThemeContext';
import { useTranslation } from 'react-i18next';

// Icônes des plateformes
const platformIcons: Record<string, React.ComponentType<any>> = {
  instagram: Instagram,
  tiktok: MessageCircle,
  youtube: Youtube,
  twitter: Twitter,
  facebook: Facebook,
  linkedin: MessageSquare,
  pinterest: Pin,
  snapchat: Camera,
  whatsapp: Phone,
  threads: AtSign,
  reddit: MessageSquare,
  telegram: Send,
};

// Couleurs des plateformes
const platformColors: Record<string, string> = {
  instagram: '#E1306C',
  tiktok: '#000000',
  youtube: '#FF0000',
  twitter: '#1DA1F2',
  facebook: '#1877F2',
  linkedin: '#0A66C2',
  pinterest: '#E60023',
  snapchat: '#FFFC00',
  whatsapp: '#25D366',
  threads: '#000000',
  reddit: '#FF4500',
  telegram: '#0088cc',
};

interface PlatformFormatSelectorProps {
  selectedAccountIds: string[];
  accounts: Array<{
    id: string;
    platform: string;
    username: string;
  }>;
  platformFormats: Record<string, string>; // accountId -> formatId
  onFormatChange: (accountId: string, formatId: string) => void;
  mediaType: 'none' | 'image' | 'video' | 'carousel';
}

// Icône pour représenter visuellement le ratio
const getFormatIcon = (aspectRatio: string) => {
  switch (aspectRatio) {
    case '1:1':
      return Square;
    case '16:9':
    case '1.91:1':
      return RectangleHorizontal;
    case '9:16':
    case '4:5':
    case '2:3':
    case '1:2.1':
      return RectangleVertical;
    default:
      return Image;
  }
};

export function PlatformFormatSelector({
  selectedAccountIds,
  accounts,
  platformFormats,
  onFormatChange,
  mediaType,
}: PlatformFormatSelectorProps) {
  const { theme } = useTheme();
  const { t } = useTranslation();

  // Ne rien afficher si pas de comptes sélectionnés ou pas de média
  if (selectedAccountIds.length === 0 || mediaType === 'none') {
    return null;
  }

  // Grouper les comptes par plateforme
  const accountsByPlatform: Record<string, typeof accounts> = {};
  selectedAccountIds.forEach(accountId => {
    const account = accounts.find(a => a.id === accountId);
    if (account) {
      const platform = account.platform.toLowerCase();
      if (!accountsByPlatform[platform]) {
        accountsByPlatform[platform] = [];
      }
      accountsByPlatform[platform].push(account);
    }
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <div className="flex items-center gap-2 mb-2">
        <Monitor className="w-5 h-5 text-gold" />
        <h4 className="font-medium" style={{ color: 'var(--text-heading)' }}>
          {t('dashboard.pages.create_post.format.title', 'Format par plateforme')}
        </h4>
      </div>

      <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
        {t('dashboard.pages.create_post.format.description', 'Choisissez le format optimal pour chaque plateforme')}
      </p>

      <div className="space-y-4">
        {Object.entries(accountsByPlatform).map(([platform, platformAccounts]) => {
          const formats = PLATFORM_FORMATS[platform] || [];
          const PlatformIcon = platformIcons[platform] || MessageCircle;
          const platformColor = platformColors[platform] || '#D4AF37';

          if (formats.length === 0) return null;

          return (
            <Card
              key={platform}
              className="p-4"
              style={{
                backgroundColor: theme === 'light' ? 'rgba(255,255,255,0.8)' : 'var(--bg-elevated)',
                borderColor: 'var(--border-primary)',
              }}
            >
              {/* Header de la plateforme */}
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: `${platformColor}20` }}
                >
                  <PlatformIcon className="w-5 h-5" style={{ color: platformColor }} />
                </div>
                <div>
                  <h5 className="font-medium capitalize" style={{ color: 'var(--text-heading)' }}>
                    {platform}
                  </h5>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {platformAccounts.map(a => `@${a.username}`).join(', ')}
                  </p>
                </div>
              </div>

              {/* Sélection du format */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                {formats.map((format) => {
                  // Vérifier si ce format est sélectionné pour au moins un compte de cette plateforme
                  const isSelected = platformAccounts.some(
                    account => platformFormats[account.id] === format.id
                  );
                  const FormatIcon = getFormatIcon(format.aspectRatio);

                  return (
                    <button
                      key={format.id}
                      onClick={() => {
                        // Appliquer le format à tous les comptes de cette plateforme
                        platformAccounts.forEach(account => {
                          onFormatChange(account.id, format.id);
                        });
                      }}
                      className={`relative p-3 rounded-lg border-2 transition-all duration-200 text-left ${
                        isSelected
                          ? 'border-gold bg-gold/10'
                          : 'border-transparent bg-secondary/50 hover:bg-secondary hover:border-gold/30'
                      }`}
                    >
                      {/* Indicateur de sélection */}
                      {isSelected && (
                        <div className="absolute top-2 right-2">
                          <Check className="w-4 h-4 text-gold" />
                        </div>
                      )}

                      {/* Icône de format */}
                      <div className="flex items-center gap-2 mb-2">
                        <FormatIcon
                          className={`w-5 h-5 ${isSelected ? 'text-gold' : 'text-muted-foreground'}`}
                        />
                        <span
                          className={`text-xs font-mono ${isSelected ? 'text-gold' : 'text-muted-foreground'}`}
                        >
                          {format.aspectRatio}
                        </span>
                      </div>

                      {/* Nom du format */}
                      <div
                        className={`font-medium text-sm ${isSelected ? 'text-gold' : ''}`}
                        style={{ color: isSelected ? undefined : 'var(--text-primary)' }}
                      >
                        {format.name}
                      </div>

                      {/* Description */}
                      <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                        {format.description}
                      </div>

                      {/* Dimensions */}
                      <div className="text-xs mt-1 font-mono" style={{ color: 'var(--text-tertiary)' }}>
                        {format.width}×{format.height}
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Preview du format sélectionné */}
      <div className="mt-4 p-3 rounded-lg" style={{ backgroundColor: 'var(--bg-elevated)' }}>
        <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
          <Smartphone className="w-4 h-4" />
          <span>{t('dashboard.pages.create_post.format.tip', 'Conseil: Choisissez le format adapté à chaque plateforme pour un meilleur engagement')}</span>
        </div>
      </div>
    </motion.div>
  );
}

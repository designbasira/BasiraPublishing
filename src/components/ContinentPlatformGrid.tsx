/**
 * ContinentPlatformGrid - Grille de plateformes sociales pour un continent
 *
 * Affiche les plateformes du continent sélectionné avec icônes, nom et statut.
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';
import { ContinentId, getContinentInfo, getPlatformsForContinent } from '../constants/continentPlatforms';
import { SOCIAL_PLATFORMS, getPlatformMetadata } from '../constants/socialPlatforms';
import { useTheme } from '../contexts/ThemeContext';
import { SocialPlatform } from '../types/social';

interface ContinentPlatformGridProps {
  continent: ContinentId;
  connectedPlatforms?: Set<string>;
  onPlatformClick?: (platformId: SocialPlatform) => void;
}

export function ContinentPlatformGrid({
  continent,
  connectedPlatforms = new Set(),
  onPlatformClick,
}: ContinentPlatformGridProps) {
  const { theme } = useTheme();
  const continentInfo = getContinentInfo(continent);
  const platformIds = getPlatformsForContinent(continent);

  if (!continentInfo) return null;

  return (
    <div className="w-full">
      {/* Continent Header */}
      <motion.div
        key={continent}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-2 mb-4"
      >
        <span className="text-xl">{continentInfo.emoji}</span>
        <h3 className="text-lg font-semibold" style={{ color: 'var(--text-heading)' }}>
          {continentInfo.name}
        </h3>
        <span
          className="text-sm px-2 py-0.5 rounded-full"
          style={{
            backgroundColor: 'var(--accent-primary-alpha)',
            color: 'var(--accent-primary)',
          }}
        >
          {platformIds.length} plateformes
        </span>
      </motion.div>

      {/* Platform Grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={continent}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3"
        >
          {platformIds.map((platformId, index) => {
            const meta = getPlatformMetadata(platformId);
            if (!meta) return null;

            const Icon = meta.icon;
            const isConnected = connectedPlatforms.has(platformId);

            return (
              <motion.button
                key={platformId}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.02 }}
                onClick={() => onPlatformClick?.(platformId)}
                className="
                  relative flex flex-col items-center gap-2 p-3 rounded-xl
                  border transition-all duration-200
                  hover:scale-105 hover:shadow-lg
                "
                style={{
                  backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                  borderColor: isConnected ? meta.brandColor : 'var(--border-primary)',
                  borderWidth: isConnected ? '2px' : '1px',
                }}
              >
                {/* Connected badge */}
                {isConnected && (
                  <div className="absolute -top-1 -right-1">
                    <CheckCircle2
                      className="w-4 h-4"
                      style={{ color: '#22C55E' }}
                      fill="#22C55E"
                      strokeWidth={0}
                    />
                  </div>
                )}

                {/* Platform Icon */}
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{
                    backgroundColor: `${meta.brandColor}15`,
                  }}
                >
                  <Icon
                    className="w-5 h-5"
                    style={{ color: meta.brandColor }}
                  />
                </div>

                {/* Platform Name */}
                <span
                  className="text-xs font-medium text-center leading-tight"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {meta.displayName}
                </span>
              </motion.button>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

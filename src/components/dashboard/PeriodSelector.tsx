/**
 * PeriodSelector - Sélecteur de période pour le graphique d'engagement
 *
 * @description Permet de sélectionner une période prédéfinie ou personnalisée
 * pour filtrer les données d'engagement du dashboard
 *
 * @responsibility Gestion UI de la sélection de période
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../contexts/ThemeContext';
import { Calendar, ChevronDown, X, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { createModuleLogger } from '../../utils/logger';

const log = createModuleLogger('PeriodSelector');

/**
 * Types de période disponibles
 */
export type PeriodType = '24h' | '7d' | '30d' | '90d' | 'custom';

/**
 * Interface pour une plage personnalisée
 */
export interface CustomRange {
  startDate: string;
  endDate: string;
}

/**
 * Props du composant PeriodSelector
 */
interface PeriodSelectorProps {
  /** Période actuellement sélectionnée */
  selectedPeriod: PeriodType;
  /** Callback lors du changement de période */
  onPeriodChange: (period: PeriodType, customRange?: CustomRange) => void;
  /** Plage personnalisée (si période = 'custom') */
  customRange?: CustomRange;
  /** Erreur de validation à afficher */
  validationError?: string | null;
  /** Classe CSS additionnelle */
  className?: string;
}

/**
 * Calcule le nombre de jours d'une période
 *
 * @param period - Type de période
 * @param customRange - Plage personnalisée optionnelle
 * @returns Nombre de jours
 */
export function getPeriodDays(period: PeriodType, customRange?: CustomRange): number {
  switch (period) {
    case '24h':
      return 1;
    case '7d':
      return 7;
    case '30d':
      return 30;
    case '90d':
      return 90;
    case 'custom':
      if (customRange) {
        const start = new Date(customRange.startDate);
        const end = new Date(customRange.endDate);
        const diffTime = Math.abs(end.getTime() - start.getTime());
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      }
      return 7; // Fallback
    default:
      return 7;
  }
}

/**
 * Valide une plage personnalisée
 *
 * @param startDate - Date de début
 * @param endDate - Date de fin
 * @returns Message d'erreur ou null si valide
 */
export function validateCustomRange(startDate: string, endDate: string): string | null {
  if (!startDate || !endDate) {
    return 'period_invalid';
  }

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return 'period_invalid';
  }

  if (start > end) {
    return 'period_invalid';
  }

  const diffDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  if (diffDays > 365) {
    log.warn('Custom range exceeds 365 days', { diffDays, startDate, endDate });
    return 'period_invalid';
  }

  return null;
}

/**
 * Composant PeriodSelector
 *
 * @description Sélecteur de période avec options prédéfinies et personnalisées
 */
export function PeriodSelector({
  selectedPeriod,
  onPeriodChange,
  customRange,
  validationError,
  className = '',
}: PeriodSelectorProps) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [isCustomOpen, setIsCustomOpen] = useState(false);
  const [tempStartDate, setTempStartDate] = useState(customRange?.startDate || '');
  const [tempEndDate, setTempEndDate] = useState(customRange?.endDate || '');
  const [localError, setLocalError] = useState<string | null>(null);

  /**
   * Options de période disponibles
   */
  const periodOptions: { value: PeriodType; label: string }[] = [
    { value: '24h', label: t('dashboard.pages.dashboard.period_24h') },
    { value: '7d', label: t('dashboard.pages.dashboard.period_7days') },
    { value: '30d', label: t('dashboard.pages.dashboard.period_30days') },
    { value: '90d', label: t('dashboard.pages.dashboard.period_90days') },
    { value: 'custom', label: t('dashboard.pages.dashboard.period_custom') },
  ];

  /**
   * Gère le changement de période prédéfinie
   */
  const handlePeriodClick = (period: PeriodType) => {
    setLocalError(null);
    if (period === 'custom') {
      setIsCustomOpen(true);
    } else {
      setIsCustomOpen(false);
      onPeriodChange(period);
      log.info('Period changed', { period });
    }
  };

  /**
   * Applique la plage personnalisée
   */
  const handleApplyCustomRange = () => {
    const error = validateCustomRange(tempStartDate, tempEndDate);

    if (error) {
      setLocalError(error);
      log.warn('Invalid custom range', { tempStartDate, tempEndDate, error });
      return;
    }

    setLocalError(null);
    setIsCustomOpen(false);
    onPeriodChange('custom', { startDate: tempStartDate, endDate: tempEndDate });
    log.info('Custom range applied', { startDate: tempStartDate, endDate: tempEndDate });
  };

  /**
   * Ferme le panneau de sélection personnalisée
   */
  const handleCloseCustom = () => {
    setIsCustomOpen(false);
    setLocalError(null);
    // Revenir à la période précédente si custom n'était pas déjà sélectionné
    if (selectedPeriod !== 'custom') {
      setTempStartDate('');
      setTempEndDate('');
    }
  };

  const displayError = localError || validationError;

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {/* Boutons de période */}
      {periodOptions.map((option) => (
        <button
          key={option.value}
          onClick={() => handlePeriodClick(option.value)}
          className="px-3 py-1.5 text-sm rounded-lg transition-all duration-200"
          style={{
            backgroundColor: selectedPeriod === option.value
              ? 'var(--accent-primary)'
              : theme === 'light' ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.1)',
            color: selectedPeriod === option.value
              ? '#000000'
              : 'var(--text-secondary)',
            fontWeight: selectedPeriod === option.value ? 600 : 400,
          }}
        >
          {option.label}
        </button>
      ))}

      {/* Panneau de sélection personnalisée */}
      <AnimatePresence>
        {isCustomOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="w-full mt-2 p-4 rounded-lg"
            style={{
              backgroundColor: theme === 'light' ? '#ffffff' : '#1a1a1a',
              border: '1px solid',
              borderColor: theme === 'light' ? 'rgba(212, 175, 55, 0.3)' : 'rgba(212, 175, 55, 0.2)',
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                {t('dashboard.pages.dashboard.period_select_range')}
              </span>
              <button
                onClick={handleCloseCustom}
                className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <X className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <div className="flex items-center gap-2">
                <label className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {t('dashboard.pages.dashboard.period_from')}
                </label>
                <input
                  type="date"
                  value={tempStartDate}
                  onChange={(e) => setTempStartDate(e.target.value)}
                  className="px-2 py-1 text-sm rounded border"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-primary)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div className="flex items-center gap-2">
                <label className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {t('dashboard.pages.dashboard.period_to')}
                </label>
                <input
                  type="date"
                  value={tempEndDate}
                  onChange={(e) => setTempEndDate(e.target.value)}
                  className="px-2 py-1 text-sm rounded border"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-primary)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <button
                onClick={handleApplyCustomRange}
                className="px-3 py-1.5 text-sm rounded-lg font-medium transition-colors"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: '#000000',
                }}
              >
                {t('dashboard.pages.dashboard.period_apply')}
              </button>
            </div>

            {/* Message d'erreur */}
            {displayError && (
              <div
                className="flex items-center gap-2 mt-3 text-sm"
                style={{ color: '#ef4444' }}
              >
                <AlertCircle className="w-4 h-4" />
                <span>{t(`dashboard.pages.dashboard.${displayError}`)}</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Affichage de la plage personnalisée si sélectionnée */}
      {selectedPeriod === 'custom' && customRange && !isCustomOpen && (
        <div
          className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg"
          style={{
            backgroundColor: theme === 'light' ? 'rgba(212, 175, 55, 0.1)' : 'rgba(212, 175, 55, 0.2)',
            color: 'var(--text-primary)',
          }}
        >
          <Calendar className="w-4 h-4 text-gold" />
          <span>
            {new Date(customRange.startDate).toLocaleDateString()} - {new Date(customRange.endDate).toLocaleDateString()}
          </span>
        </div>
      )}
    </div>
  );
}

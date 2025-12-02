/**
 * OptimalTimeSuggestion - Suggestions de créneaux horaires optimaux
 *
 * CAL-003: Créneaux horaires optimaux par plateforme
 *
 * Ce composant affiche:
 * - Les meilleurs créneaux par plateforme
 * - Un score d'engagement estimé
 * - Des recommandations personnalisées
 */

import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Clock, Star, TrendingUp, Calendar, Zap } from 'lucide-react';
import {
  CalendarService,
  OptimalTimeSlot,
  OPTIMAL_TIME_SLOTS,
} from '../../services/calendar/CalendarService';

interface OptimalTimeSuggestionProps {
  platforms: string[];
  selectedDate?: Date;
  onSelectTime?: (date: Date) => void;
  className?: string;
}

const DAYS_OF_WEEK_FULL = [
  'Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'
];

const PLATFORM_ICONS: Record<string, string> = {
  instagram: '📸',
  facebook: '👤',
  twitter: '🐦',
  linkedin: '💼',
  tiktok: '🎵',
  youtube: '▶️',
  pinterest: '📌',
  threads: '🧵',
  snapchat: '👻',
  reddit: '🤖',
  telegram: '✈️',
};

export const OptimalTimeSuggestion: React.FC<OptimalTimeSuggestionProps> = ({
  platforms,
  selectedDate,
  onSelectTime,
  className = '',
}) => {
  const { t } = useTranslation();

  // Obtenir tous les créneaux pour les plateformes sélectionnées
  const allSlots = useMemo(() => {
    return CalendarService.getOptimalTimeSlotsForPlatforms(platforms);
  }, [platforms]);

  // Grouper par plateforme
  const slotsByPlatform = useMemo(() => {
    const grouped: Record<string, OptimalTimeSlot[]> = {};
    for (const slot of allSlots) {
      if (!grouped[slot.platform]) {
        grouped[slot.platform] = [];
      }
      grouped[slot.platform].push(slot);
    }
    return grouped;
  }, [allSlots]);

  // Meilleur créneau global
  const bestOverallSlot = useMemo(() => {
    if (allSlots.length === 0) return null;
    return allSlots.reduce((best, current) =>
      current.score > best.score ? current : best
    );
  }, [allSlots]);

  // Créneaux pour le jour sélectionné
  const slotsForSelectedDay = useMemo(() => {
    if (!selectedDate) return [];
    const dayOfWeek = selectedDate.getDay();
    return allSlots
      .filter((slot) => slot.dayOfWeek === dayOfWeek)
      .sort((a, b) => b.score - a.score);
  }, [selectedDate, allSlots]);

  // Formatage de l'heure
  const formatHour = (hour: number) => {
    return `${hour.toString().padStart(2, '0')}:00`;
  };

  // Générer une date à partir d'un créneau
  const getDateFromSlot = (slot: OptimalTimeSlot): Date => {
    const now = new Date();
    const date = new Date();

    // Trouver le prochain jour correspondant
    const daysUntil = (slot.dayOfWeek - now.getDay() + 7) % 7;
    date.setDate(now.getDate() + (daysUntil === 0 && now.getHours() >= slot.hour ? 7 : daysUntil));
    date.setHours(slot.hour, 0, 0, 0);

    return date;
  };

  // Rendu du score
  const renderScore = (score: number) => {
    const stars = Math.round(score / 20);
    return (
      <div className="flex items-center gap-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`w-3 h-3 ${
              i < stars ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'
            }`}
          />
        ))}
        <span className="text-xs text-gray-500 ml-1">{score}%</span>
      </div>
    );
  };

  if (platforms.length === 0) {
    return (
      <div className={`p-4 bg-gray-50 dark:bg-gray-700 rounded-lg ${className}`}>
        <p className="text-gray-500 text-center">
          Sélectionnez des plateformes pour voir les créneaux optimaux
        </p>
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Meilleur créneau global */}
      {bestOverallSlot && (
        <div className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-5 h-5 text-yellow-500" />
            <span className="font-semibold">Meilleur créneau global</span>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg">
                  {PLATFORM_ICONS[bestOverallSlot.platform] || '📱'}
                </span>
                <span className="font-medium capitalize">{bestOverallSlot.platform}</span>
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {DAYS_OF_WEEK_FULL[bestOverallSlot.dayOfWeek]} à {formatHour(bestOverallSlot.hour)}
              </div>
            </div>
            <div className="text-right">
              {renderScore(bestOverallSlot.score)}
              <div className="text-xs text-gray-500">
                {bestOverallSlot.audiencePercentage}% d'audience active
              </div>
            </div>
          </div>
          {onSelectTime && (
            <button
              onClick={() => onSelectTime(getDateFromSlot(bestOverallSlot))}
              className="mt-3 w-full py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 flex items-center justify-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              Programmer à ce créneau
            </button>
          )}
        </div>
      )}

      {/* Créneaux pour le jour sélectionné */}
      {selectedDate && slotsForSelectedDay.length > 0 && (
        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <div className="flex items-center gap-2 mb-3">
            <Clock className="w-5 h-5 text-blue-500" />
            <span className="font-semibold">
              Créneaux recommandés pour {DAYS_OF_WEEK_FULL[selectedDate.getDay()].toLowerCase()}
            </span>
          </div>
          <div className="space-y-2">
            {slotsForSelectedDay.slice(0, 3).map((slot, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-2 bg-white dark:bg-gray-800 rounded"
              >
                <div className="flex items-center gap-2">
                  <span>{PLATFORM_ICONS[slot.platform] || '📱'}</span>
                  <span className="capitalize">{slot.platform}</span>
                  <span className="text-gray-500">à {formatHour(slot.hour)}</span>
                </div>
                <div className="flex items-center gap-2">
                  {renderScore(slot.score)}
                  {onSelectTime && (
                    <button
                      onClick={() => {
                        const date = new Date(selectedDate);
                        date.setHours(slot.hour, 0, 0, 0);
                        onSelectTime(date);
                      }}
                      className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
                    >
                      Choisir
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Créneaux par plateforme */}
      <div>
        <h4 className="font-semibold mb-3 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-green-500" />
          Meilleurs créneaux par plateforme
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {platforms.map((platform) => {
            const slots = slotsByPlatform[platform.toLowerCase()] || [];
            const topSlot = slots[0];

            if (!topSlot) return null;

            return (
              <div
                key={platform}
                className="p-3 border rounded-lg dark:border-gray-700"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xl">
                    {PLATFORM_ICONS[platform.toLowerCase()] || '📱'}
                  </span>
                  <span className="font-medium capitalize">{platform}</span>
                </div>
                <div className="space-y-1">
                  {slots.slice(0, 3).map((slot, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-gray-600 dark:text-gray-400">
                        {DAYS_OF_WEEK_FULL[slot.dayOfWeek].substring(0, 3)} {formatHour(slot.hour)}
                      </span>
                      <div className="flex items-center gap-1">
                        <div
                          className="h-2 rounded-full bg-green-500"
                          style={{ width: `${slot.score}px` }}
                        />
                        <span className="text-xs text-gray-500">{slot.score}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Conseils */}
      <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
        <h4 className="font-semibold mb-2">💡 Conseils</h4>
        <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
          <li>• Les créneaux sont basés sur des études de marché globales</li>
          <li>• Adaptez selon votre audience spécifique</li>
          <li>• Testez différents horaires et analysez vos résultats</li>
          <li>• La régularité est plus importante que l'horaire parfait</li>
        </ul>
      </div>
    </div>
  );
};

export default OptimalTimeSuggestion;

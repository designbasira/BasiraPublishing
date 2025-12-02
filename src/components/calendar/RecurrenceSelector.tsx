/**
 * RecurrenceSelector - Sélecteur de récurrence pour les publications
 *
 * CAL-004: Fonctionnalité de récurrence (posts répétés)
 *
 * Ce composant permet de configurer:
 * - Fréquence (quotidien, hebdomadaire, mensuel)
 * - Intervalle (tous les X jours/semaines/mois)
 * - Jours de la semaine (pour hebdomadaire)
 * - Date de fin ou nombre d'occurrences
 */

import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Repeat, Calendar, Hash, X, Info } from 'lucide-react';
import { RecurrenceRule, CalendarService } from '../../services/calendar/CalendarService';

interface RecurrenceSelectorProps {
  value?: RecurrenceRule;
  onChange: (rule: RecurrenceRule | undefined) => void;
  startDate: Date;
  className?: string;
}

const DAYS_OF_WEEK = [
  { value: 0, label: 'Dim' },
  { value: 1, label: 'Lun' },
  { value: 2, label: 'Mar' },
  { value: 3, label: 'Mer' },
  { value: 4, label: 'Jeu' },
  { value: 5, label: 'Ven' },
  { value: 6, label: 'Sam' },
];

export const RecurrenceSelector: React.FC<RecurrenceSelectorProps> = ({
  value,
  onChange,
  startDate,
  className = '',
}) => {
  const { t } = useTranslation();

  const [enabled, setEnabled] = useState(!!value);
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly'>(
    value?.frequency || 'weekly'
  );
  const [interval, setInterval] = useState(value?.interval || 1);
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>(
    value?.daysOfWeek || [startDate.getDay()]
  );
  const [dayOfMonth, setDayOfMonth] = useState(value?.dayOfMonth || startDate.getDate());
  const [endType, setEndType] = useState<'never' | 'date' | 'count'>(
    value?.endDate ? 'date' : value?.count ? 'count' : 'never'
  );
  const [endDate, setEndDate] = useState<Date | undefined>(value?.endDate);
  const [count, setCount] = useState(value?.count || 10);

  // Mettre à jour la règle quand les valeurs changent
  useEffect(() => {
    if (!enabled) {
      onChange(undefined);
      return;
    }

    const rule: RecurrenceRule = {
      frequency,
      interval,
    };

    if (frequency === 'weekly') {
      rule.daysOfWeek = daysOfWeek;
    }

    if (frequency === 'monthly') {
      rule.dayOfMonth = dayOfMonth;
    }

    if (endType === 'date' && endDate) {
      rule.endDate = endDate;
    }

    if (endType === 'count') {
      rule.count = count;
    }

    onChange(rule);
  }, [enabled, frequency, interval, daysOfWeek, dayOfMonth, endType, endDate, count, onChange]);

  // Générer un aperçu des prochaines dates
  const previewDates = enabled
    ? CalendarService.generateRecurrenceDates(
        startDate,
        {
          frequency,
          interval,
          daysOfWeek: frequency === 'weekly' ? daysOfWeek : undefined,
          dayOfMonth: frequency === 'monthly' ? dayOfMonth : undefined,
          endDate: endType === 'date' ? endDate : undefined,
          count: endType === 'count' ? count : undefined,
        },
        5
      )
    : [];

  // Toggle un jour de la semaine
  const toggleDayOfWeek = (day: number) => {
    if (daysOfWeek.includes(day)) {
      if (daysOfWeek.length > 1) {
        setDaysOfWeek(daysOfWeek.filter((d) => d !== day));
      }
    } else {
      setDaysOfWeek([...daysOfWeek, day].sort());
    }
  };

  // Texte de résumé
  const getSummary = (): string => {
    if (!enabled) return '';

    let text = '';

    if (frequency === 'daily') {
      text = interval === 1 ? 'Tous les jours' : `Tous les ${interval} jours`;
    } else if (frequency === 'weekly') {
      const dayNames = daysOfWeek.map((d) => DAYS_OF_WEEK.find((dw) => dw.value === d)?.label);
      if (interval === 1) {
        text = `Chaque ${dayNames.join(', ')}`;
      } else {
        text = `Toutes les ${interval} semaines le ${dayNames.join(', ')}`;
      }
    } else if (frequency === 'monthly') {
      if (interval === 1) {
        text = `Chaque mois le ${dayOfMonth}`;
      } else {
        text = `Tous les ${interval} mois le ${dayOfMonth}`;
      }
    }

    if (endType === 'date' && endDate) {
      text += `, jusqu'au ${endDate.toLocaleDateString('fr-FR')}`;
    } else if (endType === 'count') {
      text += `, ${count} fois`;
    }

    return text;
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Toggle récurrence */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Repeat className="w-5 h-5 text-gray-500" />
          <span className="font-medium">Répéter cette publication</span>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
        </label>
      </div>

      {enabled && (
        <div className="pl-7 space-y-4">
          {/* Fréquence */}
          <div>
            <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">
              Fréquence
            </label>
            <div className="flex gap-2">
              {(['daily', 'weekly', 'monthly'] as const).map((freq) => (
                <button
                  key={freq}
                  onClick={() => setFrequency(freq)}
                  className={`px-3 py-2 rounded border ${
                    frequency === freq
                      ? 'bg-blue-500 text-white border-blue-500'
                      : 'border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  {freq === 'daily' ? 'Quotidien' : freq === 'weekly' ? 'Hebdomadaire' : 'Mensuel'}
                </button>
              ))}
            </div>
          </div>

          {/* Intervalle */}
          <div>
            <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">
              Intervalle
            </label>
            <div className="flex items-center gap-2">
              <span>Tous les</span>
              <input
                type="number"
                min={1}
                max={30}
                value={interval}
                onChange={(e) => setInterval(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-16 px-2 py-1 border rounded dark:bg-gray-700 dark:border-gray-600"
              />
              <span>
                {frequency === 'daily'
                  ? 'jour(s)'
                  : frequency === 'weekly'
                  ? 'semaine(s)'
                  : 'mois'}
              </span>
            </div>
          </div>

          {/* Jours de la semaine (pour hebdomadaire) */}
          {frequency === 'weekly' && (
            <div>
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">
                Jours de la semaine
              </label>
              <div className="flex gap-1">
                {DAYS_OF_WEEK.map((day) => (
                  <button
                    key={day.value}
                    onClick={() => toggleDayOfWeek(day.value)}
                    className={`w-10 h-10 rounded-full text-sm font-medium ${
                      daysOfWeek.includes(day.value)
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    {day.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Jour du mois (pour mensuel) */}
          {frequency === 'monthly' && (
            <div>
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">
                Jour du mois
              </label>
              <div className="flex items-center gap-2">
                <span>Le</span>
                <select
                  value={dayOfMonth}
                  onChange={(e) => setDayOfMonth(parseInt(e.target.value))}
                  className="px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                >
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <span>de chaque mois</span>
              </div>
            </div>
          )}

          {/* Fin de récurrence */}
          <div>
            <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">
              Fin de répétition
            </label>
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  checked={endType === 'never'}
                  onChange={() => setEndType('never')}
                  className="w-4 h-4"
                />
                <span>Jamais</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  checked={endType === 'date'}
                  onChange={() => setEndType('date')}
                  className="w-4 h-4"
                />
                <span>Jusqu'au</span>
                {endType === 'date' && (
                  <input
                    type="date"
                    value={endDate?.toISOString().split('T')[0] || ''}
                    onChange={(e) => setEndDate(e.target.value ? new Date(e.target.value) : undefined)}
                    min={startDate.toISOString().split('T')[0]}
                    className="px-2 py-1 border rounded dark:bg-gray-700 dark:border-gray-600"
                  />
                )}
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  checked={endType === 'count'}
                  onChange={() => setEndType('count')}
                  className="w-4 h-4"
                />
                <span>Après</span>
                {endType === 'count' && (
                  <>
                    <input
                      type="number"
                      min={2}
                      max={100}
                      value={count}
                      onChange={(e) => setCount(Math.max(2, parseInt(e.target.value) || 2))}
                      className="w-16 px-2 py-1 border rounded dark:bg-gray-700 dark:border-gray-600"
                    />
                    <span>occurrences</span>
                  </>
                )}
              </label>
            </div>
          </div>

          {/* Résumé */}
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="flex items-start gap-2">
              <Info className="w-5 h-5 text-blue-500 mt-0.5" />
              <div>
                <div className="font-medium text-blue-700 dark:text-blue-300">
                  {getSummary()}
                </div>
              </div>
            </div>
          </div>

          {/* Aperçu des prochaines dates */}
          {previewDates.length > 0 && (
            <div>
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">
                Prochaines publications
              </label>
              <div className="space-y-1">
                {previewDates.map((date, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400"
                  >
                    <Calendar className="w-4 h-4" />
                    {date.toLocaleDateString('fr-FR', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                ))}
                {endType === 'never' && (
                  <div className="text-sm text-gray-400 italic">
                    ...et ainsi de suite
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default RecurrenceSelector;

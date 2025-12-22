/**
 * TimezoneSelector - Sélecteur de timezone pour publications planifiées
 *
 * Permet de choisir un timezone différent du timezone par défaut du navigateur
 */

import React, { useState, useMemo } from 'react';
import { Globe, Check } from 'lucide-react';
import { createModuleLogger } from '../../utils/logger';

const log = createModuleLogger('TimezoneSelector');

interface TimezoneSelectorProps {
  value?: string;
  onChange: (timezone: string) => void;
  className?: string;
}

// Timezones principaux regroupés par région
const TIMEZONE_GROUPS = {
  'America': [
    { value: 'America/New_York', label: 'New York (EST)' },
    { value: 'America/Chicago', label: 'Chicago (CST)' },
    { value: 'America/Denver', label: 'Denver (MST)' },
    { value: 'America/Los_Angeles', label: 'Los Angeles (PST)' },
    { value: 'America/Toronto', label: 'Toronto' },
    { value: 'America/Vancouver', label: 'Vancouver' },
    { value: 'America/Mexico_City', label: 'Mexico City' },
    { value: 'America/Sao_Paulo', label: 'São Paulo' },
    { value: 'America/Buenos_Aires', label: 'Buenos Aires' },
  ],
  'Europe': [
    { value: 'Europe/London', label: 'London (GMT)' },
    { value: 'Europe/Paris', label: 'Paris (CET)' },
    { value: 'Europe/Berlin', label: 'Berlin (CET)' },
    { value: 'Europe/Rome', label: 'Rome (CET)' },
    { value: 'Europe/Madrid', label: 'Madrid (CET)' },
    { value: 'Europe/Brussels', label: 'Brussels (CET)' },
    { value: 'Europe/Amsterdam', label: 'Amsterdam (CET)' },
    { value: 'Europe/Zurich', label: 'Zurich (CET)' },
    { value: 'Europe/Moscow', label: 'Moscow (MSK)' },
  ],
  'Asia': [
    { value: 'Asia/Dubai', label: 'Dubai (GST)' },
    { value: 'Asia/Kolkata', label: 'Mumbai (IST)' },
    { value: 'Asia/Shanghai', label: 'Shanghai (CST)' },
    { value: 'Asia/Hong_Kong', label: 'Hong Kong (HKT)' },
    { value: 'Asia/Tokyo', label: 'Tokyo (JST)' },
    { value: 'Asia/Seoul', label: 'Seoul (KST)' },
    { value: 'Asia/Singapore', label: 'Singapore (SGT)' },
    { value: 'Asia/Bangkok', label: 'Bangkok (ICT)' },
    { value: 'Asia/Jakarta', label: 'Jakarta (WIB)' },
  ],
  'Pacific': [
    { value: 'Pacific/Auckland', label: 'Auckland (NZST)' },
    { value: 'Australia/Sydney', label: 'Sydney (AEST)' },
    { value: 'Australia/Melbourne', label: 'Melbourne (AEST)' },
    { value: 'Australia/Brisbane', label: 'Brisbane (AEST)' },
    { value: 'Australia/Perth', label: 'Perth (AWST)' },
    { value: 'Pacific/Fiji', label: 'Fiji' },
    { value: 'Pacific/Honolulu', label: 'Honolulu (HST)' },
  ],
  'Africa': [
    { value: 'Africa/Cairo', label: 'Cairo (EET)' },
    { value: 'Africa/Johannesburg', label: 'Johannesburg (SAST)' },
    { value: 'Africa/Lagos', label: 'Lagos (WAT)' },
    { value: 'Africa/Nairobi', label: 'Nairobi (EAT)' },
    { value: 'Africa/Casablanca', label: 'Casablanca' },
  ],
};

export function TimezoneSelector({ value, onChange, className = '' }: TimezoneSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Détecter le timezone par défaut du navigateur
  const defaultTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const selectedTimezone = value || defaultTimezone;

  // Filtrer les timezones selon le terme de recherche
  const filteredGroups = useMemo(() => {
    if (!searchTerm) return TIMEZONE_GROUPS;

    const lowerSearch = searchTerm.toLowerCase();
    const filtered: typeof TIMEZONE_GROUPS = {};

    Object.entries(TIMEZONE_GROUPS).forEach(([region, timezones]) => {
      const matchingTimezones = timezones.filter(
        tz =>
          tz.label.toLowerCase().includes(lowerSearch) ||
          tz.value.toLowerCase().includes(lowerSearch)
      );

      if (matchingTimezones.length > 0) {
        filtered[region] = matchingTimezones;
      }
    });

    return filtered;
  }, [searchTerm]);

  // Trouver le label du timezone sélectionné
  const selectedLabel = useMemo(() => {
    for (const timezones of Object.values(TIMEZONE_GROUPS)) {
      const found = timezones.find(tz => tz.value === selectedTimezone);
      if (found) return found.label;
    }
    return selectedTimezone;
  }, [selectedTimezone]);

  const handleSelect = (timezone: string) => {
    log.info('Timezone selected', { timezone });
    onChange(timezone);
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleReset = () => {
    log.info('Reset to default timezone', { defaultTimezone });
    onChange(defaultTimezone);
    setIsOpen(false);
    setSearchTerm('');
  };

  return (
    <div className={`relative ${className}`}>
      {/* Bouton de sélection */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
      >
        <Globe className="w-4 h-4 text-gray-500" />
        <span className="flex-1 text-left text-sm">
          {selectedTimezone === defaultTimezone ? (
            <span className="text-gray-600">
              {selectedLabel} <span className="text-gray-400">(auto)</span>
            </span>
          ) : (
            <span className="text-gray-900 font-medium">{selectedLabel}</span>
          )}
        </span>
        <svg
          className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Menu déroulant */}
      {isOpen && (
        <>
          {/* Overlay pour fermer */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />

          {/* Liste des timezones */}
          <div className="absolute z-20 mt-1 w-full max-w-md bg-white border border-gray-200 rounded-lg shadow-lg max-h-96 overflow-hidden flex flex-col">
            {/* Barre de recherche */}
            <div className="p-3 border-b border-gray-200">
              <input
                type="text"
                placeholder="Rechercher un timezone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            </div>

            {/* Bouton reset */}
            {selectedTimezone !== defaultTimezone && (
              <button
                onClick={handleReset}
                className="px-4 py-2 text-sm text-left hover:bg-gray-50 border-b border-gray-200 flex items-center gap-2 text-blue-600"
              >
                <Globe className="w-4 h-4" />
                <span>Réinitialiser au timezone par défaut</span>
              </button>
            )}

            {/* Liste scrollable */}
            <div className="overflow-y-auto">
              {Object.entries(filteredGroups).map(([region, timezones]) => (
                <div key={region} className="border-b border-gray-100 last:border-0">
                  <div className="px-4 py-2 bg-gray-50 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                    {region}
                  </div>
                  {timezones.map((tz) => (
                    <button
                      key={tz.value}
                      onClick={() => handleSelect(tz.value)}
                      className={`w-full px-4 py-2 text-sm text-left hover:bg-blue-50 flex items-center justify-between transition-colors ${
                        selectedTimezone === tz.value ? 'bg-blue-50 text-blue-700' : 'text-gray-700'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{tz.label}</span>
                        {tz.value === defaultTimezone && (
                          <span className="text-xs text-gray-400">(défaut)</span>
                        )}
                      </span>
                      {selectedTimezone === tz.value && (
                        <Check className="w-4 h-4 text-blue-600" />
                      )}
                    </button>
                  ))}
                </div>
              ))}

              {/* Aucun résultat */}
              {Object.keys(filteredGroups).length === 0 && (
                <div className="px-4 py-8 text-center text-gray-500 text-sm">
                  Aucun timezone trouvé pour "{searchTerm}"
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

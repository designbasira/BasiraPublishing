/**
 * CalendarView - Vue calendrier complète des publications
 *
 * CAL-001 & CAL-002: Calendrier avec drag & drop
 *
 * Ce composant affiche:
 * - Vue mensuelle, hebdomadaire et journalière
 * - Drag & drop pour reprogrammer les publications
 * - Indicateurs de créneaux optimaux
 * - Statistiques du calendrier
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  Eye,
  Edit,
  Trash2,
  X,
  CheckCircle,
  AlertCircle,
  Loader2,
  Plus,
  Star,
} from 'lucide-react';
import {
  CalendarService,
  ScheduledPost,
  CalendarEvent,
  STATUS_COLORS,
  OptimalTimeSlot,
} from '../../services/calendar/CalendarService';
import { createModuleLogger } from '../../utils/logger';

const log = createModuleLogger('CalendarView');

type ViewMode = 'month' | 'week' | 'day';

interface CalendarViewProps {
  projectId?: string;
  onCreatePost?: (date: Date) => void;
  onEditPost?: (post: ScheduledPost) => void;
  className?: string;
}

const DAYS_OF_WEEK = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
const MONTHS = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

export const CalendarView: React.FC<CalendarViewProps> = ({
  projectId,
  onCreatePost,
  onEditPost,
  className = '',
}) => {
  const { t } = useTranslation();

  // États
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [draggedEvent, setDraggedEvent] = useState<CalendarEvent | null>(null);
  const [optimalSlots, setOptimalSlots] = useState<OptimalTimeSlot[]>([]);

  // Calculer les dates de début et fin selon la vue
  const getDateRange = useCallback(() => {
    const start = new Date(currentDate);
    const end = new Date(currentDate);

    if (viewMode === 'month') {
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      // Reculer au début de la semaine
      start.setDate(start.getDate() - start.getDay());

      end.setMonth(end.getMonth() + 1, 0);
      end.setHours(23, 59, 59, 999);
      // Avancer à la fin de la semaine
      end.setDate(end.getDate() + (6 - end.getDay()));
    } else if (viewMode === 'week') {
      start.setDate(start.getDate() - start.getDay());
      start.setHours(0, 0, 0, 0);
      end.setDate(start.getDate() + 6);
      end.setHours(23, 59, 59, 999);
    } else {
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
    }

    return { start, end };
  }, [currentDate, viewMode]);

  // Charger les événements
  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const { start, end } = getDateRange();
      const posts = await CalendarService.getScheduledPosts(start, end);
      const calendarEvents = CalendarService.postsToCalendarEvents(posts);
      setEvents(calendarEvents);

      // Charger les créneaux optimaux
      const platforms = [...new Set(posts.flatMap((p) => p.accountIds.map((id) => id.split('_')[0])))];
      const slots = CalendarService.getOptimalTimeSlotsForPlatforms(platforms);
      setOptimalSlots(slots);
    } catch (error) {
      log.error('Error loading events:', error);
    } finally {
      setLoading(false);
    }
  }, [getDateRange]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  // Navigation
  const navigate = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (viewMode === 'month') {
      newDate.setMonth(newDate.getMonth() + (direction === 'next' ? 1 : -1));
    } else if (viewMode === 'week') {
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
    } else {
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 1 : -1));
    }
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Drag & Drop handlers
  const handleDragStart = (event: CalendarEvent) => {
    if (event.post.status !== 'scheduled') return;
    setDraggedEvent(event);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (date: Date, hour?: number) => {
    if (!draggedEvent) return;

    const newDate = new Date(date);
    if (hour !== undefined) {
      newDate.setHours(hour, 0, 0, 0);
    } else {
      newDate.setHours(draggedEvent.start.getHours(), draggedEvent.start.getMinutes(), 0, 0);
    }

    const success = await CalendarService.reschedulePost(draggedEvent.id, newDate);
    if (success) {
      loadEvents();
    }
    setDraggedEvent(null);
  };

  // Annuler une publication
  const handleCancelPost = async (postId: string) => {
    if (window.confirm('Annuler cette publication programmée ?')) {
      const success = await CalendarService.cancelPost(postId);
      if (success) {
        loadEvents();
        setSelectedEvent(null);
      }
    }
  };

  // Vérifier si un créneau est optimal
  const isOptimalSlot = (dayOfWeek: number, hour: number): boolean => {
    return optimalSlots.some(
      (slot) => slot.dayOfWeek === dayOfWeek && slot.hour === hour && slot.score >= 85
    );
  };

  // Générer les jours du mois
  const generateMonthDays = () => {
    const { start, end } = getDateRange();
    const days: Date[] = [];
    const current = new Date(start);

    while (current <= end) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }

    return days;
  };

  // Obtenir les événements d'un jour
  const getEventsForDay = (date: Date): CalendarEvent[] => {
    return events.filter((event) => {
      const eventDate = new Date(event.start);
      return (
        eventDate.getDate() === date.getDate() &&
        eventDate.getMonth() === date.getMonth() &&
        eventDate.getFullYear() === date.getFullYear()
      );
    });
  };

  // Obtenir les événements d'une heure
  const getEventsForHour = (date: Date, hour: number): CalendarEvent[] => {
    return events.filter((event) => {
      const eventDate = new Date(event.start);
      return (
        eventDate.getDate() === date.getDate() &&
        eventDate.getMonth() === date.getMonth() &&
        eventDate.getFullYear() === date.getFullYear() &&
        eventDate.getHours() === hour
      );
    });
  };

  // Formatage
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const isCurrentMonth = (date: Date) => {
    return date.getMonth() === currentDate.getMonth();
  };

  return (
    <div
      className={`rounded-lg shadow-lg overflow-hidden ${className}`}
      style={{ backgroundColor: 'var(--bg-secondary)' }}
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <CalendarIcon className="w-6 h-6" />
              {viewMode === 'month' && `${MONTHS[currentDate.getMonth()]} ${currentDate.getFullYear()}`}
              {viewMode === 'week' && `Semaine du ${currentDate.toLocaleDateString('fr-FR')}`}
              {viewMode === 'day' && currentDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </h2>
            <div className="flex items-center gap-1">
              <button
                onClick={() => navigate('prev')}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={goToToday}
                className="px-3 py-1 text-sm border rounded hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                Aujourd'hui
              </button>
              <button
                onClick={() => navigate('next')}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Sélecteur de vue */}
            <div className="flex border rounded-lg overflow-hidden dark:border-gray-600">
              {(['month', 'week', 'day'] as ViewMode[]).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={`px-3 py-1 text-sm capitalize ${
                    viewMode === mode
                      ? 'bg-blue-500 text-white'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  {mode === 'month' ? 'Mois' : mode === 'week' ? 'Semaine' : 'Jour'}
                </button>
              ))}
            </div>

            {/* Bouton créer */}
            {onCreatePost && (
              <button
                onClick={() => onCreatePost(currentDate)}
                className="flex items-center gap-1 px-3 py-1 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                <Plus className="w-4 h-4" />
                Créer
              </button>
            )}
          </div>
        </div>

        {/* Légende */}
        <div className="flex items-center gap-4 mt-4 text-sm">
          {Object.entries(STATUS_COLORS).map(([status, color]) => (
            <div key={status} className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
              <span className="capitalize" style={{ color: 'var(--text-secondary)' }}>
                {status}
              </span>
            </div>
          ))}
          <div className="flex items-center gap-1 ml-4">
            <Star className="w-4 h-4 text-yellow-500" />
            <span className="text-gray-600 dark:text-gray-400">Créneau optimal</span>
          </div>
        </div>
      </div>

      {/* Contenu */}
      {loading ? (
        <div className="p-8 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
        </div>
      ) : viewMode === 'month' ? (
        /* Vue Mensuelle */
        <div className="p-4">
          {/* Jours de la semaine */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {DAYS_OF_WEEK.map((day) => (
              <div
                key={day}
                className="text-center text-sm font-medium py-2"
                style={{ color: 'var(--text-secondary)' }}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Grille des jours */}
          <div className="grid grid-cols-7 gap-1">
            {generateMonthDays().map((date, index) => {
              const dayEvents = getEventsForDay(date);
              const isPast = date < new Date(new Date().setHours(0, 0, 0, 0));

              return (
                <div
                  key={index}
                  onDragOver={handleDragOver}
                  onDrop={() => handleDrop(date)}
                  onClick={() => {
                    if (!isPast && onCreatePost) {
                      onCreatePost(date);
                    }
                  }}
                  className={`
                    min-h-[100px] p-1 border rounded cursor-pointer transition-colors
                    ${isToday(date) ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-500' : 'border-gray-200 dark:border-gray-700'}
                    ${!isCurrentMonth(date) ? 'bg-gray-50 dark:bg-gray-900 opacity-50' : ''}
                    ${isPast ? 'opacity-60' : 'hover:bg-gray-50 dark:hover:bg-gray-700'}
                  `}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-sm font-medium ${
                        isToday(date) ? 'text-blue-600' : ''
                      }`}
                    >
                      {date.getDate()}
                    </span>
                    {isOptimalSlot(date.getDay(), 12) && (
                      <Star className="w-3 h-3 text-yellow-500" />
                    )}
                  </div>

                  {/* Événements du jour */}
                  <div className="space-y-1">
                    {dayEvents.slice(0, 3).map((event) => (
                      <div
                        key={event.id}
                        draggable={event.post.status === 'scheduled'}
                        onDragStart={() => handleDragStart(event)}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEvent(event);
                        }}
                        className="text-xs p-1 rounded truncate cursor-pointer hover:opacity-80"
                        style={{ backgroundColor: event.color, color: 'white' }}
                      >
                        {formatTime(event.start)} {event.title}
                      </div>
                    ))}
                    {dayEvents.length > 3 && (
                      <div className="text-xs text-gray-500 text-center">
                        +{dayEvents.length - 3} autres
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : viewMode === 'week' ? (
        /* Vue Hebdomadaire */
        <div className="p-4 overflow-auto">
          <div className="min-w-[800px]">
            {/* En-têtes des jours */}
            <div className="grid grid-cols-8 gap-1 mb-2">
              <div className="w-16" /> {/* Colonne heures */}
              {Array.from({ length: 7 }).map((_, i) => {
                const date = new Date(currentDate);
                date.setDate(date.getDate() - date.getDay() + i);
                return (
                  <div
                    key={i}
                    className={`text-center py-2 ${
                      isToday(date) ? 'bg-blue-50 dark:bg-blue-900/20 rounded' : ''
                    }`}
                  >
                    <div className="text-sm font-medium">{DAYS_OF_WEEK[i]}</div>
                    <div className={`text-lg ${isToday(date) ? 'text-blue-600 font-bold' : ''}`}>
                      {date.getDate()}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Grille horaire */}
            <div className="border-t dark:border-gray-700">
              {Array.from({ length: 24 }).map((_, hour) => (
                <div key={hour} className="grid grid-cols-8 gap-1 border-b dark:border-gray-700">
                  <div
                    className="w-16 text-xs py-2 text-right pr-2"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {hour.toString().padStart(2, '0')}:00
                  </div>
                  {Array.from({ length: 7 }).map((_, dayIndex) => {
                    const date = new Date(currentDate);
                    date.setDate(date.getDate() - date.getDay() + dayIndex);
                    const hourEvents = getEventsForHour(date, hour);
                    const optimal = isOptimalSlot(dayIndex, hour);

                    return (
                      <div
                        key={dayIndex}
                        onDragOver={handleDragOver}
                        onDrop={() => handleDrop(date, hour)}
                        onClick={() => {
                          const newDate = new Date(date);
                          newDate.setHours(hour);
                          if (newDate > new Date() && onCreatePost) {
                            onCreatePost(newDate);
                          }
                        }}
                        className={`
                          min-h-[40px] p-1 border-l dark:border-gray-700 cursor-pointer
                          hover:bg-gray-50 dark:hover:bg-gray-700
                          ${optimal ? 'bg-yellow-50 dark:bg-yellow-900/10' : ''}
                        `}
                      >
                        {hourEvents.map((event) => (
                          <div
                            key={event.id}
                            draggable={event.post.status === 'scheduled'}
                            onDragStart={() => handleDragStart(event)}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedEvent(event);
                            }}
                            className="text-xs p-1 rounded mb-1 cursor-pointer hover:opacity-80"
                            style={{ backgroundColor: event.color, color: 'white' }}
                          >
                            {event.title}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Vue Journalière */
        <div className="p-4">
          <div className="space-y-1">
            {Array.from({ length: 24 }).map((_, hour) => {
              const hourEvents = getEventsForHour(currentDate, hour);
              const optimal = isOptimalSlot(currentDate.getDay(), hour);
              const isPastHour = new Date().getHours() > hour && isToday(currentDate);

              return (
                <div
                  key={hour}
                  onDragOver={handleDragOver}
                  onDrop={() => handleDrop(currentDate, hour)}
                  onClick={() => {
                    const newDate = new Date(currentDate);
                    newDate.setHours(hour);
                    if (newDate > new Date() && onCreatePost) {
                      onCreatePost(newDate);
                    }
                  }}
                  className={`
                    flex items-start gap-4 p-2 border-b dark:border-gray-700 cursor-pointer
                    hover:bg-gray-50 dark:hover:bg-gray-700
                    ${optimal ? 'bg-yellow-50 dark:bg-yellow-900/10' : ''}
                    ${isPastHour ? 'opacity-50' : ''}
                  `}
                >
                  <div className="w-16 text-sm text-gray-500 flex items-center gap-1">
                    {hour.toString().padStart(2, '0')}:00
                    {optimal && <Star className="w-3 h-3 text-yellow-500" />}
                  </div>
                  <div className="flex-1 min-h-[40px]">
                    {hourEvents.map((event) => (
                      <div
                        key={event.id}
                        draggable={event.post.status === 'scheduled'}
                        onDragStart={() => handleDragStart(event)}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEvent(event);
                        }}
                        className="p-2 rounded mb-1 cursor-pointer hover:opacity-80"
                        style={{ backgroundColor: event.color, color: 'white' }}
                      >
                        <div className="font-medium">{formatTime(event.start)}</div>
                        <div className="text-sm opacity-90">{event.post.content}</div>
                        <div className="text-xs opacity-75 mt-1">
                          {event.platforms.join(', ')}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal détail événement */}
      {selectedEvent && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div
            className="rounded-lg shadow-xl max-w-md w-full mx-4"
            style={{ backgroundColor: 'var(--bg-secondary)' }}
          >
            <div className="p-4 border-b dark:border-gray-700 flex items-center justify-between">
              <h3 className="font-semibold">Détails de la publication</h3>
              <button
                onClick={() => setSelectedEvent(null)}
                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              {/* Statut */}
              <div className="flex items-center gap-2">
                {selectedEvent.post.status === 'published' && (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                )}
                {selectedEvent.post.status === 'failed' && (
                  <AlertCircle className="w-5 h-5 text-red-500" />
                )}
                {selectedEvent.post.status === 'scheduled' && (
                  <Clock className="w-5 h-5 text-blue-500" />
                )}
                <span
                  className="px-2 py-1 rounded text-sm text-white capitalize"
                  style={{ backgroundColor: STATUS_COLORS[selectedEvent.post.status] }}
                >
                  {selectedEvent.post.status}
                </span>
              </div>

              {/* Date */}
              <div>
                <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  Date programmée
                </div>
                <div className="font-medium">
                  {selectedEvent.start.toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              </div>

              {/* Contenu */}
              <div>
                <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  Contenu
                </div>
                <div className="mt-1 p-3 bg-gray-50 dark:bg-gray-700 rounded">
                  {selectedEvent.post.content}
                </div>
              </div>

              {/* Plateformes */}
              <div>
                <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  Plateformes
                </div>
                <div className="flex flex-wrap gap-2 mt-1">
                  {selectedEvent.platforms.map((platform, i) => (
                    <span
                      key={i}
                      className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-sm capitalize"
                    >
                      {platform}
                    </span>
                  ))}
                </div>
              </div>

              {/* Erreur si applicable */}
              {selectedEvent.post.errorMessage && (
                <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 rounded">
                  {selectedEvent.post.errorMessage}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="p-4 border-t dark:border-gray-700 flex justify-end gap-2">
              {selectedEvent.post.status === 'scheduled' && (
                <>
                  <button
                    onClick={() => handleCancelPost(selectedEvent.id)}
                    className="px-3 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  {onEditPost && (
                    <button
                      onClick={() => {
                        onEditPost(selectedEvent.post);
                        setSelectedEvent(null);
                      }}
                      className="px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 flex items-center gap-1"
                    >
                      <Edit className="w-4 h-4" />
                      Modifier
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CalendarView;

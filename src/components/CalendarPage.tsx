/**
 * CalendarPage - Page calendrier de planification
 *
 * Permet de visualiser et gérer toutes les publications planifiées
 * avec support pour les publications récurrentes et les batches
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Calendar as CalendarIcon, Plus, Upload, TrendingUp } from 'lucide-react';
import { CalendarView } from './calendar/CalendarView';
import { ScheduledPost } from '../services/calendar/CalendarService';
import { PostService } from '../services/PostService';
import { createModuleLogger } from '../utils/logger';

const log = createModuleLogger('CalendarPage');

export function CalendarPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { projectId } = useParams<{ projectId?: string }>();
  const [activeTab, setActiveTab] = useState<'calendar' | 'analytics'>('calendar');

  useEffect(() => {
    log.info('CalendarPage mounted', { projectId });
  }, [projectId]);

  // Handler pour créer un nouveau post à une date spécifique
  const handleCreatePost = (date: Date) => {
    log.info('Creating post for date', { date: date.toISOString() });

    // Naviguer vers la page de création avec la date pré-remplie
    navigate('/creer', {
      state: {
        scheduledDate: date.toISOString().split('T')[0],
        scheduledTime: date.toTimeString().slice(0, 5),
        isScheduled: true,
      },
    });
  };

  // Handler pour éditer un post existant
  const handleEditPost = (post: ScheduledPost) => {
    log.info('Editing scheduled post', { postId: post.id });

    navigate('/creer', {
      state: {
        editPost: post,
        scheduledDate: new Date(post.scheduled_at).toISOString().split('T')[0],
        scheduledTime: new Date(post.scheduled_at).toTimeString().slice(0, 5),
        isScheduled: true,
      },
    });
  };

  // Handler pour créer un batch (import CSV)
  const handleBatchImport = () => {
    log.info('Opening batch import');
    // TODO: Ouvrir le modal BatchScheduler
    // Pour l'instant, on navigue vers la page de création
    navigate('/creer', {
      state: {
        showBatchScheduler: true,
      },
    });
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <CalendarIcon className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {t('dashboard.pages.calendar.title', 'Calendrier de Publication')}
              </h1>
              <p className="mt-1" style={{ color: 'var(--text-secondary)' }}>
                {t(
                  'dashboard.pages.calendar.subtitle',
                  'Planifiez et gérez vos publications avec récurrence et batch scheduling'
                )}
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleBatchImport}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span>{t('dashboard.pages.calendar.batch_import', 'Import CSV')}</span>
            </button>
            <button
              onClick={() => handleCreatePost(new Date())}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{t('dashboard.pages.calendar.new_post', 'Nouvelle Publication')}</span>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex gap-6">
            <button
              onClick={() => setActiveTab('calendar')}
              className={`pb-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'calendar'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-4 h-4" />
                <span>{t('dashboard.pages.calendar.tab_calendar', 'Calendrier')}</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`pb-3 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'analytics'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                <span>
                  {t('dashboard.pages.calendar.tab_analytics', 'Statistiques de Planification')}
                </span>
              </div>
            </button>
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="bg-white rounded-lg shadow-sm">
        {activeTab === 'calendar' ? (
          <CalendarView
            projectId={projectId}
            onCreatePost={handleCreatePost}
            onEditPost={handleEditPost}
            className="w-full"
          />
        ) : (
          <ScheduleAnalytics projectId={projectId} />
        )}
      </div>
    </div>
  );
}

/**
 * ScheduleAnalytics - Statistiques de planification
 * Affiche les métriques sur les publications planifiées
 */
function ScheduleAnalytics({ projectId }: { projectId?: string }) {
  const { t } = useTranslation();
  const [stats, setStats] = useState({
    total: 0,
    thisWeek: 0,
    thisMonth: 0,
    recurring: 0,
    batches: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, [projectId]);

  const loadStats = async () => {
    try {
      setLoading(true);

      // Récupérer l'utilisateur actuel
      const { getSupabaseClient } = await import('../api/supabaseClient');
      const supabase = getSupabaseClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        log.warn('No user found for loading stats');
        return;
      }

      // Charger les vraies statistiques depuis la BDD
      const realStats = await PostService.getScheduleStats(user.id);
      setStats(realStats);

      log.info('Schedule stats loaded', realStats);
    } catch (error) {
      log.error('Failed to load schedule stats', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-6">
        {t('dashboard.pages.calendar.analytics_title', 'Statistiques de Planification')}
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        {/* Total planifié */}
        <div
          className="p-4 rounded-lg border"
          style={{
            backgroundColor: 'var(--bg-tertiary)',
            borderColor: 'var(--border-color)'
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <CalendarIcon className="w-5 h-5" style={{ color: 'var(--text-accent)' }} />
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              Total planifiés
            </span>
          </div>
          <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {stats.total}
          </div>
          <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            Publications à venir
          </div>
        </div>

        {/* Cette semaine */}
        <div
          className="p-4 rounded-lg border"
          style={{
            backgroundColor: 'var(--bg-tertiary)',
            borderColor: 'var(--border-color)'
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <CalendarIcon className="w-5 h-5" style={{ color: 'var(--text-accent)' }} />
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              Cette semaine
            </span>
          </div>
          <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {stats.thisWeek}
          </div>
          <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            7 prochains jours
          </div>
        </div>

        {/* Ce mois */}
        <div
          className="p-4 rounded-lg border"
          style={{
            backgroundColor: 'var(--bg-tertiary)',
            borderColor: 'var(--border-color)'
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <CalendarIcon className="w-5 h-5" style={{ color: 'var(--text-accent)' }} />
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              Ce mois
            </span>
          </div>
          <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {stats.thisMonth}
          </div>
          <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            30 prochains jours
          </div>
        </div>

        {/* Récurrents */}
        <div
          className="p-4 rounded-lg border"
          style={{
            backgroundColor: 'var(--bg-tertiary)',
            borderColor: 'var(--border-color)'
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5" style={{ color: 'var(--text-accent)' }} />
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              Récurrents
            </span>
          </div>
          <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {stats.recurring}
          </div>
          <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            Séries actives
          </div>
        </div>

        {/* Batches */}
        <div
          className="p-4 rounded-lg border"
          style={{
            backgroundColor: 'var(--bg-tertiary)',
            borderColor: 'var(--border-color)'
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <Upload className="w-5 h-5" style={{ color: 'var(--text-accent)' }} />
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              Batches
            </span>
          </div>
          <div className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {stats.batches}
          </div>
          <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            Groupes actifs
          </div>
        </div>
      </div>

      {/* Prochaines publications */}
      <div>
        <h3 className="text-lg font-semibold mb-4">
          {t('dashboard.pages.calendar.upcoming_posts', 'Prochaines Publications')}
        </h3>
        <div className="text-gray-500 text-center py-8">
          {t(
            'dashboard.pages.calendar.no_upcoming',
            'Aucune publication planifiée pour le moment'
          )}
        </div>
      </div>
    </div>
  );
}

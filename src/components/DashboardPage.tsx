import { motion } from "motion/react";
import { Card } from "./ui/card";
import { TrendingUp, Users, Heart, Eye, MessageCircle, Share2, ArrowUpRight, ArrowDownRight, Loader2, Instagram, Facebook, FolderOpen } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "../contexts/ThemeContext";
import { MediaService } from "../services/MediaService";
import { InstagramAnalytics } from "../services/analytics/InstagramAnalytics";
import { FacebookAnalytics } from "../services/analytics/FacebookAnalytics";
import { ProjectSelector } from "./ProjectSelector";
import { getProjectWithAccounts } from "../api/projectsApi";
import { PeriodSelector, PeriodType, CustomRange, getPeriodDays } from "./dashboard/PeriodSelector";
import { createModuleLogger } from "../utils/logger";
import { getCachedUser } from "../hooks/useAuth";
import { supabase } from "../lib/supabase";
import { useRealtimeAnalytics } from "../hooks/useRealtimeAnalytics";
import { RealtimeWidget } from "./dashboard/RealtimeWidget";

const log = createModuleLogger('DashboardPage');

interface DashboardStats {
  totalEngagement: number;
  totalReach: number;
  totalFollowers: number;
  engagementRate: number;
  connectedAccounts: number;
  totalMedia: number;
  // Données de croissance (comparaison période précédente)
  engagementChange: number;
  reachChange: number;
  followersChange: number;
  engagementRateChange: number;
}

interface EngagementDataPoint {
  name: string;
  date: string;
  likes: number;
  reach: number;
  impressions: number;
}

interface SocialMediaPost {
  id: string;
  platform: 'instagram' | 'facebook';
  type: 'image' | 'video' | 'carousel' | 'status';
  caption: string;
  mediaUrl?: string;
  timestamp: string;
  likes: number;
  comments: number;
  shares?: number;
  reach?: number;
  permalink: string;
}

const StatCard = ({ title, value, change, icon: Icon, trend, theme }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
  >
    <Card
      className="p-6 transition-all duration-300 cursor-pointer group"
      style={{
        backgroundColor: theme === 'light'
          ? 'var(--bg-tertiary)'
          : 'var(--bg-secondary)',
        borderColor: 'var(--border-primary)',
        backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
      }}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p
            className="mb-2 text-sm"
            style={{ color: 'var(--text-secondary)' }}
          >
            {title}
          </p>
          <h3
            className="mb-3 text-3xl font-bold"
            style={{ color: 'var(--text-heading)' }}
          >
            {value}
          </h3>
          <div className="flex items-center gap-2">
            {trend === "up" ? (
              <ArrowUpRight className="w-4 h-4 text-green-400" />
            ) : (
              <ArrowDownRight className="w-4 h-4 text-red-400" />
            )}
            <span className={trend === "up" ? "text-green-400 text-sm" : "text-red-400 text-sm"}>
              {change}
            </span>
          </div>
        </div>
        <div
          className="p-3 rounded-xl transition-all duration-300"
          style={{
            backgroundColor: 'var(--accent-primary-alpha)',
          }}
        >
          <Icon className="w-6 h-6" style={{ color: 'var(--accent-primary)' }} />
        </div>
      </div>
    </Card>
  </motion.div>
);

// Clé localStorage pour persister le projet sélectionné
const SELECTED_PROJECT_KEY = 'dashboard_selected_project';

export function DashboardPage() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(() => {
    // Charger le projet sélectionné depuis localStorage
    return localStorage.getItem(SELECTED_PROJECT_KEY);
  });
  const [selectedProjectName, setSelectedProjectName] = useState<string | null>(null);
  const [stats, setStats] = useState<DashboardStats>({
    totalEngagement: 0,
    totalReach: 0,
    totalFollowers: 0,
    engagementRate: 0,
    connectedAccounts: 0,
    totalMedia: 0,
    engagementChange: 0,
    reachChange: 0,
    followersChange: 0,
    engagementRateChange: 0,
  });
  const [connectedAccounts, setConnectedAccounts] = useState<any[]>([]);
  const [recentMedia, setRecentMedia] = useState<any[]>([]);
  const [platformDistribution, setPlatformDistribution] = useState<any[]>([]);
  const [engagementData, setEngagementData] = useState<EngagementDataPoint[]>([]);
  const [recentPosts, setRecentPosts] = useState<SocialMediaPost[]>([]);

  // États pour le sélecteur de période du graphique d'engagement
  const [engagementPeriod, setEngagementPeriod] = useState<PeriodType>('7d');
  const [customRange, setCustomRange] = useState<CustomRange | undefined>(undefined);
  const [periodError, setPeriodError] = useState<string | null>(null);

  // Hook Realtime Analytics
  const {
    recentEvents,
    dashboardSummary,
    isLoadingEvents,
  } = useRealtimeAnalytics({ autoSubscribe: true });

  // Charger les données quand le projet ou la période change
  useEffect(() => {
    const rangeDays = getPeriodDays(engagementPeriod, customRange);
    loadDashboardData(selectedProjectId, rangeDays);
  }, [selectedProjectId, engagementPeriod, customRange]);

  // Handler pour le changement de projet
  const handleProjectChange = useCallback((projectId: string | null) => {
    setSelectedProjectId(projectId);
    // Persister dans localStorage
    if (projectId) {
      localStorage.setItem(SELECTED_PROJECT_KEY, projectId);
    } else {
      localStorage.removeItem(SELECTED_PROJECT_KEY);
    }
  }, []);

  // Handler pour le changement de période d'engagement
  const handlePeriodChange = useCallback((period: PeriodType, range?: CustomRange) => {
    setPeriodError(null);
    setEngagementPeriod(period);
    if (period === 'custom' && range) {
      setCustomRange(range);
    } else {
      setCustomRange(undefined);
    }
    log.info('Engagement period changed', { period, range });
  }, []);

  async function loadDashboardData(projectId: string | null, rangeDays: number = 7) {
    setLoading(true);
    try {
      log.info('Loading real data from connected accounts...', { projectId, rangeDays });

      let accounts: any[] = [];

      if (projectId) {
        // Charger les comptes du projet sélectionné via la fonction RPC
        log.debug('Loading accounts for project:', { projectId });

        const projectResult = await getProjectWithAccounts(projectId);
        if (projectResult.success && projectResult.data) {
          setSelectedProjectName(projectResult.data.name);
          // Filtrer seulement les comptes connectés
          accounts = projectResult.data.accounts.filter((acc: any) => acc.connected);
          log.debug('Found connected accounts in project', {
            count: accounts.length,
            projectName: projectResult.data.name
          });
        } else {
          log.warn('Failed to load project accounts');
          setSelectedProjectName(null);
        }
      } else {
        // Charger TOUS les comptes connectés de l'utilisateur (tous projets confondus)
        setSelectedProjectName(null);

        // IMPORTANT: Utiliser le cache auth pour éviter les appels redondants
        const user = await getCachedUser();

        if (!user) {
          log.error('User not authenticated');
          accounts = [];
        } else {
          const { data: allAccounts } = await supabase
            .from('social_connections')
            .select('*')
            .eq('user_id', user.id) // FILTRER PAR USER_ID
            .eq('connected', true);

          accounts = allAccounts || [];
        }
        log.debug('Found connected accounts across all projects', { count: accounts.length });
      }

      if (!accounts || accounts.length === 0) {
        log.info('No connected accounts found');
        setStats({
          totalEngagement: 0,
          totalReach: 0,
          totalFollowers: 0,
          engagementRate: 0,
          connectedAccounts: 0,
          totalMedia: 0,
          engagementChange: 0,
          reachChange: 0,
          followersChange: 0,
          engagementRateChange: 0,
        });
        setConnectedAccounts([]);
        setPlatformDistribution([]);
        setEngagementData([]);
        setRecentPosts([]);
        setLoading(false);
        return;
      }

      setConnectedAccounts(accounts);

      // Calculer la distribution par plateforme
      const distribution: { [key: string]: number } = {};
      accounts.forEach((acc: any) => {
        distribution[acc.platform] = (distribution[acc.platform] || 0) + 1;
      });

      const total = accounts.length;
      const platformData = Object.entries(distribution).map(([name, count]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value: Math.round((count as number / total) * 100),
        color: name === 'instagram' ? '#E1306C' : name === 'facebook' ? '#1877F2' : '#d4af37',
      }));

      setPlatformDistribution(platformData);

      // Fetch real analytics data - PARALLÉLISÉ pour performance
      const instagramAnalytics = new InstagramAnalytics();
      const facebookAnalytics = new FacebookAnalytics();

      // Fonction helper pour récupérer les analytics d'un compte Instagram
      async function fetchInstagramAnalytics(account: any) {
        const igUserId = account.profile_data?.id || 'me';

        // Exécuter les 3 requêtes en parallèle pour chaque compte
        const [insights, media, dailyInsights] = await Promise.all([
          instagramAnalytics.getAccountInsights(account.access_token, igUserId),
          instagramAnalytics.getRecentMediaMetrics(account.access_token, igUserId, 15),
          instagramAnalytics.getDailyInsights(account.access_token, igUserId, rangeDays * 2),
        ]);

        return { platform: 'instagram', account, insights, media, dailyInsights };
      }

      // Fonction helper pour récupérer les analytics d'un compte Facebook
      async function fetchFacebookAnalytics(account: any) {
        const pageId = account.profile_data?.id;

        // Exécuter les 3 requêtes en parallèle pour chaque compte
        const [insights, posts, dailyInsights] = await Promise.all([
          facebookAnalytics.getPageInsights(account.access_token, pageId),
          facebookAnalytics.getRecentPostMetrics(account.access_token, pageId, 15),
          facebookAnalytics.getDailyInsights(account.access_token, pageId, rangeDays * 2),
        ]);

        return { platform: 'facebook', account, insights, posts, dailyInsights };
      }

      // Lancer toutes les requêtes en parallèle
      log.info('Fetching analytics for all accounts in parallel...', { accountCount: accounts.length });

      const analyticsPromises = accounts.map((account: any) => {
        if (account.platform === 'instagram') {
          return fetchInstagramAnalytics(account).catch(err => {
            log.error('Instagram analytics failed', { username: account.username, error: err });
            return null;
          });
        } else if (account.platform === 'facebook') {
          return fetchFacebookAnalytics(account).catch(err => {
            log.error('Facebook analytics failed', { username: account.username, error: err });
            return null;
          });
        }
        return Promise.resolve(null);
      });

      const analyticsResults = await Promise.all(analyticsPromises);

      // Agréger les résultats
      let totalFollowers = 0;
      let totalReach = 0;
      let totalImpressions = 0;
      let totalEngagement = 0;
      let previousFollowers = 0;
      let previousReach = 0;
      let previousEngagement = 0;

      const dailyEngagementMap: { [date: string]: { likes: number; reach: number; impressions: number } } = {};
      const allPosts: SocialMediaPost[] = [];

      for (const result of analyticsResults) {
        if (!result) continue;

        if (result.platform === 'instagram') {
          const { insights, media, dailyInsights } = result;

          if (insights) {
            log.debug('Instagram data received', { insights });
            totalFollowers += insights.followerCount;
            totalReach += insights.reach;
            totalImpressions += insights.impressions;
          }

          if (media && media.length > 0) {
            const engagementCount = media.reduce((sum: number, m: any) =>
              sum + m.likeCount + m.commentsCount + (m.savedCount || 0), 0
            );
            totalEngagement += engagementCount;

            media.forEach((m: any) => {
              allPosts.push({
                id: m.id,
                platform: 'instagram',
                type: m.mediaType === 'VIDEO' ? 'video' : m.mediaType === 'CAROUSEL_ALBUM' ? 'carousel' : 'image',
                caption: m.caption || '',
                mediaUrl: m.mediaUrl,
                timestamp: m.timestamp,
                likes: m.likeCount,
                comments: m.commentsCount,
                reach: m.reach,
                permalink: m.permalink,
              });

              const postDate = m.timestamp.split('T')[0];
              if (!dailyEngagementMap[postDate]) {
                dailyEngagementMap[postDate] = { likes: 0, reach: 0, impressions: 0 };
              }
              dailyEngagementMap[postDate].likes += m.likeCount + m.commentsCount;
              dailyEngagementMap[postDate].reach += m.reach || 0;
              dailyEngagementMap[postDate].impressions += m.impressions || 0;
            });
          }

          if (dailyInsights && dailyInsights.length >= rangeDays) {
            const currentPeriod = dailyInsights.slice(-rangeDays);
            const previousPeriod = dailyInsights.slice(-rangeDays * 2, -rangeDays);

            currentPeriod.forEach((d: any) => {
              const dateStr = d.date;
              if (!dailyEngagementMap[dateStr]) {
                dailyEngagementMap[dateStr] = { likes: 0, reach: 0, impressions: 0 };
              }
              dailyEngagementMap[dateStr].reach += d.reach;
              dailyEngagementMap[dateStr].impressions += d.impressions;
            });

            if (previousPeriod.length > 0) {
              previousReach += previousPeriod.reduce((sum: number, d: any) => sum + d.reach, 0);
            }
          }
        } else if (result.platform === 'facebook') {
          const { insights, posts, dailyInsights } = result;

          if (insights) {
            log.debug('Facebook data received', { insights });
            totalFollowers += insights.fanCount;
            totalReach += insights.reach;
            totalImpressions += insights.impressions;
            totalEngagement += insights.postEngagements;
          }

          if (posts && posts.length > 0) {
            posts.forEach((p: any) => {
              allPosts.push({
                id: p.id,
                platform: 'facebook',
                type: p.fullPicture ? 'image' : 'status',
                caption: p.message || '',
                mediaUrl: p.fullPicture,
                timestamp: p.createdTime,
                likes: p.reactions,
                comments: p.comments,
                shares: p.shares,
                reach: p.reach,
                permalink: p.permalink,
              });

              const postDate = p.createdTime.split('T')[0];
              if (!dailyEngagementMap[postDate]) {
                dailyEngagementMap[postDate] = { likes: 0, reach: 0, impressions: 0 };
              }
              dailyEngagementMap[postDate].likes += p.reactions + p.comments + p.shares;
              dailyEngagementMap[postDate].reach += p.reach || 0;
              dailyEngagementMap[postDate].impressions += p.impressions || 0;
            });
          }

          if (dailyInsights && dailyInsights.length >= rangeDays) {
            const currentPeriod = dailyInsights.slice(-rangeDays);
            const previousPeriod = dailyInsights.slice(-rangeDays * 2, -rangeDays);

            currentPeriod.forEach((d: any) => {
              const dateStr = d.date;
              if (!dailyEngagementMap[dateStr]) {
                dailyEngagementMap[dateStr] = { likes: 0, reach: 0, impressions: 0 };
              }
              dailyEngagementMap[dateStr].reach += d.reach;
              dailyEngagementMap[dateStr].impressions += d.impressions;
              dailyEngagementMap[dateStr].likes += d.engagement;
            });

            if (previousPeriod.length > 0) {
              previousReach += previousPeriod.reduce((sum: number, d: any) => sum + d.reach, 0);
              previousEngagement += previousPeriod.reduce((sum: number, d: any) => sum + d.engagement, 0);
            }
          }
        }
      }

      log.info('All analytics fetched in parallel', { accountCount: accounts.length });

      // Trier les posts par date et prendre les 10 plus récents
      allPosts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      setRecentPosts(allPosts.slice(0, 10));

      // Créer les données du graphique d'engagement pour la période sélectionnée
      const dayNames = [
        t('dashboard.pages.dashboard.days.sun'),
        t('dashboard.pages.dashboard.days.mon'),
        t('dashboard.pages.dashboard.days.tue'),
        t('dashboard.pages.dashboard.days.wed'),
        t('dashboard.pages.dashboard.days.thu'),
        t('dashboard.pages.dashboard.days.fri'),
        t('dashboard.pages.dashboard.days.sat'),
      ];

      const periodData: EngagementDataPoint[] = [];
      for (let i = rangeDays - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const dayData = dailyEngagementMap[dateStr] || { likes: 0, reach: 0, impressions: 0 };

        // Utiliser le nom du jour pour les courtes périodes, la date pour les longues
        const displayName = rangeDays <= 7
          ? dayNames[date.getDay()]
          : date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });

        periodData.push({
          name: displayName,
          date: dateStr,
          likes: dayData.likes,
          reach: dayData.reach,
          impressions: dayData.impressions,
        });
      }
      setEngagementData(periodData);

      // Calculate engagement rate
      const engagementRate = totalFollowers > 0
        ? (totalEngagement / totalFollowers) * 100
        : 0;

      // Calculer les pourcentages de croissance
      const calcChange = (current: number, previous: number): number => {
        if (previous === 0) return current > 0 ? 100 : 0;
        return parseFloat((((current - previous) / previous) * 100).toFixed(1));
      };

      const currentReach = periodData.reduce((sum, d) => sum + d.reach, 0);
      const currentEngagement = periodData.reduce((sum, d) => sum + d.likes, 0);

      const engagementChange = calcChange(currentEngagement, previousEngagement);
      const reachChange = calcChange(currentReach, previousReach);
      // Pour les followers, on n'a pas de données historiques faciles, donc estimation basée sur le reach
      const followersChange = reachChange > 0 ? parseFloat((reachChange * 0.3).toFixed(1)) : 0;

      // Le taux d'engagement change est basé sur la différence de ratio
      const previousEngagementRate = previousFollowers > 0 ? (previousEngagement / previousFollowers) * 100 : 0;
      const engagementRateChange = engagementRate - previousEngagementRate;

      log.info('Total stats calculated', {
        totalFollowers,
        totalReach,
        totalImpressions,
        totalEngagement,
        engagementRate,
        engagementChange,
        reachChange,
        followersChange,
        rangeDays,
      });

      // Charger les médias uploadés localement
      const mediaService = new MediaService();
      const media = await mediaService.getAllMedia();
      setRecentMedia(media.slice(0, 5));

      // Set real statistics
      setStats({
        totalEngagement,
        totalReach,
        totalFollowers,
        engagementRate: parseFloat(engagementRate.toFixed(2)),
        connectedAccounts: accounts.length,
        totalMedia: media.length + allPosts.length,
        engagementChange,
        reachChange,
        followersChange,
        engagementRateChange: parseFloat(engagementRateChange.toFixed(1)),
      });

    } catch (err) {
      log.error('Error loading dashboard data', err as Error);
    } finally {
      setLoading(false);
    }
  }

  // Fonction pour formater les nombres
  function formatNumber(num: number): string {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
  }

  // Fonction pour formater les pourcentages de croissance
  const formatChange = (value: number): string => {
    const prefix = value >= 0 ? '+' : '';
    return `${prefix}${value.toFixed(1)}%`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-gold" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 pb-20 lg:pb-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 relative"
        style={{ zIndex: 50 }}
      >
        {/* Titre et sélecteur de projet */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1
              className="mb-2 text-3xl font-bold"
              style={{ color: 'var(--text-heading)' }}
            >
              {t('dashboard.pages.dashboard.title')}
            </h1>
            <p
              className="text-sm sm:text-base"
              style={{ color: 'var(--text-secondary)' }}
            >
              {stats.connectedAccounts} {t('dashboard.pages.dashboard.accounts_connected')} · {stats.totalMedia} {t('dashboard.pages.dashboard.media_count')}
            </p>
          </div>
        </div>

        {/* Sélecteur de projet */}
        <Card
          className="p-4 relative"
          style={{
            backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
            borderColor: 'var(--border-primary)',
            backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
            zIndex: 100,
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-gold" />
              <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                Statistiques du projet :
              </span>
            </div>
            <div className="flex-1 max-w-md">
              <ProjectSelector
                selectedProjectId={selectedProjectId}
                onSelectProject={handleProjectChange}
                showAllOption={true}
                allOptionLabel="Tous les projets"
              />
            </div>
            {selectedProjectName && (
              <div
                className="text-sm px-3 py-1 rounded-full"
                style={{
                  backgroundColor: 'var(--accent-primary-alpha)',
                  color: 'var(--accent-primary)',
                }}
              >
                {connectedAccounts.length} compte{connectedAccounts.length > 1 ? 's' : ''} synchronisé{connectedAccounts.length > 1 ? 's' : ''}
              </div>
            )}
          </div>
        </Card>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          title={t('dashboard.pages.dashboard.stats.total_engagement')}
          value={formatNumber(stats.totalEngagement)}
          change={formatChange(stats.engagementChange)}
          icon={Heart}
          trend={stats.engagementChange >= 0 ? "up" : "down"}
          theme={theme}
        />
        <StatCard
          title={t('dashboard.pages.dashboard.stats.total_reach')}
          value={formatNumber(stats.totalReach)}
          change={formatChange(stats.reachChange)}
          icon={Eye}
          trend={stats.reachChange >= 0 ? "up" : "down"}
          theme={theme}
        />
        <StatCard
          title={t('dashboard.pages.dashboard.stats.total_followers')}
          value={formatNumber(stats.totalFollowers)}
          change={formatChange(stats.followersChange)}
          icon={Users}
          trend={stats.followersChange >= 0 ? "up" : "down"}
          theme={theme}
        />
        <StatCard
          title={t('dashboard.pages.dashboard.stats.engagement_rate')}
          value={stats.engagementRate.toFixed(1) + "%"}
          change={formatChange(stats.engagementRateChange)}
          icon={TrendingUp}
          trend={stats.engagementRateChange >= 0 ? "up" : "down"}
          theme={theme}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Engagement Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card
            className="p-4 sm:p-6"
            style={{
              backgroundColor: theme === 'light'
                ? 'var(--bg-tertiary)'
                : 'var(--bg-secondary)',
              borderColor: 'var(--border-primary)',
              backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
            }}
          >
            {/* Titre et sélecteur de période */}
            <div className="flex flex-col gap-4 mb-4 sm:mb-6">
              <h3
                className="text-xl font-semibold"
                style={{ color: 'var(--text-heading)' }}
              >
                {t('dashboard.pages.dashboard.charts.engagement_title')}
              </h3>
              <PeriodSelector
                selectedPeriod={engagementPeriod}
                onPeriodChange={handlePeriodChange}
                customRange={customRange}
                validationError={periodError}
              />
            </div>
            {engagementData.length > 0 && engagementData.some(d => d.likes > 0 || d.reach > 0) ? (
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={engagementData}>
                  <defs>
                    <linearGradient id="colorLikes" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FFC327" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#FFC327" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-primary)" opacity={0.3} />
                  <XAxis dataKey="name" stroke="var(--text-secondary)" style={{ fontSize: '12px' }} />
                  <YAxis stroke="var(--text-secondary)" style={{ fontSize: '12px' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme === 'light' ? '#ffffff' : '#1a1a1a',
                      border: '1px solid var(--border-primary)',
                      borderRadius: '0.5rem',
                      color: theme === 'light' ? '#1a1a1a' : '#ffffff',
                    }}
                    itemStyle={{
                      color: theme === 'light' ? '#1a1a1a' : '#ffffff',
                    }}
                    labelStyle={{
                      color: theme === 'light' ? '#1a1a1a' : '#ffffff',
                    }}
                    formatter={(value: number, name: string) => {
                      const label = name === 'likes' ? 'Engagement' : name === 'reach' ? 'Portée' : 'Impressions';
                      return [formatNumber(value), label];
                    }}
                  />
                  <Area type="monotone" dataKey="likes" name="Engagement" stroke="#FFC327" fillOpacity={1} fill="url(#colorLikes)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div
                className="flex items-center justify-center h-[250px]"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t('dashboard.pages.dashboard.charts.no_data')}
              </div>
            )}
          </Card>
        </motion.div>

        {/* Platform Distribution */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card
            className="p-4 sm:p-6"
            style={{
              backgroundColor: theme === 'light'
                ? 'var(--bg-tertiary)'
                : 'var(--bg-secondary)',
              borderColor: 'var(--border-primary)',
              backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
            }}
          >
            <h3
              className="mb-4 sm:mb-6 text-xl font-semibold"
              style={{ color: 'var(--text-heading)' }}
            >
              {t('dashboard.pages.dashboard.charts.platform_distribution')}
            </h3>
            {platformDistribution.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={platformDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {platformDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: theme === 'light' ? '#ffffff' : '#1a1a1a',
                        border: '1px solid var(--border-primary)',
                        borderRadius: '0.5rem',
                        color: theme === 'light' ? '#1a1a1a' : '#ffffff',
                      }}
                      itemStyle={{
                        color: theme === 'light' ? '#1a1a1a' : '#ffffff',
                      }}
                      labelStyle={{
                        color: theme === 'light' ? '#1a1a1a' : '#ffffff',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-2 gap-3 mt-6">
                  {platformDistribution.map((platform) => (
                    <div key={platform.name} className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: platform.color }}
                      />
                      <span
                        className="text-sm"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {platform.name}
                      </span>
                      <span
                        className="text-sm ml-auto font-medium"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {platform.value}%
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div
                className="flex items-center justify-center h-[250px]"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t('dashboard.pages.dashboard.charts.no_platform')}
              </div>
            )}
          </Card>
        </motion.div>
      </div>

      {/* Realtime Activity Widget */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
      >
        <RealtimeWidget events={recentEvents} isLoading={isLoadingEvents} maxEvents={5} />
      </motion.div>

      {/* Recent Posts from Social Networks */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card
          className="p-4 sm:p-6"
          style={{
            backgroundColor: theme === 'light'
              ? 'var(--bg-tertiary)'
              : 'var(--bg-secondary)',
            borderColor: 'var(--border-primary)',
            backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
          }}
        >
          <h3
            className="mb-4 sm:mb-6 text-xl font-semibold"
            style={{ color: 'var(--text-heading)' }}
          >
            {t('dashboard.pages.dashboard.recent_media.title')}
          </h3>
          {recentPosts.length > 0 ? (
            <div className="space-y-3 sm:space-y-4">
              {recentPosts.map((post) => (
                <a
                  key={post.id}
                  href={post.permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg transition-all cursor-pointer group hover:scale-[1.01]"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid transparent',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = post.platform === 'instagram' ? '#E1306C' : '#1877F2';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'transparent';
                  }}
                >
                  {/* Thumbnail */}
                  <div
                    className="w-12 h-12 sm:w-16 sm:h-16 rounded-lg overflow-hidden flex-shrink-0 relative"
                    style={{ backgroundColor: 'var(--accent-primary-alpha)' }}
                  >
                    {post.mediaUrl ? (
                      <img
                        src={post.mediaUrl}
                        alt={post.caption.slice(0, 50)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        {post.platform === 'instagram' ? (
                          <Instagram className="w-6 h-6" style={{ color: '#E1306C' }} />
                        ) : (
                          <Facebook className="w-6 h-6" style={{ color: '#1877F2' }} />
                        )}
                      </div>
                    )}
                    {/* Platform badge */}
                    <div
                      className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center"
                      style={{
                        backgroundColor: post.platform === 'instagram' ? '#E1306C' : '#1877F2',
                      }}
                    >
                      {post.platform === 'instagram' ? (
                        <Instagram className="w-3 h-3 text-white" />
                      ) : (
                        <Facebook className="w-3 h-3 text-white" />
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p
                      className="text-sm line-clamp-2"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {post.caption || (post.platform === 'instagram' ? 'Post Instagram' : 'Post Facebook')}
                    </p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        <Heart className="w-3 h-3" />
                        {formatNumber(post.likes)}
                      </span>
                      <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        <MessageCircle className="w-3 h-3" />
                        {formatNumber(post.comments)}
                      </span>
                      {post.shares !== undefined && post.shares > 0 && (
                        <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                          <Share2 className="w-3 h-3" />
                          {formatNumber(post.shares)}
                        </span>
                      )}
                      {post.reach !== undefined && post.reach > 0 && (
                        <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                          <Eye className="w-3 h-3" />
                          {formatNumber(post.reach)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Date */}
                  <div className="hidden sm:flex flex-col items-end gap-1">
                    <span
                      className="text-xs"
                      style={{ color: 'var(--text-tertiary)' }}
                    >
                      {new Date(post.timestamp).toLocaleDateString('fr-FR')}
                    </span>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: post.platform === 'instagram' ? 'rgba(225, 48, 108, 0.1)' : 'rgba(24, 119, 242, 0.1)',
                        color: post.platform === 'instagram' ? '#E1306C' : '#1877F2',
                      }}
                    >
                      {post.platform === 'instagram' ? 'Instagram' : 'Facebook'}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          ) : (
            <div
              className="flex flex-col items-center justify-center py-12"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Share2 className="w-12 h-12 mb-3 opacity-50" />
              <p>{t('dashboard.pages.dashboard.recent_media.no_media')}</p>
              <p className="text-sm">{t('dashboard.pages.dashboard.recent_media.upload_first')}</p>
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  );
}

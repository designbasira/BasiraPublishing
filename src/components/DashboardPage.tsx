import { motion } from "motion/react";
import { Card } from "./ui/card";
import { TrendingUp, Users, Heart, Eye, MessageCircle, Share2, ArrowUpRight, ArrowDownRight, Loader2, Instagram, Facebook, FolderOpen } from "lucide-react";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "../contexts/ThemeContext";
import { supabase } from "../lib/supabase";
import { MediaService } from "../services/MediaService";
import { InstagramAnalytics } from "../services/analytics/InstagramAnalytics";
import { FacebookAnalytics } from "../services/analytics/FacebookAnalytics";
import { ProjectSelector } from "./ProjectSelector";
import { getProjectWithAccounts } from "../api/projectsApi";

interface DashboardStats {
  totalEngagement: number;
  totalReach: number;
  totalFollowers: number;
  engagementRate: number;
  connectedAccounts: number;
  totalMedia: number;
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
  });
  const [connectedAccounts, setConnectedAccounts] = useState<any[]>([]);
  const [recentMedia, setRecentMedia] = useState<any[]>([]);
  const [platformDistribution, setPlatformDistribution] = useState<any[]>([]);

  // Charger les données quand le projet sélectionné change
  useEffect(() => {
    loadDashboardData(selectedProjectId);
  }, [selectedProjectId]);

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

  async function loadDashboardData(projectId: string | null) {
    setLoading(true);
    try {
      console.log('[Dashboard] Loading real data from connected accounts...', { projectId });

      let accounts: any[] = [];

      if (projectId) {
        // Charger les comptes du projet sélectionné via la fonction RPC
        console.log('[Dashboard] Loading accounts for project:', projectId);

        const projectResult = await getProjectWithAccounts(projectId);
        if (projectResult.success && projectResult.data) {
          setSelectedProjectName(projectResult.data.name);
          // Filtrer seulement les comptes connectés
          accounts = projectResult.data.accounts.filter((acc: any) => acc.connected);
          console.log(`[Dashboard] Found ${accounts.length} connected account(s) in project "${projectResult.data.name}"`);
        } else {
          console.log('[Dashboard] Failed to load project accounts');
          setSelectedProjectName(null);
        }
      } else {
        // Charger TOUS les comptes connectés (tous projets confondus)
        setSelectedProjectName(null);
        const { data: allAccounts } = await supabase
          .from('social_connections')
          .select('*')
          .eq('connected', true);

        accounts = allAccounts || [];
        console.log(`[Dashboard] Found ${accounts.length} connected account(s) across all projects`);
      }

      if (!accounts || accounts.length === 0) {
        console.log('[Dashboard] No connected accounts found');
        setStats({
          totalEngagement: 0,
          totalReach: 0,
          totalFollowers: 0,
          engagementRate: 0,
          connectedAccounts: 0,
          totalMedia: 0,
        });
        setConnectedAccounts([]);
        setPlatformDistribution([]);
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

      // Fetch real analytics data
      const instagramAnalytics = new InstagramAnalytics();
      const facebookAnalytics = new FacebookAnalytics();

      let totalFollowers = 0;
      let totalReach = 0;
      let totalImpressions = 0;
      let totalEngagement = 0;
      let accountsWithData = 0;

      for (const account of accounts) {
        console.log(`[Dashboard] Fetching analytics for ${account.platform}: ${account.username}`);

        if (account.platform === 'instagram') {
          const igUserId = account.profile_data?.id || 'me';
          const insights = await instagramAnalytics.getAccountInsights(
            account.access_token,
            igUserId
          );

          if (insights) {
            console.log(`[Dashboard] Instagram data:`, insights);
            totalFollowers += insights.followerCount;
            totalReach += insights.reach;
            totalImpressions += insights.impressions;
            accountsWithData++;

            // Get media for engagement calculation
            const media = await instagramAnalytics.getRecentMediaMetrics(
              account.access_token,
              igUserId,
              10
            );

            const engagementCount = media.reduce((sum, m) =>
              sum + m.likeCount + m.commentsCount + (m.savedCount || 0), 0
            );
            totalEngagement += engagementCount;
          }
        } else if (account.platform === 'facebook') {
          const pageId = account.profile_data?.id;
          const insights = await facebookAnalytics.getPageInsights(account.access_token, pageId);

          if (insights) {
            console.log(`[Dashboard] Facebook data:`, insights);
            totalFollowers += insights.fanCount;
            totalReach += insights.reach;
            totalImpressions += insights.impressions;
            totalEngagement += insights.postEngagements;
            accountsWithData++;
          }
        }
      }

      // Calculate engagement rate
      const engagementRate = totalFollowers > 0
        ? (totalEngagement / totalFollowers) * 100
        : 0;

      console.log('[Dashboard] Total stats:', {
        totalFollowers,
        totalReach,
        totalImpressions,
        totalEngagement,
        engagementRate
      });

      // Charger les médias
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
        totalMedia: media.length,
      });

    } catch (err) {
      console.error('[Dashboard] Error loading data:', err);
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

  // Données pour le graphique d'engagement (simulées pour démonstration)
  const engagementData = [
    { name: t('dashboard.pages.dashboard.days.mon'), likes: 4000 },
    { name: t('dashboard.pages.dashboard.days.tue'), likes: 3000 },
    { name: t('dashboard.pages.dashboard.days.wed'), likes: 5000 },
    { name: t('dashboard.pages.dashboard.days.thu'), likes: 2780 },
    { name: t('dashboard.pages.dashboard.days.fri'), likes: 6890 },
    { name: t('dashboard.pages.dashboard.days.sat'), likes: 4390 },
    { name: t('dashboard.pages.dashboard.days.sun'), likes: 3490 },
  ];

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
          <div className="flex items-center gap-3">
            <select
              className="px-3 sm:px-4 py-2 rounded-lg border text-sm sm:text-base w-full sm:w-auto"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-primary)',
                color: 'var(--text-primary)',
              }}
            >
              <option>{t('dashboard.pages.dashboard.period_7days')}</option>
              <option>{t('dashboard.pages.dashboard.period_30days')}</option>
              <option>{t('dashboard.pages.dashboard.period_3months')}</option>
            </select>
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
          change="+12.5%"
          icon={Heart}
          trend="up"
          theme={theme}
        />
        <StatCard
          title={t('dashboard.pages.dashboard.stats.total_reach')}
          value={formatNumber(stats.totalReach)}
          change="+8.2%"
          icon={Eye}
          trend="up"
          theme={theme}
        />
        <StatCard
          title={t('dashboard.pages.dashboard.stats.total_followers')}
          value={formatNumber(stats.totalFollowers)}
          change="+23.1%"
          icon={Users}
          trend="up"
          theme={theme}
        />
        <StatCard
          title={t('dashboard.pages.dashboard.stats.engagement_rate')}
          value={stats.engagementRate.toFixed(1) + "%"}
          change="-2.3%"
          icon={TrendingUp}
          trend="down"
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
            <h3
              className="mb-4 sm:mb-6 text-xl font-semibold"
              style={{ color: 'var(--text-heading)' }}
            >
              {t('dashboard.pages.dashboard.charts.engagement_7days')}
            </h3>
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
                />
                <Area type="monotone" dataKey="likes" stroke="#FFC327" fillOpacity={1} fill="url(#colorLikes)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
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

      {/* Recent Media */}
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
          {recentMedia.length > 0 ? (
            <div className="space-y-3 sm:space-y-4">
              {recentMedia.map((media) => (
                <div
                  key={media.id}
                  className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg transition-all cursor-pointer group"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--accent-secondary)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'transparent';
                  }}
                >
                  <div
                    className="w-12 h-12 sm:w-16 sm:h-16 rounded-lg overflow-hidden flex-shrink-0"
                    style={{ backgroundColor: 'var(--accent-primary-alpha)' }}
                  >
                    {media.type === 'video' ? (
                      <video
                        src={media.url}
                        className="w-full h-full object-cover"
                        muted
                      />
                    ) : (
                      <img
                        src={media.url}
                        alt={media.name}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4
                      className="truncate font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {media.name}
                    </h4>
                    <p
                      className="text-sm"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {media.type === 'video' ? t('dashboard.pages.dashboard.recent_media.video') : t('dashboard.pages.dashboard.recent_media.image')} · {media.size}
                    </p>
                  </div>
                  <div className="hidden sm:flex items-center gap-2">
                    <span
                      className="text-xs"
                      style={{ color: 'var(--text-tertiary)' }}
                    >
                      {new Date(media.created_at).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                </div>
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

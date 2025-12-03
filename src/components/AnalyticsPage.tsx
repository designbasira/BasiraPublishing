import { motion } from "motion/react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { TrendingUp, TrendingDown, Download, RefreshCw, Users, Eye, Heart, BarChart3, Loader2 } from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts";
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { InstagramAnalytics } from "../services/analytics/InstagramAnalytics";
import { FacebookAnalytics } from "../services/analytics/FacebookAnalytics";
import { YouTubeAnalytics } from "../services/analytics/YouTubeAnalytics";
import { useTranslation } from "react-i18next";
import { useTheme } from "../contexts/ThemeContext";
import { ProjectSelector } from "./ProjectSelector";
import { getProjectWithAccounts } from "../api/projectsApi";
import { createModuleLogger } from "../utils/logger";

const log = createModuleLogger('AnalyticsPage');

interface ConnectedAccount {
  id: string;
  platform: string;
  username: string;
  access_token: string;
  connected: boolean;
  profile_data?: any;
}

interface KPIData {
  followers: number;
  engagement: number;
  reach: number;
  impressions: number;
  // Données de croissance (comparaison période précédente)
  followersChange: number;
  engagementChange: number;
  reachChange: number;
  impressionsChange: number;
}

interface PostMetric {
  id: string;
  title: string;
  platform: string;
  likes: number;
  comments: number;
  shares: number;
  engagement: number;
  permalink: string;
  timestamp: string;
}

interface AccountAnalytics {
  platform: string;
  username: string;
  followers: number;
  engagement: number;
  reach: number;
  impressions: number;
  postsCount: number;
  topPost?: PostMetric;
}

export function AnalyticsPage() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [connectedAccounts, setConnectedAccounts] = useState<ConnectedAccount[]>([]);
  const [accountsAnalytics, setAccountsAnalytics] = useState<AccountAnalytics[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [kpiData, setKpiData] = useState<KPIData>({
    followers: 0,
    engagement: 0,
    reach: 0,
    impressions: 0,
    followersChange: 0,
    engagementChange: 0,
    reachChange: 0,
    impressionsChange: 0,
  });
  const [performanceData, setPerformanceData] = useState<any[]>([]);
  const [topPosts, setTopPosts] = useState<PostMetric[]>([]);
  const [engagementData, setEngagementData] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadAnalyticsData(selectedProjectId);
  }, [selectedProjectId]);

  // Fonction pour rafraîchir les données
  async function handleRefresh() {
    setRefreshing(true);
    await loadAnalyticsData(selectedProjectId);
    setRefreshing(false);
  }

  // Fonction pour exporter les données en CSV
  function handleExport() {
    try {
      log.info('Exporting analytics data');

      // Préparer les données KPI
      const kpiRows = [
        ['Métrique', 'Valeur', 'Variation (%)'],
        ['Abonnés', kpiData.followers.toString(), `${kpiData.followersChange}%`],
        ['Engagement', `${kpiData.engagement}%`, `${kpiData.engagementChange}%`],
        ['Portée', kpiData.reach.toString(), `${kpiData.reachChange}%`],
        ['Impressions', kpiData.impressions.toString(), `${kpiData.impressionsChange}%`],
      ];

      // Préparer les données par compte
      const accountRows = [
        [''],
        ['Statistiques par compte'],
        ['Plateforme', 'Nom d\'utilisateur', 'Abonnés', 'Engagement (%)', 'Portée', 'Publications'],
        ...accountsAnalytics.map(acc => [
          acc.platform,
          acc.username,
          acc.followers.toString(),
          acc.engagement.toFixed(2),
          acc.reach.toString(),
          acc.postsCount.toString(),
        ]),
      ];

      // Préparer les données des top posts
      const postRows = [
        [''],
        ['Top Publications'],
        ['Titre', 'Plateforme', 'Likes', 'Commentaires', 'Partages', 'Engagement (%)'],
        ...topPosts.map(post => [
          post.title,
          post.platform,
          post.likes.toString(),
          post.comments.toString(),
          post.shares.toString(),
          post.engagement.toFixed(2),
        ]),
      ];

      // Combiner toutes les données
      const allRows = [...kpiRows, ...accountRows, ...postRows];

      // Convertir en CSV
      const csvContent = allRows.map(row =>
        row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',')
      ).join('\n');

      // Créer le fichier et télécharger
      const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `analytics_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      log.info('Export completed successfully');
    } catch (err) {
      log.error('Error exporting data', err);
      alert(t('dashboard.pages.analytics.export_error') || 'Erreur lors de l\'export');
    }
  }

  async function loadAnalyticsData(projectId?: string | null) {
    setLoading(true);
    try {
      let accounts: ConnectedAccount[] = [];

      // Si un projet est sélectionné, charger uniquement ses comptes
      if (projectId) {
        log.info('Loading accounts for project', { projectId });
        const result = await getProjectWithAccounts(projectId);
        if (result.success && result.data) {
          accounts = result.data.accounts.map(acc => ({
            id: acc.id,
            platform: acc.platform,
            username: acc.username,
            access_token: acc.access_token,
            connected: acc.connected,
            profile_data: acc.profile_data,
          }));
        }
      } else {
        // Sinon, charger tous les comptes connectés de l'utilisateur
        log.info('Loading all connected accounts');

        // IMPORTANT: Récupérer l'utilisateur connecté pour filtrer ses comptes uniquement
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
          log.error('User not authenticated');
          setLoading(false);
          return;
        }

        const { data, error } = await supabase
          .from('social_connections')
          .select('*')
          .eq('user_id', user.id) // FILTRER PAR USER_ID
          .eq('connected', true);

        if (error) {
          log.error('Error fetching accounts', error);
          setLoading(false);
          return;
        }
        accounts = data || [];
      }

      if (accounts.length === 0) {
        log.info('No connected accounts found', { projectId });
        setConnectedAccounts([]);
        setLoading(false);
        return;
      }

      log.info('Found accounts', { count: accounts.length, projectId });
      setConnectedAccounts(accounts);

      // Fetch analytics for each platform
      const instagramAnalytics = new InstagramAnalytics();
      const facebookAnalytics = new FacebookAnalytics();
      const youtubeAnalytics = new YouTubeAnalytics();

      let totalFollowers = 0;
      let totalReach = 0;
      let totalImpressions = 0;
      let totalEngagement = 0;
      let platformCount = 0;

      // Pour calculer la croissance (période précédente)
      let previousReach = 0;
      let previousImpressions = 0;
      let previousEngagement = 0;

      const allPosts: PostMetric[] = [];
      const platformInsights: any[] = [];
      const dailyMetrics: { [date: string]: any } = {};
      const accountsAnalyticsData: AccountAnalytics[] = [];

      for (const account of accounts) {
        log.debug('Fetching data for account', { platform: account.platform, username: account.username });

        const accountAnalytics: AccountAnalytics = {
          platform: account.platform,
          username: account.username,
          followers: 0,
          engagement: 0,
          reach: 0,
          impressions: 0,
          postsCount: 0,
        };

        if (account.platform === 'instagram') {
          // Instagram user ID is in profile_data or we can fetch it with 'me'
          const igUserId = account.profile_data?.id || 'me';

          const insights = await instagramAnalytics.getAccountInsights(
            account.access_token,
            igUserId
          );

          if (insights) {
            accountAnalytics.followers = insights.followerCount;
            accountAnalytics.reach = insights.reach;
            accountAnalytics.impressions = insights.impressions;
            accountAnalytics.postsCount = insights.mediaCount;

            totalFollowers += insights.followerCount;
            totalReach += insights.reach;
            totalImpressions += insights.impressions;
            platformCount++;

            platformInsights.push({
              platform: 'Instagram',
              engagement: insights.reach > 0 ? ((insights.impressions / insights.reach) * 100) : 0,
              reach: insights.reach,
              growth: insights.followerCount,
            });
          }

          // Get recent posts
          const media = await instagramAnalytics.getRecentMediaMetrics(
            account.access_token,
            igUserId,
            10
          );

          const accountPosts: PostMetric[] = [];

          media.forEach((m) => {
            const postMetric: PostMetric = {
              id: m.id,
              title: m.caption.substring(0, 50) + (m.caption.length > 50 ? '...' : ''),
              platform: 'Instagram',
              likes: m.likeCount,
              comments: m.commentsCount,
              shares: m.savedCount || 0,
              engagement: m.engagement,
              permalink: m.permalink,
              timestamp: m.timestamp,
            };
            allPosts.push(postMetric);
            accountPosts.push(postMetric);
          });

          // Find top post for this account
          if (accountPosts.length > 0) {
            accountAnalytics.topPost = accountPosts.reduce((top, post) =>
              (post.likes + post.comments + post.shares) > (top.likes + top.comments + top.shares) ? post : top
            );
            const totalEngagement = accountPosts.reduce((sum, p) => sum + p.likes + p.comments + p.shares, 0);
            accountAnalytics.engagement = accountAnalytics.followers > 0
              ? (totalEngagement / accountPosts.length / accountAnalytics.followers) * 100
              : 0;
          }

          // Get daily insights for last 60 days (30 current + 30 previous for comparison)
          const dailyInsights = await instagramAnalytics.getDailyInsights(
            account.access_token,
            igUserId,
            60
          );

          // Séparer la période actuelle (30 derniers jours) et précédente (30 jours avant)
          const currentPeriodIG = dailyInsights.slice(-30);
          const previousPeriodIG = dailyInsights.slice(-60, -30);

          currentPeriodIG.forEach((day) => {
            if (!dailyMetrics[day.date]) {
              dailyMetrics[day.date] = { date: day.date, instagram: 0, facebook: 0 };
            }
            dailyMetrics[day.date].instagram += day.impressions;
          });

          // Accumuler les données de la période précédente
          previousPeriodIG.forEach((day) => {
            previousReach += day.reach || 0;
            previousImpressions += day.impressions || 0;
          });

        } else if (account.platform === 'facebook') {
          // Try to get page ID from profile_data
          const pageId = account.profile_data?.id;

          const insights = await facebookAnalytics.getPageInsights(account.access_token, pageId);

          if (insights) {
            accountAnalytics.followers = insights.fanCount;
            accountAnalytics.reach = insights.reach;
            accountAnalytics.impressions = insights.impressions;

            totalFollowers += insights.fanCount;
            totalReach += insights.reach;
            totalImpressions += insights.impressions;
            platformCount++;

            platformInsights.push({
              platform: 'Facebook',
              engagement: insights.engagement,
              reach: insights.reach,
              growth: insights.fanCount,
            });
          }

          // Get recent posts
          const posts = await facebookAnalytics.getRecentPostMetrics(
            account.access_token,
            pageId,
            10
          );

          const accountPosts: PostMetric[] = [];

          posts.forEach((p) => {
            const postMetric: PostMetric = {
              id: p.id,
              title: p.message.substring(0, 50) + (p.message.length > 50 ? '...' : ''),
              platform: 'Facebook',
              likes: p.reactions,
              comments: p.comments,
              shares: p.shares,
              engagement: p.engagement,
              permalink: p.permalink,
              timestamp: p.createdTime,
            };
            allPosts.push(postMetric);
            accountPosts.push(postMetric);
          });

          accountAnalytics.postsCount = posts.length;

          // Find top post for this account
          if (accountPosts.length > 0) {
            accountAnalytics.topPost = accountPosts.reduce((top, post) =>
              (post.likes + post.comments + post.shares) > (top.likes + top.comments + top.shares) ? post : top
            );
            const totalEngagement = accountPosts.reduce((sum, p) => sum + p.likes + p.comments + p.shares, 0);
            accountAnalytics.engagement = accountAnalytics.followers > 0
              ? (totalEngagement / accountPosts.length / accountAnalytics.followers) * 100
              : 0;
          }

          // Get daily insights for last 60 days (30 current + 30 previous for comparison)
          const dailyInsights = await facebookAnalytics.getDailyInsights(
            account.access_token,
            pageId,
            60
          );

          // Séparer la période actuelle (30 derniers jours) et précédente (30 jours avant)
          const currentPeriodFB = dailyInsights.slice(-30);
          const previousPeriodFB = dailyInsights.slice(-60, -30);

          currentPeriodFB.forEach((day) => {
            if (!dailyMetrics[day.date]) {
              dailyMetrics[day.date] = { date: day.date, instagram: 0, facebook: 0 };
            }
            dailyMetrics[day.date].facebook += day.impressions;
          });

          // Accumuler les données de la période précédente
          previousPeriodFB.forEach((day) => {
            previousReach += day.reach || 0;
            previousImpressions += day.impressions || 0;
            previousEngagement += day.engagement || 0;
          });
        } else if (account.platform === 'youtube') {
          // YouTube Analytics
          const insights = await youtubeAnalytics.getChannelInsights(account.access_token);

          if (insights) {
            accountAnalytics.followers = insights.subscriberCount;
            accountAnalytics.reach = insights.viewCount; // Total views as reach
            accountAnalytics.impressions = insights.viewCount;
            accountAnalytics.postsCount = insights.videoCount;

            totalFollowers += insights.subscriberCount;
            totalReach += insights.viewCount;
            totalImpressions += insights.viewCount;
            platformCount++;

            platformInsights.push({
              platform: 'YouTube',
              engagement: 0, // Will be calculated from videos
              reach: insights.viewCount,
              growth: insights.subscriberCount,
            });

            // Get recent videos
            const videos = await youtubeAnalytics.getRecentVideoMetrics(
              account.access_token,
              10
            );

            const accountPosts: PostMetric[] = [];

            videos.forEach((v) => {
              const postMetric: PostMetric = {
                id: v.id,
                title: v.title.substring(0, 50) + (v.title.length > 50 ? '...' : ''),
                platform: 'YouTube',
                likes: v.likeCount,
                comments: v.commentCount,
                shares: 0, // YouTube doesn't provide shares in basic API
                engagement: v.engagement,
                permalink: v.permalink,
                timestamp: v.publishedAt,
              };
              allPosts.push(postMetric);
              accountPosts.push(postMetric);
            });

            // Find top post for this account
            if (accountPosts.length > 0) {
              accountAnalytics.topPost = accountPosts.reduce((top, post) =>
                (post.likes + post.comments) > (top.likes + top.comments) ? post : top
              );
              const totalEngagement = accountPosts.reduce((sum, p) => sum + p.likes + p.comments, 0);
              accountAnalytics.engagement = accountAnalytics.reach > 0
                ? (totalEngagement / accountAnalytics.reach) * 100
                : 0;

              // Update platform engagement in insights
              const ytInsight = platformInsights.find(p => p.platform === 'YouTube');
              if (ytInsight) {
                ytInsight.engagement = accountAnalytics.engagement;
              }
            }

            // Get daily insights if available (requires YouTube Analytics API scope)
            const dailyInsights = await youtubeAnalytics.getDailyInsights(
              account.access_token,
              insights.channelId,
              60
            );

            // Séparer la période actuelle (30 derniers jours) et précédente (30 jours avant)
            const currentPeriodYT = dailyInsights.slice(-30);
            const previousPeriodYT = dailyInsights.slice(-60, -30);

            currentPeriodYT.forEach((day) => {
              if (!dailyMetrics[day.date]) {
                dailyMetrics[day.date] = { date: day.date, instagram: 0, facebook: 0, youtube: 0 };
              }
              dailyMetrics[day.date].youtube = (dailyMetrics[day.date].youtube || 0) + day.views;
            });

            // Accumuler les données de la période précédente
            previousPeriodYT.forEach((day) => {
              previousReach += day.views || 0;
              previousImpressions += day.views || 0;
            });
          }
        }

        // Add account analytics to list
        accountsAnalyticsData.push(accountAnalytics);
      }

      // Calculate average engagement
      const avgEngagement = platformCount > 0
        ? (totalReach > 0 ? (totalImpressions / totalReach) * 100 : 0)
        : 0;

      // Fonction pour calculer le pourcentage de croissance
      const calcChange = (current: number, previous: number): number => {
        if (previous === 0) return current > 0 ? 100 : 0;
        return parseFloat((((current - previous) / previous) * 100).toFixed(1));
      };

      // Calculer les pourcentages de croissance
      const reachChange = calcChange(totalReach, previousReach);
      const impressionsChange = calcChange(totalImpressions, previousImpressions);
      // Pour les followers, on estime basé sur le taux de croissance du reach (pas de données historiques directes)
      const followersChange = reachChange > 0 ? parseFloat((reachChange * 0.3).toFixed(1)) : 0;
      // Pour l'engagement, on compare avec la période précédente
      const previousAvgEngagement = previousReach > 0 ? (previousImpressions / previousReach) * 100 : 0;
      const engagementChange = parseFloat((avgEngagement - previousAvgEngagement).toFixed(1));

      log.info('KPI data calculated with growth', {
        followers: totalFollowers,
        reach: totalReach,
        impressions: totalImpressions,
        engagement: avgEngagement,
        reachChange,
        impressionsChange,
        followersChange,
        engagementChange,
      });

      setKpiData({
        followers: totalFollowers,
        engagement: parseFloat(avgEngagement.toFixed(2)),
        reach: totalReach,
        impressions: totalImpressions,
        followersChange,
        engagementChange,
        reachChange,
        impressionsChange,
      });

      setEngagementData(platformInsights);
      setAccountsAnalytics(accountsAnalyticsData);

      // Sort and transform daily metrics
      const sortedDailyMetrics = Object.values(dailyMetrics)
        .sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .slice(-30); // Last 30 days

      // Transform to monthly data for the chart
      const monthlyData: { [month: string]: any } = {};
      sortedDailyMetrics.forEach((day: any) => {
        const date = new Date(day.date);
        const monthKey = date.toLocaleDateString('fr-FR', { month: 'short' });

        if (!monthlyData[monthKey]) {
          monthlyData[monthKey] = { month: monthKey, instagram: 0, facebook: 0, youtube: 0 };
        }

        monthlyData[monthKey].instagram += day.instagram || 0;
        monthlyData[monthKey].facebook += day.facebook || 0;
        monthlyData[monthKey].youtube += day.youtube || 0;
      });

      setPerformanceData(Object.values(monthlyData));

      // Sort posts by engagement and take top 10
      const sortedPosts = allPosts
        .sort((a, b) => (b.likes + b.comments + b.shares) - (a.likes + a.comments + a.shares))
        .slice(0, 10);

      setTopPosts(sortedPosts);

    } catch (err) {
      log.error('Error loading analytics', err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-8"
      >
        <div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-heading)' }}>
            {t('dashboard.pages.analytics.title')}
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            {t('dashboard.pages.analytics.subtitle')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <ProjectSelector
            selectedProjectId={selectedProjectId}
            onSelectProject={setSelectedProjectId}
            showAllOption={true}
            allOptionLabel={t('dashboard.pages.analytics.all_projects')}
          />
          <Button
            variant="outline"
            className="border-gold/30 hover:bg-gold/10"
            onClick={handleRefresh}
            disabled={refreshing || loading}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            {t('dashboard.pages.analytics.refresh_button')}
          </Button>
          <Button
            className="gold-gradient hover:gold-glow"
            onClick={handleExport}
            disabled={loading || accountsAnalytics.length === 0}
          >
            <Download className="w-4 h-4 mr-2" />
            {t('dashboard.pages.analytics.export_button')}
          </Button>
        </div>
      </motion.div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-gold" />
        </div>
      ) : connectedAccounts.length === 0 ? (
        <Card
          className="p-12 text-center"
          style={{
            backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
            borderColor: 'var(--border-primary)',
            backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
          }}
        >
          <p className="mb-4" style={{ color: 'var(--text-secondary)' }}>
            {t('dashboard.pages.analytics.no_accounts_title')}
          </p>
          <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
            {t('dashboard.pages.analytics.no_accounts_message')}
          </p>
        </Card>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card
                className="p-6"
                style={{
                  backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                  borderColor: 'var(--border-primary)',
                  backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    {t('dashboard.pages.analytics.kpis.total_followers')}
                  </p>
                  <Users className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
                </div>
                <p className="text-3xl font-bold mb-1" style={{ color: 'var(--text-heading)' }}>
                  {kpiData.followers.toLocaleString()}
                </p>
                <div className={`flex items-center gap-1 text-sm ${kpiData.followersChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {kpiData.followersChange >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  <span>{kpiData.followersChange >= 0 ? '+' : ''}{kpiData.followersChange}%</span>
                </div>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <Card
                className="p-6"
                style={{
                  backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                  borderColor: 'var(--border-primary)',
                  backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    {t('dashboard.pages.analytics.kpis.engagement_rate')}
                  </p>
                  <Heart className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
                </div>
                <p className="text-3xl font-bold mb-1" style={{ color: 'var(--text-heading)' }}>
                  {kpiData.engagement.toFixed(1)}%
                </p>
                <div className={`flex items-center gap-1 text-sm ${kpiData.engagementChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {kpiData.engagementChange >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  <span>{kpiData.engagementChange >= 0 ? '+' : ''}{kpiData.engagementChange}%</span>
                </div>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card
                className="p-6"
                style={{
                  backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                  borderColor: 'var(--border-primary)',
                  backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    {t('dashboard.pages.analytics.kpis.total_reach')}
                  </p>
                  <Eye className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
                </div>
                <p className="text-3xl font-bold mb-1" style={{ color: 'var(--text-heading)' }}>
                  {kpiData.reach.toLocaleString()}
                </p>
                <div className={`flex items-center gap-1 text-sm ${kpiData.reachChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {kpiData.reachChange >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  <span>{kpiData.reachChange >= 0 ? '+' : ''}{kpiData.reachChange}%</span>
                </div>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
              <Card
                className="p-6"
                style={{
                  backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                  borderColor: 'var(--border-primary)',
                  backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    {t('dashboard.pages.analytics.kpis.impressions')}
                  </p>
                  <BarChart3 className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
                </div>
                <p className="text-3xl font-bold mb-1" style={{ color: 'var(--text-heading)' }}>
                  {kpiData.impressions.toLocaleString()}
                </p>
                <div className={`flex items-center gap-1 text-sm ${kpiData.impressionsChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {kpiData.impressionsChange >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  <span>{kpiData.impressionsChange >= 0 ? '+' : ''}{kpiData.impressionsChange}%</span>
                </div>
              </Card>
            </motion.div>
          </div>

          {/* Individual Account Analytics */}
          {accountsAnalytics.length > 0 && (
            <div className="mb-6">
              <h2 className="text-2xl font-semibold mb-4" style={{ color: 'var(--text-heading)' }}>
                {t('dashboard.pages.analytics.account_stats_title')}
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {accountsAnalytics.map((account, index) => (
                  <motion.div
                    key={`${account.platform}-${account.username}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                  >
                    <Card
                      className="p-6"
                      style={{
                        backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                        borderColor: 'var(--border-primary)',
                        backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
                      }}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-xl capitalize font-semibold" style={{ color: 'var(--text-heading)' }}>
                            {account.platform}
                          </h3>
                          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                            @{account.username}
                          </p>
                        </div>
                        <div className={`px-4 py-2 rounded-full ${
                          account.platform === 'instagram' ? 'bg-purple-500/20 text-purple-400' :
                          account.platform === 'facebook' ? 'bg-blue-500/20 text-blue-400' :
                          account.platform === 'youtube' ? 'bg-red-500/20 text-red-400' :
                          'bg-gold/20 text-gold'
                        }`}>
                          {account.platform === 'instagram' ? 'IG' :
                           account.platform === 'facebook' ? 'FB' :
                           account.platform === 'youtube' ? 'YT' : account.platform.toUpperCase()}
                        </div>
                      </div>

                      {/* Account KPIs */}
                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div
                          className="p-4 rounded-lg"
                          style={{ backgroundColor: 'var(--bg-elevated)' }}
                        >
                          <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                            {t('dashboard.pages.analytics.account_kpis.followers')}
                          </p>
                          <p className="text-2xl font-bold" style={{ color: 'var(--text-heading)' }}>
                            {account.followers.toLocaleString()}
                          </p>
                        </div>
                        <div
                          className="p-4 rounded-lg"
                          style={{ backgroundColor: 'var(--bg-elevated)' }}
                        >
                          <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                            {t('dashboard.pages.analytics.account_kpis.engagement')}
                          </p>
                          <p className="text-2xl font-bold" style={{ color: 'var(--text-heading)' }}>
                            {account.engagement.toFixed(2)}%
                          </p>
                        </div>
                        <div
                          className="p-4 rounded-lg"
                          style={{ backgroundColor: 'var(--bg-elevated)' }}
                        >
                          <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                            {t('dashboard.pages.analytics.account_kpis.reach')}
                          </p>
                          <p className="text-2xl font-bold" style={{ color: 'var(--text-heading)' }}>
                            {account.reach.toLocaleString()}
                          </p>
                        </div>
                        <div
                          className="p-4 rounded-lg"
                          style={{ backgroundColor: 'var(--bg-elevated)' }}
                        >
                          <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                            {t('dashboard.pages.analytics.account_kpis.posts')}
                          </p>
                          <p className="text-2xl font-bold" style={{ color: 'var(--text-heading)' }}>
                            {account.postsCount.toLocaleString()}
                          </p>
                        </div>
                      </div>

                      {/* Top Post */}
                      {account.topPost && (
                        <div className="border-t border-border pt-4">
                          <p className="text-sm text-muted-foreground mb-2">{t('dashboard.pages.analytics.top_post_label')}</p>
                          <div className="bg-secondary/20 p-3 rounded-lg">
                            <p className="text-sm mb-2 truncate">{account.topPost.title}</p>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span>❤️ {account.topPost.likes.toLocaleString()}</span>
                              <span>💬 {account.topPost.comments.toLocaleString()}</span>
                              <span>↗️ {account.topPost.shares.toLocaleString()}</span>
                              <a
                                href={account.topPost.permalink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="ml-auto text-gold hover:text-gold/80"
                              >
                                {t('dashboard.pages.analytics.view_link')} →
                              </a>
                            </div>
                          </div>
                        </div>
                      )}
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

      {/* Performance Over Time */}
      {performanceData.length > 0 && (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-6"
      >
        <Card
          className="p-6"
          style={{
            backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
            borderColor: 'var(--border-primary)',
            backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
          }}
        >
          <h3 className="mb-6 text-xl font-semibold" style={{ color: 'var(--text-heading)' }}>
            {t('dashboard.pages.analytics.charts.platform_performance')}
          </h3>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(212, 175, 55, 0.1)" />
              <XAxis dataKey="month" stroke="#a0a0ab" />
              <YAxis stroke="#a0a0ab" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#13131a",
                  border: "1px solid rgba(212, 175, 55, 0.2)",
                  borderRadius: "0.5rem",
                }}
              />
              <Line type="monotone" dataKey="instagram" stroke="#d4af37" strokeWidth={2} />
              <Line type="monotone" dataKey="facebook" stroke="#ffd700" strokeWidth={2} />
              <Line type="monotone" dataKey="youtube" stroke="#FF0000" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-6 mt-4 justify-center">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "#d4af37" }} />
              <span className="text-sm">Instagram</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "#ffd700" }} />
              <span className="text-sm">Facebook</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "#FF0000" }} />
              <span className="text-sm">YouTube</span>
            </div>
          </div>
        </Card>
      </motion.div>
      )}

      {/* Engagement Comparison */}
      {engagementData.length > 0 && (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card
            className="p-6"
            style={{
              backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
              borderColor: 'var(--border-primary)',
              backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
            }}
          >
            <h3 className="mb-6 text-xl font-semibold" style={{ color: 'var(--text-heading)' }}>
              {t('dashboard.pages.analytics.charts.engagement_comparison')}
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={engagementData}>
                <PolarGrid stroke="rgba(212, 175, 55, 0.2)" />
                <PolarAngleAxis dataKey="platform" stroke="#a0a0ab" />
                <PolarRadiusAxis stroke="#a0a0ab" />
                <Radar name="Engagement" dataKey="engagement" stroke="#d4af37" fill="#d4af37" fillOpacity={0.3} />
                <Radar name="Reach" dataKey="reach" stroke="#ffd700" fill="#ffd700" fillOpacity={0.3} />
                <Radar name="Growth" dataKey="growth" stroke="#b8860b" fill="#b8860b" fillOpacity={0.3} />
              </RadarChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        {performanceData.length > 0 && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card
            className="p-6"
            style={{
              backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
              borderColor: 'var(--border-primary)',
              backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
            }}
          >
            <h3 className="mb-6 text-xl font-semibold" style={{ color: 'var(--text-heading)' }}>
              {t('dashboard.pages.analytics.charts.monthly_growth')}
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(212, 175, 55, 0.1)" />
                <XAxis dataKey="month" stroke="#a0a0ab" />
                <YAxis stroke="#a0a0ab" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#13131a",
                    border: "1px solid rgba(212, 175, 55, 0.2)",
                    borderRadius: "0.5rem",
                  }}
                />
                <Bar dataKey="instagram" fill="#d4af37" />
                <Bar dataKey="facebook" fill="#ffd700" />
                <Bar dataKey="youtube" fill="#FF0000" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>
        )}
      </div>
      )}

      {/* Top Performing Posts */}
      {topPosts.length > 0 && (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card
          className="p-6"
          style={{
            backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
            borderColor: 'var(--border-primary)',
            backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
          }}
        >
          <h3 className="mb-6 text-xl font-semibold" style={{ color: 'var(--text-heading)' }}>
            {t('dashboard.pages.analytics.charts.top_posts')}
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-muted-foreground">{t('dashboard.pages.analytics.table.post')}</th>
                  <th className="text-left py-3 px-4 text-muted-foreground">{t('dashboard.pages.analytics.table.platform')}</th>
                  <th className="text-right py-3 px-4 text-muted-foreground">{t('dashboard.pages.analytics.table.likes')}</th>
                  <th className="text-right py-3 px-4 text-muted-foreground">{t('dashboard.pages.analytics.table.comments')}</th>
                  <th className="text-right py-3 px-4 text-muted-foreground">{t('dashboard.pages.analytics.table.shares')}</th>
                  <th className="text-right py-3 px-4 text-muted-foreground">{t('dashboard.pages.analytics.table.engagement')}</th>
                  <th className="text-right py-3 px-4 text-muted-foreground">{t('dashboard.pages.analytics.table.link')}</th>
                </tr>
              </thead>
              <tbody>
                {topPosts.map((post, index) => (
                  <motion.tr
                    key={post.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    className="border-b border-border/50 hover:bg-secondary/30 transition-colors"
                  >
                    <td className="py-4 px-4 max-w-xs truncate">{post.title || t('dashboard.pages.analytics.no_title')}</td>
                    <td className="py-4 px-4">
                      <span className="px-3 py-1 rounded-full bg-gold/10 text-gold text-sm">
                        {post.platform}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right">{post.likes.toLocaleString()}</td>
                    <td className="py-4 px-4 text-right">{post.comments.toLocaleString()}</td>
                    <td className="py-4 px-4 text-right">{post.shares.toLocaleString()}</td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <span>{post.engagement.toFixed(1)}%</span>
                        {post.engagement > 4 ? (
                          <TrendingUp className="w-4 h-4 text-green-400" />
                        ) : (
                          <TrendingDown className="w-4 h-4 text-red-400" />
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-right">
                      {post.permalink && (
                        <a
                          href={post.permalink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-gold hover:text-gold/80 text-sm"
                        >
                          {t('dashboard.pages.analytics.view_link')}
                        </a>
                      )}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </motion.div>
      )}
        </>
      )}
    </div>
  );
}

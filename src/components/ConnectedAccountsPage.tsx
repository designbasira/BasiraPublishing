import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { useParams, useNavigate } from "react-router-dom";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { CheckCircle2, XCircle as XCircleIcon, RefreshCw, Lightbulb, Sparkles } from "lucide-react";
import { supabase } from "../lib/supabase";
import { oauthManager } from "../services/oauth/OAuthManager";
// Analytics services are lazy-loaded in loadAnalyticsInBackground for better performance
import { ProjectManager } from "./ProjectManager";
import { useTranslation } from "react-i18next";
import { useToast, ToastContainer } from "./ui/toast";
import { useTheme } from "../contexts/ThemeContext";
import { TelegramLoginButton } from "./TelegramLoginButton";
import { createModuleLogger } from "../utils/logger";
import { GlobeContinentSelector } from "./GlobeContinentSelector";
import { ContinentPlatformGrid } from "./ContinentPlatformGrid";
import { ContinentId } from "../constants/continentPlatforms";
import { SOCIAL_PLATFORMS, getPlatformMetadata } from "../constants/socialPlatforms";
import { SocialPlatform } from "../types/social";

const log = createModuleLogger('ConnectedAccountsPage');

interface SocialAccount {
  id: number;
  platform: string;
  username: string;
  icon: any;
  connected: boolean;
  followers: string;
  color: string;
  dbId?: string;
  postsCount?: number;
  lastSync?: string;
}

// Couleur gold uniforme pour tous les logos
const GOLD_COLOR = "#D4AF37";

// Build socialAccounts dynamically from SOCIAL_PLATFORMS
const socialAccounts: SocialAccount[] = SOCIAL_PLATFORMS.map((p, i) => ({
  id: i + 1,
  platform: p.displayName,
  username: '',
  icon: p.icon,
  connected: false,
  followers: '0',
  color: GOLD_COLOR,
}));

// Map from platform displayName to platformId for connection logic
const displayNameToPlatformId: Record<string, string> = {};
SOCIAL_PLATFORMS.forEach(p => {
  displayNameToPlatformId[p.displayName] = p.id;
  // Also handle special display names
  if (p.id === 'twitter') displayNameToPlatformId['X (Twitter)'] = 'twitter';
});

export function ConnectedAccountsPage() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const { projectId } = useParams<{ projectId?: string }>();
  const [accounts, setAccounts] = useState<SocialAccount[]>(socialAccounts);
  const [loading, setLoading] = useState<Record<number, boolean>>({});
  const [showAddAccountDialog, setShowAddAccountDialog] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<SocialAccount | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(projectId || null);
  const [showTelegramModal, setShowTelegramModal] = useState(false);
  const [telegramTargetProjectId, setTelegramTargetProjectId] = useState<string | null>(null);
  const [selectedContinent, setSelectedContinent] = useState<ContinentId>('africa');
  const { toasts, showToast, removeToast } = useToast();

  // Build set of connected platform IDs for the grid
  const connectedPlatformIds = new Set(
    accounts
      .filter(a => a.connected)
      .map(a => {
        // Map displayName back to platformId
        return displayNameToPlatformId[a.platform] || a.platform.toLowerCase();
      })
  );

  // Update selectedProjectId when URL param changes
  useEffect(() => {
    if (projectId) {
      log.debug('Project from URL:', projectId);
      setSelectedProjectId(projectId);
    } else {
      setSelectedProjectId(null);
    }
  }, [projectId]);

  // Load connections from Supabase on mount and check for OAuth success
  useEffect(() => {
    loadConnections();

    // Check for OAuth success notification
    const platform = sessionStorage.getItem('oauth_success_platform');
    if (platform) {
      showToast(`Connexion à ${platform} réussie!`, 'success');
      sessionStorage.removeItem('oauth_success_platform');

      // Reload connections after a short delay to ensure data is saved
      setTimeout(() => {
        loadConnections();
      }, 500);
    }
  }, []);

  // Reload connections when page becomes visible (after OAuth redirect)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        log.debug('Page became visible, reloading connections...');
        loadConnections();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Also reload on focus (when user returns from OAuth)
    window.addEventListener('focus', loadConnections);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', loadConnections);
    };
  }, []);

  const loadConnections = async () => {
    try {
      // Check if Supabase is configured
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      if (!supabaseUrl || !supabaseKey) {
        log.warn('Supabase not configured, using local state only');
        setAccounts(socialAccounts);
        return;
      }

      // IMPORTANT: Récupérer l'utilisateur connecté pour filtrer ses connexions uniquement
      const { data: { user }, error: userError } = await supabase.auth.getUser();

      if (userError || !user) {
        log.error('User not authenticated', userError);
        setAccounts(socialAccounts);
        return;
      }

      log.debug('Fetching connected accounts for user:', user.id);

      const { data, error } = await supabase
        .from('social_connections')
        .select('*')
        .eq('user_id', user.id) // FILTRER PAR USER_ID
        .order('created_at', { ascending: false });

      log.debug('Connected accounts fetched | Data:', { count: data?.length || 0 });

      if (error) {
        log.error('Error loading connections:', error);
        setAccounts(socialAccounts);
        return;
      }

      if (!data || data.length === 0) {
        log.debug('No connected accounts found');
        setAccounts(socialAccounts);
        return;
      }

      // PERFORMANCE: Display accounts immediately with cached data
      const initialAccounts = socialAccounts.map((template) => {
        // Map displayName to platformId for DB matching
        const templatePlatformId = displayNameToPlatformId[template.platform] || template.platform.toLowerCase();
        const connection = data?.find(c =>
          c.platform.toLowerCase() === templatePlatformId
        );

        if (connection) {
          return {
            ...template,
            connected: connection.connected,
            username: connection.username || '',
            followers: connection.followers_count || '0',
            dbId: connection.id,
            postsCount: connection.posts_count ? parseInt(connection.posts_count) : 0,
            lastSync: connection.last_sync_at,
          };
        }
        return template;
      });

      // Update UI immediately - no waiting for analytics
      setAccounts(initialAccounts);

      // PERFORMANCE: Load analytics in background (non-blocking)
      // Only fetch if we have connected accounts that need fresh data
      const connectedPlatforms = data.filter(c => c.connected);
      if (connectedPlatforms.length > 0) {
        loadAnalyticsInBackground(data, initialAccounts);
      }
    } catch (err) {
      log.error('Error in loadConnections:', err);
      setAccounts(socialAccounts);
    }
  };

  // Background analytics loading - doesn't block UI
  const loadAnalyticsInBackground = async (connections: any[], currentAccounts: SocialAccount[]) => {
    try {
      // Lazy load analytics services only when needed
      const analyticsPromises = connections
        .filter(c => c.connected && (c.platform.toLowerCase() === 'instagram' || c.platform.toLowerCase() === 'facebook'))
        .map(async (connection) => {
          try {
            let postsCount = 0;

            if (connection.platform.toLowerCase() === 'instagram') {
              const { InstagramAnalytics } = await import('../services/analytics/InstagramAnalytics');
              const instagramAnalytics = new InstagramAnalytics();
              const igUserId = connection.profile_data?.id || 'me';
              const insights = await instagramAnalytics.getAccountInsights(
                connection.access_token,
                igUserId
              );
              if (insights) {
                postsCount = insights.mediaCount;
              }
            } else if (connection.platform.toLowerCase() === 'facebook') {
              const { FacebookAnalytics } = await import('../services/analytics/FacebookAnalytics');
              const facebookAnalytics = new FacebookAnalytics();
              const pageId = connection.profile_data?.id;
              const posts = await facebookAnalytics.getRecentPostMetrics(
                connection.access_token,
                pageId,
                100
              );
              postsCount = posts.length;
            }

            return { platform: connection.platform.toLowerCase(), postsCount };
          } catch (err) {
            log.error(`Error fetching analytics for ${connection.platform}`, err);
            return null;
          }
        });

      const results = await Promise.all(analyticsPromises);

      // Update accounts with fresh analytics data
      setAccounts(prev => prev.map(account => {
        const result = results.find(r => r && r.platform === account.platform.toLowerCase());
        if (result && result.postsCount > 0) {
          return { ...account, postsCount: result.postsCount };
        }
        return account;
      }));
    } catch (err) {
      log.error('Error loading analytics:', err);
    }
  };

  const handleConnect = async (account: SocialAccount, projectId?: string, existingAccountId?: string) => {
    setLoading({ ...loading, [account.id]: true });

    try {
      // Map platform display names to platform IDs using centralized mapping
      const platform = (displayNameToPlatformId[account.platform] || account.platform.toLowerCase()) as any;

      if (!platform) {
        throw new Error(t('dashboard.pages.connected_accounts.alerts.platform_not_supported', { platform: account.platform }));
      }

      // Special warning for TikTok about account switching
      if (platform === 'tiktok') {
        const message = `⚠️ IMPORTANT: Changer de compte TikTok\n\n` +
          `Si vous êtes déjà connecté à TikTok dans ce navigateur et que vous voulez changer de compte:\n\n` +
          `1. Ouvrez TikTok.com dans un nouvel onglet\n` +
          `2. Déconnectez-vous de votre compte TikTok actuel\n` +
          `3. Revenez ici et cliquez à nouveau sur "Connecter"\n\n` +
          `Voulez-vous continuer maintenant?`;

        if (!confirm(message)) {
          setLoading({ ...loading, [account.id]: false });
          return;
        }
      }

      // Special warning for YouTube about account switching
      if (platform === 'youtube') {
        const message = `⚠️ IMPORTANT: Changer de compte YouTube\n\n` +
          `Si vous êtes déjà connecté à Google/YouTube dans ce navigateur et que vous voulez changer de compte:\n\n` +
          `1. Ouvrez YouTube.com dans un nouvel onglet\n` +
          `2. Déconnectez-vous de votre compte Google actuel\n` +
          `3. Revenez ici et cliquez à nouveau sur "Connecter"\n\n` +
          `NOTE: YouTube utilise l'authentification Google.\n\n` +
          `Voulez-vous continuer maintenant?`;

        if (!confirm(message)) {
          setLoading({ ...loading, [account.id]: false });
          return;
        }
      }

      // Twitter/X - OAuth 2.0 avec PKCE activé
      // Note: Plan Free = lecture seule (pas de publication de tweets)

      // Instagram not available in Development mode - requires App Review
      if (platform === 'instagram') {
        const message = `🚫 Instagram non disponible en mode Développement\n\n` +
          `⚠️ IMPORTANT: Actuellement, "se connecter à Instagram" connecte en réalité votre profil FACEBOOK (pas Instagram).\n\n` +
          `Pour avoir le VRAI Instagram, il faut:\n\n` +
          `1. Facebook App Review (permissions instagram_basic, instagram_content_publish)\n` +
          `2. Un compte Instagram BUSINESS (pas personnel)\n` +
          `3. Une Page Facebook liée à ce compte Instagram Business\n\n` +
          `Sans ces prérequis, vous verrez seulement votre profil Facebook déguisé en "Instagram".\n\n` +
          `➡️ Pour le moment, utilisez Facebook directement.\n` +
          `➡️ Instagram sera disponible après Facebook App Review.`;

        alert(message);
        setLoading({ ...loading, [account.id]: false });
        return;
      }

      // WhatsApp not available - requires complex setup
      if (platform === 'whatsapp') {
        const message = `🚫 WhatsApp Business non disponible\n\n` +
          `WhatsApp Business API nécessite une configuration très complexe:\n\n` +
          `1. Compte WhatsApp Business (application verte)\n` +
          `2. Facebook Business Manager vérifié\n` +
          `3. Vérification d'entreprise Facebook (plusieurs semaines)\n` +
          `4. Numéro de téléphone professionnel dédié\n` +
          `5. Facebook App Review pour permissions WhatsApp\n\n` +
          `Cette configuration nécessite des prérequis professionnels avancés.\n\n` +
          `➡️ WhatsApp sera configuré plus tard en production.`;

        alert(message);
        setLoading({ ...loading, [account.id]: false });
        return;
      }

      // Threads not available - requires App Review (same as Instagram)
      if (platform === 'threads') {
        const message = `Threads non disponible en mode Developpement\n\n` +
          `Threads appartient a Meta/Facebook et necessite:\n\n` +
          `1. Facebook App Review (permissions threads_basic, threads_content_publish)\n` +
          `2. Compte Instagram lie (Threads est lie a Instagram)\n` +
          `3. API Threads separee necessitant validation Meta\n\n` +
          `Meme systeme que Instagram - necessite App Review.\n\n` +
          `Pour le moment, utilisez Facebook directement.\n` +
          `Threads sera disponible apres Facebook App Review.`;

        alert(message);
        setLoading({ ...loading, [account.id]: false });
        return;
      }

      // Telegram - Use embedded Login Widget instead of OAuth redirect
      if (platform === 'telegram') {
        log.debug('Opening Telegram Login Widget modal');
        setTelegramTargetProjectId(projectId || null);
        setShowTelegramModal(true);
        setLoading({ ...loading, [account.id]: false });
        return;
      }

      log.debug(`Initiating OAuth for ${platform}`, { projectId, existingAccountId, hasProjectId: !!projectId });

      // Initiate OAuth flow - this will redirect the user
      // Pass projectId if provided to automatically add account to project after OAuth
      // Pass existingAccountId if reconnecting an existing disconnected account
      await oauthManager.initiateOAuth(platform, projectId, existingAccountId);

    } catch (err: any) {
      log.error('Error in handleConnect:', err);

      // Si les credentials OAuth ne sont pas configurés, on affiche un message
      if (err.message?.includes('Configuration OAuth manquante')) {
        alert(`${err.message}\n\n${t('dashboard.pages.connected_accounts.alerts.oauth_config_help')}`);
      } else {
        alert(t('dashboard.pages.connected_accounts.alerts.connection_error', { error: err.message }));
      }

      setLoading({ ...loading, [account.id]: false });
    }
  };

  const handleDisconnect = async (account: SocialAccount) => {
    if (!confirm(t('dashboard.pages.connected_accounts.alerts.confirm_disconnect', { platform: account.platform }))) {
      return;
    }

    setLoading({ ...loading, [account.id]: true });

    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      // If Supabase is configured, delete from database
      if (supabaseUrl && supabaseKey) {
        // Use centralized mapping to get platform ID
        const platformName = displayNameToPlatformId[account.platform] || account.platform.toLowerCase();

        const { error } = await supabase
          .from('social_connections')
          .delete()
          .eq('platform', platformName);

        if (error) {
          log.error('Error disconnecting account:', error);
          alert(t('dashboard.pages.connected_accounts.alerts.disconnect_error'));
        } else {
          await loadConnections();
          alert(t('dashboard.pages.connected_accounts.alerts.disconnect_success', { platform: account.platform }));
        }
      } else {
        // Local state only (demo mode)
        const updatedAccounts = accounts.map(acc =>
          acc.id === account.id
            ? { ...acc, connected: false, username: '' }
            : acc
        );
        setAccounts(updatedAccounts);
        alert(t('dashboard.pages.connected_accounts.alerts.disconnect_success_demo', { platform: account.platform }));
      }
    } catch (err) {
      log.error('Error in handleDisconnect:', err);
      alert(t('dashboard.pages.connected_accounts.alerts.generic_error'));
    } finally {
      setLoading({ ...loading, [account.id]: false });
    }
  };

  const handleRefresh = async (account: SocialAccount) => {
    setLoading({ ...loading, [account.id]: true });

    try {
      // Use dbId to identify the specific account to refresh
      if (!account.dbId) {
        showToast('ID du compte manquant', 'error');
        setLoading({ ...loading, [account.id]: false });
        return;
      }

      // Use centralized mapping to get platform ID
      const platformName = displayNameToPlatformId[account.platform] || account.platform.toLowerCase();

      log.debug('Refreshing account', { platform: platformName, dbId: account.dbId, username: account.username });

      // Récupérer les données de connexion depuis Supabase en utilisant l'ID spécifique
      const { data: connection, error: fetchError } = await supabase
        .from('social_connections')
        .select('*')
        .eq('id', account.dbId)
        .single();

      if (fetchError || !connection) {
        log.error('Error fetching connection:', fetchError);
        showToast(t('dashboard.pages.connected_accounts.alerts.refresh_error'), 'error');
        setLoading({ ...loading, [account.id]: false });
        return;
      }

      // Récupérer les nouvelles données du profil depuis l'API
      log.debug('Fetching fresh profile data for ${platformName}...');
      const profile = await oauthManager.getUserProfile(platformName as any, connection.access_token);

      if (!profile) {
        showToast('Impossible de récupérer les données du profil', 'error');
        setLoading({ ...loading, [account.id]: false });
        return;
      }

      log.debug('Profile data received', profile);

      // Extraire les données selon la plateforme
      let followersCount = '0';
      let postsCount = '0';

      switch (platformName) {
        case 'tiktok':
          followersCount = profile.data?.user?.follower_count?.toString() || '0';
          postsCount = profile.data?.user?.video_count?.toString() || '0';
          break;
        case 'instagram':
          followersCount = profile.followers_count?.toString() || '0';
          postsCount = profile.media_count?.toString() || '0';
          break;
        case 'youtube':
          followersCount = profile.items?.[0]?.statistics?.subscriberCount || '0';
          postsCount = profile.items?.[0]?.statistics?.videoCount || '0';
          break;
        case 'twitter':
          followersCount = profile.data?.public_metrics?.followers_count?.toString() || '0';
          postsCount = profile.data?.public_metrics?.tweet_count?.toString() || '0';
          break;
        case 'facebook':
          // Facebook ne fournit pas directement le nombre d'abonnés dans l'API de base
          followersCount = connection.followers_count || '0';
          postsCount = connection.posts_count || '0';
          break;
        // Ajoutez d'autres plateformes ici...
      }

      log.debug('Extracted data', { followersCount, postsCount });

      // Mettre à jour dans Supabase en utilisant l'ID spécifique
      const { error: updateError } = await supabase
        .from('social_connections')
        .update({
          followers_count: followersCount,
          posts_count: postsCount,
          last_sync_at: new Date().toISOString()
        })
        .eq('id', account.dbId);

      if (updateError) {
        log.error('Error updating connection:', updateError);
        showToast(t('dashboard.pages.connected_accounts.alerts.refresh_error'), 'error');
      } else {
        showToast(`Données de ${account.platform} (@${account.username}) mises à jour!`, 'success');
        await loadConnections();
      }
    } catch (err) {
      log.error('Error in handleRefresh:', err);
      showToast('Erreur lors de la mise à jour', 'error');
    } finally {
      setLoading({ ...loading, [account.id]: false });
    }
  };

  return (
    <>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto pb-20 lg:pb-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
        <div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-heading)' }}>
            {t('dashboard.pages.connected_accounts.title')}
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            {t('dashboard.pages.connected_accounts.subtitle')}
          </p>
        </div>
      </motion.div>

      {/* Welcome/Instruction Message */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-6"
      >
        <Card
          className="p-6 relative overflow-hidden"
          style={{
            background: theme === 'light'
              ? 'linear-gradient(135deg, rgba(209, 156, 5, 0.08) 0%, rgba(217, 207, 187, 0.5) 100%)'
              : 'linear-gradient(135deg, rgba(209, 156, 5, 0.15) 0%, rgba(30, 25, 20, 0.9) 100%)',
            borderColor: 'var(--accent-primary)',
            borderWidth: '1px',
          }}
        >
          {/* Decorative sparkle - hidden on small screens, positioned far right */}
          <div className="absolute -top-2 -right-2 opacity-10 pointer-events-none hidden md:block">
            <Sparkles className="w-24 h-24" style={{ color: 'var(--accent-primary)' }} />
          </div>

          <div className="flex items-start gap-4 relative z-10">
            <div
              className="p-3 rounded-xl shrink-0"
              style={{
                backgroundColor: 'var(--accent-primary-alpha)',
                boxShadow: '0 0 20px rgba(209, 156, 5, 0.3)',
              }}
            >
              <Lightbulb className="w-6 h-6" style={{ color: 'var(--accent-primary)' }} />
            </div>

            <div className="flex-1 pr-8 md:pr-16">
              <h3
                className="text-lg font-semibold mb-2"
                style={{ color: 'var(--accent-primary)' }}
              >
                {t('dashboard.pages.connected_accounts.welcome_message.title')}
              </h3>
              <p
                className="text-sm mb-4"
                style={{ color: 'var(--text-secondary)' }}
              >
                {t('dashboard.pages.connected_accounts.welcome_message.description')}
              </p>

              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2">
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--bg-primary)'
                    }}
                  >
                    1
                  </div>
                  <span className="text-sm" style={{ color: 'var(--text-primary)' }}>
                    {t('dashboard.pages.connected_accounts.welcome_message.step1')}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--bg-primary)'
                    }}
                  >
                    2
                  </div>
                  <span className="text-sm" style={{ color: 'var(--text-primary)' }}>
                    {t('dashboard.pages.connected_accounts.welcome_message.step2')}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{
                      backgroundColor: 'var(--accent-primary)',
                      color: 'var(--bg-primary)'
                    }}
                  >
                    3
                  </div>
                  <span className="text-sm" style={{ color: 'var(--text-primary)' }}>
                    {t('dashboard.pages.connected_accounts.welcome_message.step3')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Globe 3D + Continent Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="mb-8"
      >
        <Card
          className="p-6"
          style={{
            backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
            borderColor: 'var(--border-primary)',
          }}
        >
          <GlobeContinentSelector
            onContinentSelect={setSelectedContinent}
            selectedContinent={selectedContinent}
          />
          <div className="mt-6">
            <ContinentPlatformGrid
              continent={selectedContinent}
              connectedPlatforms={connectedPlatformIds}
              onPlatformClick={(platformId) => {
                // Find the account in the list by platform ID
                const meta = getPlatformMetadata(platformId);
                if (!meta) return;
                const account = accounts.find(
                  a => displayNameToPlatformId[a.platform] === platformId || a.platform.toLowerCase() === platformId
                );
                if (account) {
                  if (account.connected) {
                    showToast(`${meta.displayName} est deja connecte`, 'info');
                  } else {
                    handleConnect(account, selectedProjectId || undefined);
                  }
                } else {
                  // Platform exists but no account template yet — still try to connect
                  const tempAccount: SocialAccount = {
                    id: Date.now(),
                    platform: meta.displayName,
                    username: '',
                    icon: meta.icon,
                    connected: false,
                    followers: '0',
                    color: GOLD_COLOR,
                  };
                  handleConnect(tempAccount, selectedProjectId || undefined);
                }
              }}
            />
          </div>
        </Card>
      </motion.div>

      {/* Project Manager Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mb-8"
      >
        <ProjectManager
          onProjectSelect={(projectId) => {
            setSelectedProjectId(projectId);
            // Navigate to /projets when going back (projectId === null)
            if (projectId === null) {
              navigate('/projets');
            }
          }}
          selectedProjectId={selectedProjectId}
          availableSocialAccounts={accounts}
          onConnectAccount={handleConnect}
          onRefreshAccount={handleRefresh}
        />
      </motion.div>

      {/* All accounts section completely removed - now available only inside projects */}
      {false && (
        <>
          <div>
            <h2 className="text-2xl font-semibold mb-4" style={{ color: 'var(--text-heading)' }}>
              {t('dashboard.pages.connected_accounts.all_accounts')}
            </h2>
          </div>

          <div className="space-y-4">
        {accounts.map((account, index) => {
          const Icon = account.icon;
          const isLoading = loading[account.id];
          return (
            <motion.div
              key={account.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                className="p-6 transition-all duration-300"
                style={{
                  backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                  borderColor: 'var(--border-primary)',
                  backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
                }}
              >
                <div className="flex items-center gap-6">
                  {/* Platform Icon */}
                  <div
                    className="p-4 rounded-xl"
                    style={{
                      backgroundColor: 'var(--accent-primary-alpha)',
                      boxShadow: `0 0 20px ${account.color}20`,
                    }}
                  >
                    <Icon className="w-8 h-8" style={{ color: account.color }} />
                  </div>

                  {/* Account Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 style={{ color: theme === 'light' ? '#2A1F12' : '#FFFFFF' }}>{account.platform}</h3>
                      {account.connected ? (
                        <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          {t('dashboard.pages.connected_accounts.status.connected')}
                        </Badge>
                      ) : (
                        <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
                          <XCircleIcon className="w-3 h-3 mr-1" />
                          {t('dashboard.pages.connected_accounts.status.disconnected')}
                        </Badge>
                      )}
                    </div>
                    <p style={{ color: theme === 'light' ? '#4A3B2B' : '#FFFFFF' }}>{account.username}</p>
                    {account.connected && (
                      <p className="text-sm mt-1" style={{ color: theme === 'light' ? '#6B5A48' : '#F5F0F8' }}>
                        {t('dashboard.pages.connected_accounts.followers_count', { count: account.followers })}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-3">
                    {account.connected ? (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-gold/30 hover:bg-gold/10"
                          onClick={() => handleRefresh(account)}
                          disabled={isLoading}
                        >
                          <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                          {t('dashboard.pages.connected_accounts.actions.refresh')}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-red-500/30 hover:bg-red-500/10 text-red-400"
                          onClick={() => handleDisconnect(account)}
                          disabled={isLoading}
                        >
                          {t('dashboard.pages.connected_accounts.actions.disconnect')}
                        </Button>
                      </>
                    ) : (
                      <Button
                        onClick={() => handleConnect(account, selectedProjectId || undefined)}
                        disabled={isLoading}
                        className="gold-gradient"
                      >
                        {isLoading ? t('dashboard.pages.connected_accounts.actions.connecting') : t('dashboard.pages.connected_accounts.actions.connect')}
                      </Button>
                    )}
                  </div>
                </div>

                {/* Additional Info for Connected Accounts */}
                {account.connected && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="mt-4 pt-4"
                    style={{ borderTop: '1px solid var(--border-primary)' }}
                  >
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="mb-1" style={{ color: theme === 'light' ? '#6B5A48' : '#F5F0F8' }}>
                          {t('dashboard.pages.connected_accounts.info.last_connection')}
                        </p>
                        <p style={{ color: theme === 'light' ? '#2A1F12' : '#FFFFFF' }}>
                          {account.lastSync
                            ? new Date(account.lastSync).toLocaleDateString('fr-FR', {
                                day: 'numeric',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit'
                              })
                            : t('dashboard.pages.connected_accounts.info.hours_ago', { hours: 2 })}
                        </p>
                      </div>
                      <div>
                        <p className="mb-1" style={{ color: theme === 'light' ? '#6B5A48' : '#F5F0F8' }}>
                          {t('dashboard.pages.connected_accounts.info.posts')}
                        </p>
                        <p style={{ color: theme === 'light' ? '#2A1F12' : '#FFFFFF' }}>
                          {account.postsCount !== undefined ? account.postsCount : '...'}
                        </p>
                      </div>
                      <div>
                        <p className="mb-1" style={{ color: theme === 'light' ? '#6B5A48' : '#F5F0F8' }}>
                          {t('dashboard.pages.connected_accounts.info.api_status')}
                        </p>
                        <p className="text-green-400">
                          {t('dashboard.pages.connected_accounts.info.active')}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Help Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-8"
      >
        <Card
          className="p-6"
          style={{
            backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
            borderColor: 'var(--border-primary)',
            backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
          }}
        >
          <h3 className="mb-3 text-lg font-semibold" style={{ color: 'var(--text-heading)' }}>
            {t('dashboard.pages.connected_accounts.help.title')}
          </h3>
          <p className="mb-4" style={{ color: 'var(--text-secondary)' }}>
            {t('dashboard.pages.connected_accounts.help.description')}
          </p>
          <Button variant="outline" className="border-gold/30 hover:bg-gold/10">
            {t('dashboard.pages.connected_accounts.help.view_docs')}
          </Button>
        </Card>
      </motion.div>
        </>
      )}

      {/* Add Account Dialog */}
      {showAddAccountDialog && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            backgroundColor: theme === 'light' ? 'rgba(60, 42, 24, 0.6)' : 'rgba(0, 0, 0, 0.6)',
            backdropFilter: 'blur(8px)',
          }}
          onClick={() => setShowAddAccountDialog(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="rounded-xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
            style={{
              backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
              borderColor: 'var(--border-primary)',
              border: '1px solid',
              backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
            }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold" style={{ color: 'var(--text-heading)' }}>
                {t('dashboard.pages.connected_accounts.add_dialog.title')}
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAddAccountDialog(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <XCircleIcon className="w-5 h-5" />
              </Button>
            </div>

            <p className="mb-6" style={{ color: 'var(--text-secondary)' }}>
              {t('dashboard.pages.connected_accounts.add_dialog.description')}
            </p>

            {/* Grid des plateformes disponibles */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {socialAccounts.map((account) => {
                const Icon = account.icon;
                const isAlreadyConnected = accounts.find(
                  (a) => a.platform === account.platform && a.connected
                );

                return (
                  <button
                    key={account.id}
                    onClick={() => {
                      if (!isAlreadyConnected) {
                        setSelectedPlatform(account);
                        setShowAddAccountDialog(false);
                        handleConnect(account, selectedProjectId || undefined);
                      }
                    }}
                    disabled={!!isAlreadyConnected}
                    className={`p-4 rounded-xl border transition-all duration-300 ${
                      isAlreadyConnected
                        ? "border-border bg-accent/5 opacity-50 cursor-not-allowed"
                        : "border-gold/30 hover:border-gold hover:bg-gold/10 hover:shadow-lg hover:shadow-gold/20"
                    }`}
                  >
                    <div className="flex flex-col items-center gap-3">
                      <div
                        className="p-3 rounded-lg bg-accent/10"
                        style={{ boxShadow: `0 0 15px ${account.color}30` }}
                      >
                        <Icon className="w-6 h-6" style={{ color: account.color }} />
                      </div>
                      <div className="text-center">
                        <p className="font-medium text-sm">{account.platform}</p>
                        {isAlreadyConnected && (
                          <p className="text-xs text-green-400 mt-1">{t('dashboard.pages.connected_accounts.add_dialog.already_connected')}</p>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div
              className="mt-6 p-4 rounded-lg"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-primary)',
              }}
            >
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                <strong style={{ color: 'var(--text-heading)' }}>
                  {t('dashboard.pages.connected_accounts.add_dialog.note_label')}
                </strong> {t('dashboard.pages.connected_accounts.add_dialog.note_text')}
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Telegram Login Modal */}
      {showTelegramModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            backgroundColor: theme === 'light' ? 'rgba(60, 42, 24, 0.6)' : 'rgba(0, 0, 0, 0.6)',
            backdropFilter: 'blur(8px)',
          }}
          onClick={() => setShowTelegramModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="rounded-xl p-6 max-w-md w-full"
            style={{
              backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
              borderColor: 'var(--border-primary)',
              border: '1px solid',
            }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold" style={{ color: 'var(--text-heading)' }}>
                Connexion Telegram
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowTelegramModal(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <XCircleIcon className="w-5 h-5" />
              </Button>
            </div>

            <p className="mb-6 text-sm" style={{ color: 'var(--text-secondary)' }}>
              Cliquez sur le bouton ci-dessous pour vous connecter avec votre compte Telegram.
            </p>

            <div className="flex justify-center mb-6">
              <TelegramLoginButton
                botName="BasiraPublishingBot"
                projectId={telegramTargetProjectId}
                onAuth={(user) => {
                  log.debug('Telegram auth success:', user);
                  setShowTelegramModal(false);
                  showToast('Connexion Telegram reussie!', 'success');
                  loadConnections();
                }}
                onError={(error) => {
                  log.error('Telegram auth error:', error);
                  showToast(error, 'error');
                }}
              />
            </div>

            <div
              className="p-4 rounded-lg"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-primary)',
              }}
            >
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                <strong style={{ color: 'var(--text-heading)' }}>Note:</strong> Vous serez redirige vers Telegram pour autoriser l'acces. Vos donnees sont securisees.
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}

      </div>
    </>
  );
}

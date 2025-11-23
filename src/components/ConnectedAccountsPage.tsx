import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Instagram, Youtube, X, MessageCircle, Send, CheckCircle2, XCircle as XCircleIcon, RefreshCw, Plus, Facebook, Pin, Camera, Phone, AtSign, MessageSquare } from "lucide-react";
import { supabase } from "../lib/supabase";
import { oauthManager } from "../services/oauth/OAuthManager";
import { InstagramAnalytics } from "../services/analytics/InstagramAnalytics";
import { FacebookAnalytics } from "../services/analytics/FacebookAnalytics";
import { ProjectManager } from "./ProjectManager";
import { useTranslation } from "react-i18next";
import { useToast, ToastContainer } from "./ui/toast";
import { useTheme } from "../contexts/ThemeContext";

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

const socialAccounts: SocialAccount[] = [
  { id: 1, platform: "Instagram", username: "", icon: Instagram, connected: false, followers: "0", color: GOLD_COLOR },
  { id: 2, platform: "TikTok", username: "", icon: MessageCircle, connected: false, followers: "0", color: GOLD_COLOR },
  { id: 3, platform: "YouTube", username: "", icon: Youtube, connected: false, followers: "0", color: GOLD_COLOR },
  { id: 4, platform: "X (Twitter)", username: "", icon: X, connected: false, followers: "0", color: GOLD_COLOR },
  { id: 5, platform: "Facebook", username: "", icon: Facebook, connected: false, followers: "0", color: GOLD_COLOR },
  { id: 6, platform: "LinkedIn", username: "", icon: MessageSquare, connected: false, followers: "0", color: GOLD_COLOR },
  { id: 7, platform: "Pinterest", username: "", icon: Pin, connected: false, followers: "0", color: GOLD_COLOR },
  { id: 8, platform: "Snapchat", username: "", icon: Camera, connected: false, followers: "0", color: GOLD_COLOR },
  { id: 9, platform: "WhatsApp", username: "", icon: Phone, connected: false, followers: "0", color: GOLD_COLOR },
  { id: 10, platform: "Threads", username: "", icon: AtSign, connected: false, followers: "0", color: GOLD_COLOR },
  { id: 11, platform: "Reddit", username: "", icon: MessageSquare, connected: false, followers: "0", color: GOLD_COLOR },
  { id: 12, platform: "Telegram", username: "", icon: Send, connected: false, followers: "0", color: GOLD_COLOR },
];

export function ConnectedAccountsPage() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [accounts, setAccounts] = useState<SocialAccount[]>(socialAccounts);
  const [loading, setLoading] = useState<Record<number, boolean>>({});
  const [showAddAccountDialog, setShowAddAccountDialog] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<SocialAccount | null>(null);
  const { toasts, showToast, removeToast } = useToast();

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
        console.log('[ConnectedAccountsPage] Page became visible, reloading connections...');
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
        console.warn('Supabase not configured, using local state only');
        setAccounts(socialAccounts);
        return;
      }

      console.log('[SocialConnectionsAPI] Fetching all connected accounts | Data:', {});

      const { data, error } = await supabase
        .from('social_connections')
        .select('*')
        .order('created_at', { ascending: false });

      console.log('[SocialConnectionsAPI] Connected accounts fetched | Data:', { count: data?.length || 0 });

      if (error) {
        console.error('[SocialConnectionsAPI] Error loading connections:', error);
        // Fallback to template accounts if error
        setAccounts(socialAccounts);
        return;
      }

      if (!data || data.length === 0) {
        console.log('[ConnectedAccountsPage] No connected accounts found');
        setAccounts(socialAccounts);
        return;
      }

      // Merge Supabase data with template accounts and fetch real analytics
      const instagramAnalytics = new InstagramAnalytics();
      const facebookAnalytics = new FacebookAnalytics();

      console.log('[ConnectedAccountsPage] Merging data with templates. Connections:', data.map(c => ({ platform: c.platform, connected: c.connected, username: c.username })));

      const updatedAccountsPromises = socialAccounts.map(async (template) => {
        // Normalize platform names for comparison (case-insensitive)
        const connection = data?.find(c =>
          c.platform.toLowerCase() === template.platform.toLowerCase()
        );

        console.log(`[ConnectedAccountsPage] Template: ${template.platform}, Found connection:`, connection ? `YES (${connection.platform})` : 'NO');

        if (connection) {
          let postsCount = 0;
          let lastSync = connection.last_sync_at;

          // Fetch real posts count for connected accounts
          try {
            if (connection.platform.toLowerCase() === 'instagram') {
              const igUserId = connection.profile_data?.id || 'me';
              const insights = await instagramAnalytics.getAccountInsights(
                connection.access_token,
                igUserId
              );
              if (insights) {
                postsCount = insights.mediaCount;
              }
            } else if (connection.platform.toLowerCase() === 'facebook') {
              const pageId = connection.profile_data?.id;
              const insights = await facebookAnalytics.getPageInsights(
                connection.access_token,
                pageId
              );
              // Facebook posts count would need a separate API call
              // For now, we'll fetch recent posts and estimate
              const posts = await facebookAnalytics.getRecentPostMetrics(
                connection.access_token,
                pageId,
                100
              );
              postsCount = posts.length;
            }
          } catch (err) {
            console.error(`Error fetching posts count for ${connection.platform}:`, err);
          }

          return {
            ...template,
            connected: connection.connected,
            username: connection.username || '',
            followers: connection.followers_count || '0',
            dbId: connection.id,
            postsCount: connection.posts_count ? parseInt(connection.posts_count) : postsCount,
            lastSync,
          };
        }
        return template;
      });

      const updatedAccounts = await Promise.all(updatedAccountsPromises);
      setAccounts(updatedAccounts);
    } catch (err) {
      console.error('Error in loadConnections:', err);
      // Fallback to template accounts
      setAccounts(socialAccounts);
    }
  };

  const handleConnect = async (account: SocialAccount) => {
    setLoading({ ...loading, [account.id]: true });

    try {
      // Map platform names to match SocialPlatform type
      const platformMap: Record<string, string> = {
        'Instagram': 'instagram',
        'TikTok': 'tiktok',
        'YouTube': 'youtube',
        'X (Twitter)': 'twitter',
        'Facebook': 'facebook',
        'LinkedIn': 'linkedin',
        'Pinterest': 'pinterest',
        'Snapchat': 'snapchat',
        'WhatsApp': 'whatsapp',
        'Threads': 'threads',
        'Reddit': 'reddit',
        'Telegram': 'telegram'
      };

      const platform = platformMap[account.platform] as any;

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

      // Twitter not available - OAuth 2.0 too complex for now
      if (platform === 'twitter') {
        const message = `🚫 Twitter/X non disponible pour le moment\n\n` +
          `Twitter/X OAuth 2.0 nécessite une configuration complexe:\n\n` +
          `1. PKCE avec SHA-256 (Proof Key for Code Exchange)\n` +
          `2. Gestion stricte des redirect URIs\n` +
          `3. Cross-Origin-Opener-Policy complexe\n` +
          `4. Plan Free limite à lecture seule (pas de tweets)\n\n` +
          `Configuration en cours de débogage.\n\n` +
          `➡️ Twitter/X sera disponible dans une prochaine version.\n` +
          `➡️ Pour le moment, utilisez les autres plateformes (TikTok, YouTube, Facebook).`;

        alert(message);
        setLoading({ ...loading, [account.id]: false });
        return;
      }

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
        const message = `🚫 Threads non disponible en mode Développement\n\n` +
          `Threads appartient à Meta/Facebook et nécessite:\n\n` +
          `1. Facebook App Review (permissions threads_basic, threads_content_publish)\n` +
          `2. Compte Instagram lié (Threads est lié à Instagram)\n` +
          `3. API Threads séparée nécessitant validation Meta\n\n` +
          `Même système que Instagram - nécessite App Review.\n\n` +
          `➡️ Pour le moment, utilisez Facebook directement.\n` +
          `➡️ Threads sera disponible après Facebook App Review.`;

        alert(message);
        setLoading({ ...loading, [account.id]: false });
        return;
      }

      console.log(`Initiating OAuth for ${platform}`);

      // Initiate OAuth flow - this will redirect the user
      await oauthManager.initiateOAuth(platform);

    } catch (err: any) {
      console.error('Error in handleConnect:', err);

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
        // Use lowercase platform name to match database
        const platformName = account.platform.toLowerCase();

        const { error } = await supabase
          .from('social_connections')
          .delete()
          .eq('platform', platformName);

        if (error) {
          console.error('Error disconnecting account:', error);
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
      console.error('Error in handleDisconnect:', err);
      alert(t('dashboard.pages.connected_accounts.alerts.generic_error'));
    } finally {
      setLoading({ ...loading, [account.id]: false });
    }
  };

  const handleRefresh = async (account: SocialAccount) => {
    setLoading({ ...loading, [account.id]: true });

    try {
      // Use lowercase platform name to match database
      const platformName = account.platform.toLowerCase();

      // Récupérer les données de connexion depuis Supabase
      const { data: connection, error: fetchError } = await supabase
        .from('social_connections')
        .select('*')
        .eq('platform', platformName)
        .single();

      if (fetchError || !connection) {
        console.error('Error fetching connection:', fetchError);
        showToast(t('dashboard.pages.connected_accounts.alerts.refresh_error'), 'error');
        setLoading({ ...loading, [account.id]: false });
        return;
      }

      // Récupérer les nouvelles données du profil depuis l'API
      console.log(`[Refresh] Fetching fresh profile data for ${platformName}...`);
      const profile = await oauthManager.getUserProfile(platformName as any, connection.access_token);

      if (!profile) {
        showToast('Impossible de récupérer les données du profil', 'error');
        setLoading({ ...loading, [account.id]: false });
        return;
      }

      console.log(`[Refresh] Profile data received:`, profile);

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
        // Ajoutez d'autres plateformes ici...
      }

      console.log(`[Refresh] Extracted data:`, { followersCount, postsCount });

      // Mettre à jour dans Supabase
      const { error: updateError } = await supabase
        .from('social_connections')
        .update({
          followers_count: followersCount,
          posts_count: postsCount,
          last_sync_at: new Date().toISOString()
        })
        .eq('platform', platformName);

      if (updateError) {
        console.error('Error updating connection:', updateError);
        showToast(t('dashboard.pages.connected_accounts.alerts.refresh_error'), 'error');
      } else {
        showToast(`Données de ${account.platform} mises à jour!`, 'success');
        await loadConnections();
      }
    } catch (err) {
      console.error('Error in handleRefresh:', err);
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
        <Button
          onClick={() => setShowAddAccountDialog(true)}
          style={{
            background: theme === 'light'
              ? 'linear-gradient(135deg, #FFC327 0%, #FFB800 100%)'
              : 'linear-gradient(135deg, #D4AF37 0%, #B8941E 100%)',
            color: theme === 'light' ? '#1A1406' : '#000000',
            fontWeight: '600',
            boxShadow: theme === 'light'
              ? '0 4px 12px rgba(255, 195, 39, 0.3)'
              : '0 4px 12px rgba(212, 175, 55, 0.3)',
            border: 'none',
            transition: 'all 0.3s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = theme === 'light'
              ? '0 6px 20px rgba(255, 195, 39, 0.4)'
              : '0 6px 20px rgba(212, 175, 55, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = theme === 'light'
              ? '0 4px 12px rgba(255, 195, 39, 0.3)'
              : '0 4px 12px rgba(212, 175, 55, 0.3)';
          }}
        >
          <Plus className="w-4 h-4 mr-2" />
          {t('dashboard.pages.connected_accounts.add_account_button')}
        </Button>
      </motion.div>

      {/* Project Manager Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mb-8"
      >
        <ProjectManager />
      </motion.div>

      {/* Connected Accounts List */}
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
                        onClick={() => handleConnect(account)}
                        disabled={isLoading}
                        style={{
                          background: theme === 'light'
                            ? 'linear-gradient(135deg, #FFC327 0%, #FFB800 100%)'
                            : 'linear-gradient(135deg, #D4AF37 0%, #B8941E 100%)',
                          color: theme === 'light' ? '#1A1406' : '#000000',
                          fontWeight: '600',
                          boxShadow: theme === 'light'
                            ? '0 4px 12px rgba(255, 195, 39, 0.3)'
                            : '0 4px 12px rgba(212, 175, 55, 0.3)',
                          border: 'none',
                          transition: 'all 0.3s ease',
                        }}
                        onMouseEnter={(e) => {
                          if (!isLoading) {
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = theme === 'light'
                              ? '0 6px 20px rgba(255, 195, 39, 0.4)'
                              : '0 6px 20px rgba(212, 175, 55, 0.4)';
                          }
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = theme === 'light'
                            ? '0 4px 12px rgba(255, 195, 39, 0.3)'
                            : '0 4px 12px rgba(212, 175, 55, 0.3)';
                        }}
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
                        handleConnect(account);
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

      </div>
    </>
  );
}

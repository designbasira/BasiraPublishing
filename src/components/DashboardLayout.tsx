import { useState, useEffect, useCallback, useRef, lazy, Suspense } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard,
  PenSquare,
  Image,
  Link2,
  BarChart3,
  Search,
  Settings,
  Sparkles,
  Menu,
  X,
  LogOut,
  Loader2,
  Calendar,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { getSupabaseClient } from "../api/supabaseClient";
import { useTheme } from "../contexts/ThemeContext";
import { ThemeToggle } from "./ThemeToggle";
import { NotificationCenter } from "./NotificationCenter";
import { TokenStatusAlert } from "./TokenStatusAlert";
import { RealtimeAlertsBadge } from "./dashboard/RealtimeAlertsBadge";
import { supabase } from "../lib/supabase";
import { createModuleLogger } from "../utils/logger";

const log = createModuleLogger('DashboardLayout');

// Lazy load all dashboard pages for better performance
const DashboardPage = lazy(() => import("./DashboardPage").then(m => ({ default: m.DashboardPage })));
const CreatePostPage = lazy(() => import("./CreatePostPage").then(m => ({ default: m.CreatePostPage })));
const CalendarPage = lazy(() => import("./CalendarPage").then(m => ({ default: m.CalendarPage })));
const MediaLibraryPage = lazy(() => import("./MediaLibraryPage").then(m => ({ default: m.MediaLibraryPage })));
const ConnectedAccountsPage = lazy(() => import("./ConnectedAccountsPage").then(m => ({ default: m.ConnectedAccountsPage })));
const AnalyticsPage = lazy(() => import("./AnalyticsPage").then(m => ({ default: m.AnalyticsPage })));
const KeywordResearchPage = lazy(() => import("./KeywordResearchPage").then(m => ({ default: m.KeywordResearchPage })));
const SettingsPage = lazy(() => import("./SettingsPage").then(m => ({ default: m.SettingsPage })));
const ApiDocsPage = lazy(() => import("./ApiDocsPage").then(m => ({ default: m.ApiDocsPage })));
const OAuthCallback = lazy(() => import("./OAuthCallback").then(m => ({ default: m.OAuthCallback })));
const PrivacyPolicyPage = lazy(() => import("./PrivacyPolicyPage").then(m => ({ default: m.PrivacyPolicyPage })));
const TermsOfServicePage = lazy(() => import("./TermsOfServicePage").then(m => ({ default: m.TermsOfServicePage })));
const DataDeletionPage = lazy(() => import("./DataDeletionPage").then(m => ({ default: m.DataDeletionPage })));

// Loading spinner component for Suspense fallback with timeout
const PageLoader = () => {
  const [showRetry, setShowRetry] = useState(false);

  useEffect(() => {
    // If loading takes more than 8 seconds, show retry button
    const timeout = setTimeout(() => {
      setShowRetry(true);
    }, 8000);

    return () => clearTimeout(timeout);
  }, []);

  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div className="flex items-center justify-center h-full min-h-[400px]">
      <div className="text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3" style={{ color: 'var(--accent-primary)' }} />
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Chargement...</p>
        {showRetry && (
          <button
            onClick={handleRetry}
            className="mt-4 px-4 py-2 rounded-lg text-sm font-medium"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--bg-primary)',
            }}
          >
            Actualiser la page
          </button>
        )}
      </div>
    </div>
  );
};

type Page =
  | "dashboard"
  | "create"
  | "calendar"
  | "media"
  | "accounts"
  | "analytics"
  | "keywords"
  | "settings"
  | "api-docs"
  | "oauth-callback"
  | "privacy-policy"
  | "terms-of-service"
  | "data-deletion";

export default function App() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { id: "accounts" as Page, path: "/projets", label: t('dashboard.nav.projects'), icon: Link2 },
    {
      id: "dashboard" as Page,
      path: "/dashboard",
      label: t('dashboard.nav.dashboard'),
      icon: LayoutDashboard,
    },
    { id: "create" as Page, path: "/creer", label: t('dashboard.nav.create'), icon: PenSquare },
    { id: "calendar" as Page, path: "/calendrier", label: t('dashboard.nav.calendar', 'Calendrier'), icon: Calendar },
    { id: "media" as Page, path: "/media", label: t('dashboard.nav.media'), icon: Image },
    {
      id: "analytics" as Page,
      path: "/analytics",
      label: t('dashboard.nav.analytics'),
      icon: BarChart3,
    },
    { id: "keywords" as Page, path: "/mots-cles", label: t('dashboard.nav.keywords'), icon: Search },
    {
      id: "settings" as Page,
      path: "/parametres",
      label: t('dashboard.nav.settings'),
      icon: Settings,
    },
  ];

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [userLoading, setUserLoading] = useState(true);
  const isMountedRef = useRef(true);

  // Process scheduled posts when user loads the app
  const processScheduledPosts = useCallback(async () => {
    try {
      log.debug('Checking for scheduled posts to process...');

      // Call the Edge Function to process scheduled posts
      const { data, error } = await supabase.functions.invoke('process-scheduled-posts');

      if (error) {
        log.error('Error processing scheduled posts:', error);
        return;
      }

      if (data?.processed > 0) {
        log.info(`Processed ${data.processed} scheduled posts`, data);
      } else {
        log.debug('No scheduled posts to process');
      }
    } catch (err) {
      log.error('Exception processing scheduled posts:', err);
    }
  }, []);

  // Récupérer l'utilisateur connecté
  useEffect(() => {
    isMountedRef.current = true;

    async function loadUser() {
      try {
        const supabaseClient = getSupabaseClient();
        const { data: { user } } = await supabaseClient.auth.getUser();

        if (!isMountedRef.current) return;

        if (user) {
          log.debug('User logged in:', user);
          setUser(user);

          // Process scheduled posts when user is loaded
          processScheduledPosts();

          // Set up interval to check every minute
          const interval = setInterval(processScheduledPosts, 60000);

          // Cleanup interval on unmount
          return () => clearInterval(interval);
        } else {
          log.debug('No user logged in');
        }
      } catch (error) {
        log.error('Error loading user:', error);
      } finally {
        if (isMountedRef.current) {
          setUserLoading(false);
        }
      }
    }

    loadUser();

    return () => {
      isMountedRef.current = false;
    };
  }, [processScheduledPosts]);

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      setSidebarOpen(!mobile);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const renderPage = () => {
    const path = location.pathname;
    log.debug('renderPage called with path:', path);

    // Handle OAuth callback route
    if (path.startsWith('/auth/callback')) {
      log.debug('Rendering OAuthCallback');
      return <OAuthCallback />;
    }

    // Handle public pages
    if (path.includes('/privacy') || path.includes('/privacy-policy')) {
      return <PrivacyPolicyPage />;
    }
    if (path.includes('/terms') || path.includes('/terms-of-service')) {
      return <TermsOfServicePage />;
    }
    if (path.includes('/data-deletion')) {
      return <DataDeletionPage />;
    }

    // Handle API docs page explicitly
    if (path === '/api-docs' || path.startsWith('/api-docs')) {
      log.debug('Rendering ApiDocsPage');
      return <ApiDocsPage />;
    }

    // Handle dashboard pages
    // Check for /projets/:projectId route first
    if (path.startsWith('/projets/')) {
      log.debug('Rendering ConnectedAccountsPage for project path:', path);
      return <ConnectedAccountsPage />;
    }

    switch (path) {
      case "/dashboard":
        log.debug('Rendering DashboardPage');
        return <DashboardPage />;
      case "/creer":
        return <CreatePostPage />;
      case "/calendrier":
        log.debug('Rendering CalendarPage');
        return <CalendarPage />;
      case "/media":
        return <MediaLibraryPage />;
      case "/projets":
        log.debug('Rendering ConnectedAccountsPage for /projets');
        return <ConnectedAccountsPage />;
      case "/analytics":
        return <AnalyticsPage />;
      case "/mots-cles":
        return <KeywordResearchPage />;
      case "/parametres":
        // key force le remontage du composant à chaque navigation
        return <SettingsPage key={`settings-${Date.now()}`} />;
      case "/api-docs":
        return <ApiDocsPage />;
      default:
        log.debug('Rendering DEFAULT (ConnectedAccountsPage/Projects) for path:', path);
        return <ConnectedAccountsPage />;
    }
  };

  const handleNavClick = useCallback((path: string) => {
    navigate(path);
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [navigate, isMobile]);

  // Fonction de déconnexion
  const handleLogout = useCallback(async () => {
    log.debug('Logout button clicked');
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase.auth.signOut();

      if (error) {
        log.error('Supabase signOut error:', error);
      }

      log.debug('User logged out successfully');

      // Nettoyer le localStorage
      localStorage.removeItem('sb-auth-token');
      localStorage.removeItem('supabase.auth.token');

      // Rediriger vers la page d'accueil
      window.location.href = '/';
    } catch (error) {
      log.error('Error logging out:', error);
      // Fallback: forcer la redirection même en cas d'erreur
      localStorage.clear();
      window.location.href = '/';
    }
  }, []);

  // Fonction pour obtenir les initiales
  const getUserInitials = () => {
    if (!user) return "??";

    const firstName = user.user_metadata?.first_name || "";
    const lastName = user.user_metadata?.last_name || "";

    if (firstName && lastName) {
      return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    }

    if (user.email) {
      return user.email.charAt(0).toUpperCase();
    }

    return "U";
  };

  // Fonction pour obtenir le nom complet
  const getUserFullName = () => {
    if (!user) return t('dashboard.layout.user');

    const firstName = user.user_metadata?.first_name || "";
    const lastName = user.user_metadata?.last_name || "";

    if (firstName && lastName) {
      return `${firstName} ${lastName}`;
    }

    if (firstName) return firstName;
    if (lastName) return lastName;

    return user.email?.split('@')[0] || t('dashboard.layout.user');
  };

  // Hide sidebar for OAuth callback page and public pages
  const path = location.pathname;
  const showSidebar = !path.startsWith('/auth/callback') &&
                      !path.includes('/privacy') &&
                      !path.includes('/terms') &&
                      !path.includes('/data-deletion');

  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* Mobile Backdrop */}
      {showSidebar && (
        <AnimatePresence>
          {isMobile && sidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 backdrop-blur-sm z-40 lg:hidden"
              style={{
                backgroundColor: theme === 'light'
                  ? 'rgba(60, 42, 24, 0.6)'
                  : 'rgba(0, 0, 0, 0.6)',
              }}
            />
          )}
        </AnimatePresence>
      )}

      {/* Sidebar */}
      {showSidebar && (
        <AnimatePresence mode="wait">
          {sidebarOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: "spring", damping: 20 }}
            className={`w-[280px] flex flex-col h-screen ${
              isMobile ? "fixed inset-y-0 left-0 z-50" : "relative"
            }`}
            style={{
              backgroundColor: theme === 'light'
                ? 'var(--bg-tertiary)'
                : 'var(--bg-secondary)',
              borderRight: `1px solid var(--border-primary)`,
              backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
              maxHeight: '100vh',
            }}
          >
            {/* Logo + Theme Toggle */}
            <div className="p-6 flex items-center justify-between" style={{ borderBottom: `1px solid var(--border-primary)` }}>
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center"
                  style={{
                    background: 'linear-gradient(to bottom right, var(--gold-medium), var(--gold-light))',
                    boxShadow: 'var(--glow-gold)',
                  }}
                >
                  <Sparkles className="w-6 h-6" style={{ color: 'var(--bg-primary)' }} />
                </div>
                <div>
                  <h2
                    className="font-bold text-xl"
                    style={{
                      backgroundImage: 'linear-gradient(to right, var(--gold-light), var(--gold-medium))',
                      backgroundClip: 'text',
                      WebkitBackgroundClip: 'text',
                      color: 'transparent',
                    }}
                  >
                    BasiraPublishing
                  </h2>
                  <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                    {t('dashboard.layout.pro_edition')}
                  </p>
                </div>
              </div>
              <ThemeToggle />
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                // Check if current path matches the nav item
                // Special case for /projets - also match /projets/:projectId
                const isActive = item.path === '/projets'
                  ? location.pathname === '/projets' || location.pathname.startsWith('/projets/')
                  : location.pathname === item.path;
                return (
                  <motion.button
                    key={item.id}
                    onClick={() => handleNavClick(item.path)}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all"
                    style={
                      isActive
                        ? {
                            backgroundColor: theme === 'light' ? '#FFFFFF' : 'var(--accent-primary-alpha)',
                            color: '#D19C05',
                            border: theme === 'light' ? '1px solid transparent' : '1px solid var(--accent-secondary)',
                            boxShadow: '0 0 12px rgba(209, 156, 5, 0.45)',
                          }
                        : {
                            backgroundColor: 'transparent',
                            color: theme === 'light' ? '#6B5A48' : 'var(--text-secondary)',
                            border: '1px solid transparent',
                          }
                    }
                    onMouseEnter={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.backgroundColor = 'var(--bg-elevated)';
                        e.currentTarget.style.color = 'var(--text-primary)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.color = theme === 'light' ? '#6B5A48' : 'var(--text-secondary)';
                      }
                    }}
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </motion.button>
                );
              })}
            </nav>

            {/* User Profile - always visible at bottom */}
            <div className="p-4 flex-shrink-0" style={{ borderTop: '1px solid var(--border-primary)' }}>
              {userLoading ? (
                <div className="flex items-center justify-center p-3">
                  <div
                    className="w-5 h-5 border-2 rounded-full animate-spin"
                    style={{
                      borderColor: 'var(--accent-primary)',
                      borderTopColor: 'transparent',
                    }}
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <div
                    className="flex items-center gap-3 p-3 rounded-lg"
                    style={{
                      backgroundColor: theme === 'light'
                        ? 'rgba(217, 207, 187, 0.4)'
                        : 'var(--bg-elevated)',
                    }}
                  >
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center font-semibold"
                      style={{
                        backgroundColor: 'var(--accent-primary-alpha)',
                        color: 'var(--accent-primary)',
                      }}
                    >
                      {getUserInitials()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="truncate" style={{ color: 'var(--text-primary)' }}>
                        {getUserFullName()}
                      </h4>
                      <p className="text-xs truncate" style={{ color: 'var(--text-tertiary)' }}>
                        {user?.email || t('dashboard.layout.no_email')}
                      </p>
                    </div>
                  </div>
                  <motion.button
                    onClick={handleLogout}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition-all"
                    style={{
                      backgroundColor: 'rgba(239, 68, 68, 0.1)',
                      color: '#ef4444',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.2)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
                    }}
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm font-medium">{t('dashboard.layout.logout')}</span>
                  </motion.button>
                </div>
              )}
            </div>
          </motion.aside>
          )}
        </AnimatePresence>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        {showSidebar && (
          <header
            className="h-16 flex items-center px-4 sm:px-6 gap-2 sm:gap-4"
            style={{
              borderBottom: '1px solid var(--border-primary)',
              backgroundColor: theme === 'light'
                ? 'rgba(217, 207, 187, 0.3)'
                : 'var(--bg-secondary)',
              backdropFilter: 'var(--blur-glass)',
            }}
          >
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg transition-colors"
            style={{ color: 'var(--text-primary)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'var(--bg-elevated)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            {sidebarOpen && !isMobile ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>

          <div className="flex-1" />

          {/* Quick Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <RealtimeAlertsBadge />
            <NotificationCenter />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-3 sm:px-4 py-2 rounded-lg transition-all"
              style={{
                backgroundColor: theme === 'light' ? '#FFFFFF' : 'var(--accent-primary-alpha)',
                color: theme === 'light' ? '#2A1F12' : 'var(--accent-primary)',
                border: theme === 'light' ? '1px solid #C8BDA9' : '1px solid var(--accent-secondary)',
              }}
              onMouseEnter={(e) => {
                if (theme === 'light') {
                  e.currentTarget.style.backgroundColor = '#F4EAD5';
                } else {
                  e.currentTarget.style.boxShadow = 'var(--glow-gold)';
                }
              }}
              onMouseLeave={(e) => {
                if (theme === 'light') {
                  e.currentTarget.style.backgroundColor = '#FFFFFF';
                } else {
                  e.currentTarget.style.boxShadow = 'none';
                }
              }}
              onFocus={(e) => {
                e.currentTarget.style.outline = theme === 'light' ? '2px solid rgba(209,156,5,0.35)' : 'none';
              }}
              onBlur={(e) => {
                e.currentTarget.style.outline = 'none';
              }}
              onClick={() => handleNavClick("/creer")}
            >
              <PenSquare className="w-4 h-4 sm:inline sm:mr-2" />
              <span className="hidden sm:inline">{t('dashboard.new_post')}</span>
            </motion.button>
          </div>
          </header>
        )}

        {/* Token Status Alert - Global monitoring */}
        {showSidebar && (
          <TokenStatusAlert
            autoRefresh={true}
            showDetails={false}
            className="mx-4 mt-2"
          />
        )}

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.15 }}
              className="h-full"
            >
              <Suspense fallback={<PageLoader />}>
                {renderPage()}
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Floating Gold Accent */}
      <div className="fixed top-0 right-0 w-64 h-64 sm:w-96 sm:h-96 bg-gold/5 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-0 left-0 w-64 h-64 sm:w-96 sm:h-96 bg-gold/3 rounded-full blur-3xl pointer-events-none" />

      {/* Mobile Bottom Navigation */}
      {isMobile && (
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          className="fixed bottom-0 left-0 right-0 z-30 lg:hidden"
          style={{
            backgroundColor: theme === 'light'
              ? 'rgba(217, 207, 187, 0.95)'
              : 'var(--bg-secondary)',
            borderTop: '1px solid var(--border-primary)',
            backdropFilter: 'var(--blur-glass)',
          }}
        >
          <nav className="flex items-center justify-around p-2">
            {navItems.slice(0, 5).map((item) => {
              const Icon = item.icon;
              // Special case for /projets - also match /projets/:projectId
              const isActive = item.path === '/projets'
                ? location.pathname === '/projets' || location.pathname.startsWith('/projets/')
                : location.pathname === item.path;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.path)}
                  className="flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all"
                  style={{
                    color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  }}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-xs">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </motion.div>
      )}
    </div>
  );
}
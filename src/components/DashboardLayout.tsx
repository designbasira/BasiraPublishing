import { useState, useEffect } from "react";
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
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { getSupabaseClient } from "../api/supabaseClient";
import { DashboardPage } from "./DashboardPage";
import { CreatePostPage } from "./CreatePostPage";
import { MediaLibraryPage } from "./MediaLibraryPage";
import { ConnectedAccountsPage } from "./ConnectedAccountsPage";
import { AnalyticsPage } from "./AnalyticsPage";
import { KeywordResearchPage } from "./KeywordResearchPage";
import { SettingsPage } from "./SettingsPage";
import { OAuthCallback } from "./OAuthCallback";
import { PrivacyPolicyPage } from "./PrivacyPolicyPage";
import { TermsOfServicePage } from "./TermsOfServicePage";
import { DataDeletionPage } from "./DataDeletionPage";

type Page =
  | "dashboard"
  | "create"
  | "media"
  | "accounts"
  | "analytics"
  | "keywords"
  | "settings"
  | "oauth-callback"
  | "privacy-policy"
  | "terms-of-service"
  | "data-deletion";

export default function App() {
  const { t } = useTranslation();

  const navItems = [
    {
      id: "dashboard" as Page,
      label: t('dashboard.nav.dashboard'),
      icon: LayoutDashboard,
    },
    { id: "create" as Page, label: t('dashboard.nav.create'), icon: PenSquare },
    { id: "media" as Page, label: t('dashboard.nav.media'), icon: Image },
    { id: "accounts" as Page, label: t('dashboard.nav.accounts'), icon: Link2 },
    {
      id: "analytics" as Page,
      label: t('dashboard.nav.analytics'),
      icon: BarChart3,
    },
    { id: "keywords" as Page, label: t('dashboard.nav.keywords'), icon: Search },
    {
      id: "settings" as Page,
      label: t('dashboard.nav.settings'),
      icon: Settings,
    },
  ];

  const [currentPage, setCurrentPage] =
    useState<Page>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [userLoading, setUserLoading] = useState(true);

  // Récupérer l'utilisateur connecté
  useEffect(() => {
    async function loadUser() {
      try {
        const supabase = getSupabaseClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (user) {
          console.log("[Dashboard] User logged in:", user);
          setUser(user);
        } else {
          console.log("[Dashboard] No user logged in");
          // Optionnel : rediriger vers la page de connexion
          // window.location.href = '/';
        }
      } catch (error) {
        console.error("[Dashboard] Error loading user:", error);
      } finally {
        setUserLoading(false);
      }
    }

    loadUser();
  }, []);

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

  // Check if we're on OAuth callback route or public pages
  useEffect(() => {
    const checkUrlAndUpdatePage = () => {
      const urlParams = new URLSearchParams(window.location.search);
      const path = window.location.pathname;

      console.log('[DashboardLayout] Checking URL:', { path, search: window.location.search });

      // Check for public pages (privacy policy, terms of service, data deletion)
      if (path.includes('/privacy') || path.includes('/privacy-policy')) {
        console.log('[DashboardLayout] Setting page to: privacy-policy');
        setCurrentPage("privacy-policy");
      } else if (path.includes('/terms') || path.includes('/terms-of-service')) {
        console.log('[DashboardLayout] Setting page to: terms-of-service');
        setCurrentPage("terms-of-service");
      } else if (path.includes('/data-deletion')) {
        console.log('[DashboardLayout] Setting page to: data-deletion');
        setCurrentPage("data-deletion");
      } else if (path.includes('/auth/callback') || urlParams.has('code')) {
        // Check if URL contains OAuth callback parameters or path
        console.log('[DashboardLayout] Setting page to: oauth-callback');
        setCurrentPage("oauth-callback");
      }

      // Support for page query parameter (higher priority)
      const page = urlParams.get('page');
      if (page && page !== 'oauth-callback') {
        console.log('[DashboardLayout] Setting page from query param:', page);
        setCurrentPage(page as Page);
      }
    };

    // Check immediately on mount
    checkUrlAndUpdatePage();

    // Also check when the URL changes (popstate event)
    window.addEventListener('popstate', checkUrlAndUpdatePage);

    // Cleanup
    return () => {
      window.removeEventListener('popstate', checkUrlAndUpdatePage);
    };
  }, []);

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <DashboardPage />;
      case "create":
        return <CreatePostPage />;
      case "media":
        return <MediaLibraryPage />;
      case "accounts":
        return <ConnectedAccountsPage />;
      case "analytics":
        return <AnalyticsPage />;
      case "keywords":
        return <KeywordResearchPage />;
      case "settings":
        return <SettingsPage />;
      case "oauth-callback":
        // Ne pas passer onComplete pour forcer la redirection avec window.location.replace
        // Cela permet de conserver le paramètre ?page=accounts dans l'URL
        return <OAuthCallback />;
      case "privacy-policy":
        return <PrivacyPolicyPage />;
      case "terms-of-service":
        return <TermsOfServicePage />;
      case "data-deletion":
        return <DataDeletionPage />;
      default:
        return <DashboardPage />;
    }
  };

  const handleNavClick = (pageId: Page) => {
    setCurrentPage(pageId);
    if (isMobile) {
      setSidebarOpen(false);
    }
  };

  // Fonction de déconnexion
  const handleLogout = async () => {
    try {
      const supabase = getSupabaseClient();
      await supabase.auth.signOut();
      console.log("[Dashboard] User logged out");
      // Rediriger vers la page d'accueil
      window.location.href = '/';
    } catch (error) {
      console.error("[Dashboard] Error logging out:", error);
    }
  };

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
  const showSidebar = !["oauth-callback", "privacy-policy", "terms-of-service", "data-deletion"].includes(currentPage);

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Mobile Backdrop */}
      {showSidebar && (
        <AnimatePresence>
          {isMobile && sidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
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
            className={`w-[280px] bg-card border-r border-border flex flex-col ${
              isMobile ? "fixed inset-y-0 left-0 z-50" : "relative"
            }`}
          >
            {/* Logo */}
            <div className="p-6 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg gold-gradient flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-background" />
                </div>
                <div>
                  <h2 className="text-gold-gradient">
                    BasiraPublishing
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {t('dashboard.layout.pro_edition')}
                  </p>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
                return (
                  <motion.button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                      isActive
                        ? "bg-gold/10 text-gold border border-gold/30 gold-glow"
                        : "hover:bg-secondary text-muted-foreground hover:text-foreground"
                    }`}
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </motion.button>
                );
              })}
            </nav>

            {/* User Profile */}
            <div className="p-4 border-t border-border">
              {userLoading ? (
                <div className="flex items-center justify-center p-3">
                  <div className="w-5 h-5 border-2 border-gold border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50">
                    <div className="w-10 h-10 rounded-full bg-gold/20 flex items-center justify-center text-gold font-semibold">
                      {getUserInitials()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="truncate">{getUserFullName()}</h4>
                      <p className="text-xs text-muted-foreground truncate">
                        {user?.email || t('dashboard.layout.no_email')}
                      </p>
                    </div>
                  </div>
                  <motion.button
                    onClick={handleLogout}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-red-500/10 text-red-500 border border-red-500/30 hover:bg-red-500/20 transition-all"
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
          <header className="h-16 border-b border-border bg-card/50 backdrop-blur-sm flex items-center px-4 sm:px-6 gap-2 sm:gap-4">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-secondary rounded-lg transition-colors"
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
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-3 sm:px-4 py-2 rounded-lg bg-gold/10 text-gold border border-gold/30 hover:gold-glow transition-all"
              onClick={() => handleNavClick("create")}
            >
              <PenSquare className="w-4 h-4 sm:inline sm:mr-2" />
              <span className="hidden sm:inline">{t('dashboard.new_post')}</span>
            </motion.button>
          </div>
          </header>
        )}

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              {renderPage()}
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
          className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-30 lg:hidden"
        >
          <nav className="flex items-center justify-around p-2">
            {navItems.slice(0, 5).map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all ${
                    isActive
                      ? "text-gold"
                      : "text-muted-foreground"
                  }`}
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
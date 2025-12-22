import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState, useRef, useCallback, lazy, Suspense } from "react";
import { supabase } from "./lib/supabase";
import { CookieConsentBanner } from "./components/CookieConsentBanner";
import { createModuleLogger } from "./utils/logger";

const log = createModuleLogger('App');

// Lazy load all pages for better code splitting
const LandingPage = lazy(() => import("./pages/LandingPage").then(m => ({ default: m.LandingPage })));
const DashboardLayout = lazy(() => import("./components/DashboardLayout"));
const ProtectedRoute = lazy(() => import("./components/ProtectedRoute").then(m => ({ default: m.ProtectedRoute })));

// Legal pages - lazy loaded
const PrivacyPolicyPage = lazy(() => import("./pages/legal/PrivacyPolicyPage").then(m => ({ default: m.PrivacyPolicyPage })));
const TermsOfServicePage = lazy(() => import("./pages/legal/TermsOfServicePage").then(m => ({ default: m.TermsOfServicePage })));
const CookiePolicyPage = lazy(() => import("./pages/legal/CookiePolicyPage").then(m => ({ default: m.CookiePolicyPage })));
const DataDeletionInstructionsPage = lazy(() => import("./pages/legal/DataDeletionInstructionsPage").then(m => ({ default: m.DataDeletionInstructionsPage })));
const LegalNoticePage = lazy(() => import("./pages/legal/LegalNoticePage").then(m => ({ default: m.LegalNoticePage })));
const SupportPage = lazy(() => import("./pages/legal/SupportPage").then(m => ({ default: m.SupportPage })));
const AboutPage = lazy(() => import("./pages/legal/AboutPage").then(m => ({ default: m.AboutPage })));

// Public pages - lazy loaded
const DataDeletionCallbackPage = lazy(() => import("./pages/DataDeletionCallbackPage").then(m => ({ default: m.DataDeletionCallbackPage })));
const DeletionStatusPage = lazy(() => import("./pages/DeletionStatusPage").then(m => ({ default: m.DeletionStatusPage })));
const RoadmapPage = lazy(() => import("./pages/RoadmapPage").then(m => ({ default: m.RoadmapPage })));
const ChangelogPage = lazy(() => import("./pages/ChangelogPage").then(m => ({ default: m.ChangelogPage })));
const DocumentationPage = lazy(() => import("./pages/DocumentationPage").then(m => ({ default: m.DocumentationPage })));
const GuidesPage = lazy(() => import("./pages/GuidesPage").then(m => ({ default: m.GuidesPage })));
const APIPage = lazy(() => import("./pages/APIPage").then(m => ({ default: m.APIPage })));

// Page loading spinner
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen bg-background">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold mx-auto mb-4"></div>
      <p className="text-muted-foreground">Chargement...</p>
    </div>
  </div>
);

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [shouldRedirectToDashboard, setShouldRedirectToDashboard] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const isMountedRef = useRef(true);
  const authCheckCompleteRef = useRef(false);

  // Handle Telegram OAuth redirect - Telegram returns data in hash fragment
  useEffect(() => {
    const hashFragment = window.location.hash;
    if (hashFragment && hashFragment.includes('tgAuthResult=')) {
      log.debug('Telegram auth data detected, redirecting to callback...');
      const savedPlatform = sessionStorage.getItem('oauth_platform');
      if (savedPlatform === 'telegram') {
        window.location.href = '/auth/callback/telegram' + hashFragment;
      }
    }
  }, []);

  // Fonction stable pour vérifier si l'utilisateur existe
  const checkUserExists = useCallback(async (): Promise<boolean> => {
    if (!isMountedRef.current) return false;

    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();

      if (!isMountedRef.current) return false;

      if (userError || !userData?.user) {
        log.debug('User no longer exists, signing out...', userError?.message);
        localStorage.clear();
        sessionStorage.clear();
        await supabase.auth.signOut();
        if (isMountedRef.current) {
          setIsAuthenticated(false);
        }
        return false;
      }

      return true;
    } catch (error) {
      log.error('Error checking user existence:', error);
      return true;
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    authCheckCompleteRef.current = false;

    // Initialisation de l'auth - une seule fois
    const initializeAuth = async () => {
      // Timeout de sécurité pour éviter le blocage infini
      const timeoutId = setTimeout(() => {
        log.warn('Auth initialization timeout - forcing unauthenticated state');
        if (isMountedRef.current && !authCheckCompleteRef.current) {
          setIsAuthenticated(false);
          authCheckCompleteRef.current = true;
          setAuthReady(true);
        }
      }, 10000); // 10 secondes max

      try {
        log.debug('Starting auth initialization...');
        const { data: { session } } = await supabase.auth.getSession();
        log.debug('Got session:', session ? 'yes' : 'no');

        if (!isMountedRef.current) {
          clearTimeout(timeoutId);
          return;
        }

        if (session?.user) {
          const exists = await checkUserExists();
          if (!isMountedRef.current) {
            clearTimeout(timeoutId);
            return;
          }

          if (exists) {
            setIsAuthenticated(true);
          }
        } else {
          setIsAuthenticated(false);
        }
      } catch (error) {
        log.error('Failed to fetch session:', error);
        if (isMountedRef.current) {
          setIsAuthenticated(false);
        }
      } finally {
        clearTimeout(timeoutId);
        if (isMountedRef.current) {
          authCheckCompleteRef.current = true;
          setAuthReady(true);
        }
      }
    };

    // Lancer l'initialisation
    initializeAuth();

    // Écouter les changements d'auth
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!isMountedRef.current) return;

      log.debug('Auth state changed:', event);

      // SIGNED_IN est critique - toujours le traiter (OAuth callback)
      if (event === 'SIGNED_IN' && session) {
        log.debug('User signed in via OAuth');
        setIsAuthenticated(true);
        setShouldRedirectToDashboard(true);
        authCheckCompleteRef.current = true;
        setAuthReady(true);
        return;
      }

      if (event === 'SIGNED_OUT') {
        setIsAuthenticated(false);
        setShouldRedirectToDashboard(false);
        return;
      }

      // Ignorer les autres événements pendant l'initialisation
      if (!authCheckCompleteRef.current) {
        log.debug('Auth event ignored during init:', event);
        return;
      }

      // Pour les événements de maintenance, ne pas changer l'état
      if (event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        return;
      }

      // INITIAL_SESSION est géré par initializeAuth()
      if (event === 'INITIAL_SESSION') {
        return;
      }

      setIsAuthenticated(!!session);
    });

    // Vérifier périodiquement si l'utilisateur existe (toutes les 60 secondes)
    const intervalId = setInterval(async () => {
      if (!isMountedRef.current || !authCheckCompleteRef.current) return;

      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user && isMountedRef.current) {
        await checkUserExists();
      }
    }, 60000);

    return () => {
      isMountedRef.current = false;
      subscription.unsubscribe();
      clearInterval(intervalId);
    };
  }, [checkUserExists]);

  // Show loading state while checking authentication
  if (isAuthenticated === null) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold mx-auto mb-4"></div>
          <p className="text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  // Protected dashboard route element
  const protectedDashboard = (
    <Suspense fallback={<PageLoader />}>
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    </Suspense>
  );

  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Landing Page - Always accessible, but redirect to projects after login */}
          <Route
            path="/"
            element={
              shouldRedirectToDashboard ? <Navigate to="/projets" replace /> : <LandingPage />
            }
          />

          {/* Dashboard Routes - Protected (all use same layout) */}
          <Route path="/dashboard" element={protectedDashboard} />
          <Route path="/creer" element={protectedDashboard} />
          <Route path="/calendrier" element={protectedDashboard} />
          <Route path="/media" element={protectedDashboard} />
          <Route path="/projets" element={protectedDashboard} />
          <Route path="/projets/:projectId" element={protectedDashboard} />
          <Route path="/analytics" element={protectedDashboard} />
          <Route path="/mots-cles" element={protectedDashboard} />
          <Route path="/parametres" element={protectedDashboard} />
          <Route path="/api-docs" element={protectedDashboard} />
          <Route path="/auth/callback/:platform" element={protectedDashboard} />

          {/* Redirect old /comptes URL to /projets */}
          <Route path="/comptes" element={<Navigate to="/projets" replace />} />
          <Route path="/comptes/:projectId" element={<Navigate to="/projets" replace />} />

          {/* Public Legal Pages - accessible sans authentification */}
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms-of-service" element={<TermsOfServicePage />} />
          <Route path="/cookies" element={<CookiePolicyPage />} />
          <Route path="/data-deletion-instructions" element={<DataDeletionInstructionsPage />} />
          <Route path="/legal-notice" element={<LegalNoticePage />} />
          <Route path="/data-deletion" element={<DataDeletionCallbackPage />} />
          <Route path="/deletion-status" element={<DeletionStatusPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="/about" element={<AboutPage />} />

          {/* Public Resource Pages */}
          <Route path="/roadmap" element={<RoadmapPage />} />
          <Route path="/changelog" element={<ChangelogPage />} />
          <Route path="/documentation" element={<DocumentationPage />} />
          <Route path="/guides" element={<GuidesPage />} />
          <Route path="/api" element={<APIPage />} />

          {/* Redirects for old URLs */}
          <Route path="/privacy" element={<Navigate to="/privacy-policy" replace />} />
          <Route path="/terms" element={<Navigate to="/terms-of-service" replace />} />

          {/* Catch all - redirect to landing */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>

      {/* Cookie Consent Banner - Affiché sur toutes les pages */}
      <CookieConsentBanner />
    </BrowserRouter>
  );
}

export default App;

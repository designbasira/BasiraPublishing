import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState, useRef, useCallback } from "react";
import { LandingPage } from "./pages/LandingPage";
import DashboardLayout from "./components/DashboardLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { supabase } from "./lib/supabase";
import { PrivacyPolicyPage } from "./pages/legal/PrivacyPolicyPage";
import { TermsOfServicePage } from "./pages/legal/TermsOfServicePage";
import { CookiePolicyPage } from "./pages/legal/CookiePolicyPage";
import { DataDeletionInstructionsPage } from "./pages/legal/DataDeletionInstructionsPage";
import { LegalNoticePage } from "./pages/legal/LegalNoticePage";
import { DataDeletionCallbackPage } from "./pages/DataDeletionCallbackPage";
import { DeletionStatusPage } from "./pages/DeletionStatusPage";
import { SupportPage } from "./pages/legal/SupportPage";
import { AboutPage } from "./pages/legal/AboutPage";
import { RoadmapPage } from "./pages/RoadmapPage";
import { ChangelogPage } from "./pages/ChangelogPage";
import { DocumentationPage } from "./pages/DocumentationPage";
import { GuidesPage } from "./pages/GuidesPage";
import { APIPage } from "./pages/APIPage";
import { CookieConsentBanner } from "./components/CookieConsentBanner";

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
      console.log('[App] Telegram auth data detected, redirecting to callback...');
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
        console.log('[App] User no longer exists, signing out...', userError?.message);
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
      console.error('[App] Error checking user existence:', error);
      return true;
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    authCheckCompleteRef.current = false;

    // Initialisation de l'auth - une seule fois
    const initializeAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();

        if (!isMountedRef.current) return;

        if (session?.user) {
          const exists = await checkUserExists();
          if (!isMountedRef.current) return;

          if (exists) {
            setIsAuthenticated(true);
          }
        } else {
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('[App] Failed to fetch session:', error);
        if (isMountedRef.current) {
          setIsAuthenticated(false);
        }
      } finally {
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

      console.log('[App] Auth state changed:', event);

      // SIGNED_IN est critique - toujours le traiter (OAuth callback)
      if (event === 'SIGNED_IN' && session) {
        console.log('[App] User signed in via OAuth');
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
        console.log('[App] Auth event ignored during init:', event);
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

  return (
    <BrowserRouter>
      <Routes>
        {/* Landing Page - Always accessible, but redirect to projects after login */}
        <Route
          path="/"
          element={
            shouldRedirectToDashboard ? <Navigate to="/projets" replace /> : <LandingPage />
          }
        />

        {/* Dashboard Routes - Protected */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/creer"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/media"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/projets"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/projets/:projectId"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        />
        {/* Redirect old /comptes URL to /projets */}
        <Route path="/comptes" element={<Navigate to="/projets" replace />} />
        <Route path="/comptes/:projectId" element={<Navigate to="/projets" replace />} />
        <Route
          path="/analytics"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mots-cles"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/parametres"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/api-docs"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        />

        {/* OAuth Callback - requires authentication to complete */}
        <Route
          path="/auth/callback/:platform"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        />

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

      {/* Cookie Consent Banner - Affiché sur toutes les pages */}
      <CookieConsentBanner />
    </BrowserRouter>
  );
}

export default App;

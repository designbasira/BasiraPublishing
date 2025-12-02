import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { LandingPage } from "./pages/LandingPage";
import DashboardLayout from "./components/DashboardLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { supabase } from "./lib/supabase";
import { PrivacyPolicyPage } from "./pages/legal/PrivacyPolicyPage";
import { TermsOfServicePage } from "./pages/legal/TermsOfServicePage";
import { CookiePolicyPage } from "./pages/legal/CookiePolicyPage";
import { DataDeletionInstructionsPage } from "./pages/legal/DataDeletionInstructionsPage";
import { DataDeletionCallbackPage } from "./pages/DataDeletionCallbackPage";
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

  useEffect(() => {
    // Check initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsAuthenticated(!!session);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setIsAuthenticated(!!session);

      // Rediriger vers le dashboard uniquement lors d'une nouvelle connexion
      if (event === 'SIGNED_IN' && session) {
        setShouldRedirectToDashboard(true);
      } else if (event === 'SIGNED_OUT') {
        setShouldRedirectToDashboard(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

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
        <Route path="/data-deletion" element={<DataDeletionCallbackPage />} />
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

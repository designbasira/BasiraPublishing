# Rollback - Performance Optimization (2025-12-06)

Ce fichier contient les versions originales des fichiers modifiés lors de l'optimisation des performances.
En cas de problème, vous pouvez restaurer ces fichiers.

## Fichiers modifiés

1. `src/App.tsx`
2. `src/pages/LandingPage.tsx`
3. `src/lib/i18n.ts`
4. `vite.config.ts`

## Nouveaux fichiers à supprimer en cas de rollback

1. `src/components/LazySection.tsx`
2. `public/locales/*.json` (copie des fichiers de src/locales)

## Package à désinstaller

```bash
npm uninstall i18next-http-backend
```

---

## 1. src/App.tsx (ORIGINAL)

```tsx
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
```

---

## 2. src/pages/LandingPage.tsx (ORIGINAL)

```tsx
import { useState } from "react";
import { Header } from "../components/landing/Header";
import { HeroSection } from "../components/landing/HeroSection";
import { FeaturesSection } from "../components/landing/FeaturesSection";
import { MultiPlatformVisual } from "../components/landing/MultiPlatformVisual";
import { DashboardMockup } from "../components/landing/DashboardMockup";
import { PricingSection } from "../components/landing/PricingSection";
import { TestimonialsSection } from "../components/landing/TestimonialsSection";
import { FAQSection } from "../components/landing/FAQSection";
import { CTASection } from "../components/landing/CTASection";
import { Footer } from "../components/landing/Footer";
import { AuthModal } from "../components/landing/AuthModal";
import { ScrollToTop } from "../components/ScrollToTop";

interface LandingPageProps {
  onEnterApp?: () => void;
}

export function LandingPage({ onEnterApp }: LandingPageProps) {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");

  const handleOpenAuthModal = (mode: "login" | "signup") => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = () => {
    setAuthModalOpen(false);
    if (onEnterApp) {
      onEnterApp();
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      <Header onOpenAuthModal={handleOpenAuthModal} />

      <main>
        <HeroSection onOpenAuthModal={handleOpenAuthModal} />
        <FeaturesSection />
        <MultiPlatformVisual />
        <DashboardMockup />
        <PricingSection onOpenAuthModal={handleOpenAuthModal} />
        <TestimonialsSection />
        <div id="faq">
          <FAQSection />
        </div>
        <CTASection onOpenAuthModal={handleOpenAuthModal} />
      </main>

      <Footer />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        mode={authMode}
        onSwitchMode={setAuthMode}
        onSuccess={handleAuthSuccess}
      />

      <ScrollToTop />
    </div>
  );
}
```

---

## 3. src/lib/i18n.ts (ORIGINAL)

```typescript
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from '../locales/en.json';
import fr from '../locales/fr.json';
import es from '../locales/es.json';
import it from '../locales/it.json';
import ptBR from '../locales/pt-BR.json';
import zh from '../locales/zh.json';
import ja from '../locales/ja.json';
import ko from '../locales/ko.json';
import id from '../locales/id.json';

/**
 * Clé localStorage pour la langue
 * IMPORTANT: Utilisée par toute l'application (landing page + dashboard)
 */
export const LANGUAGE_STORAGE_KEY = 'basirapublishing_language';

/**
 * Récupère la langue sauvegardée ou détecte la langue du navigateur
 */
function getInitialLanguage(): string {
  // 1. Priorité: langue sauvegardée dans localStorage
  const savedLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
  if (savedLanguage) {
    console.log('[i18n] Langue chargée depuis localStorage:', savedLanguage);
    return savedLanguage;
  }

  // 2. Détecter la langue du navigateur
  const browserLang = navigator.language.toLowerCase();
  console.log('[i18n] Langue du navigateur:', browserLang);

  // Mapper les codes langue du navigateur vers nos codes
  const languageMap: Record<string, string> = {
    'fr': 'fr',
    'fr-fr': 'fr',
    'en': 'en',
    'en-us': 'en',
    'en-gb': 'en',
    'es': 'es',
    'es-es': 'es',
    'it': 'it',
    'it-it': 'it',
    'pt': 'pt-BR',
    'pt-br': 'pt-BR',
    'zh': 'zh',
    'zh-cn': 'zh',
    'ja': 'ja',
    'ja-jp': 'ja',
    'ko': 'ko',
    'ko-kr': 'ko',
    'id': 'id',
    'id-id': 'id',
  };

  const detectedLang = languageMap[browserLang] || languageMap[browserLang.split('-')[0]] || 'fr';
  console.log('[i18n] Langue détectée:', detectedLang);

  // Sauvegarder la langue détectée
  localStorage.setItem(LANGUAGE_STORAGE_KEY, detectedLang);

  return detectedLang;
}

/**
 * Change la langue et la sauvegarde
 */
export function changeLanguage(languageCode: string): Promise<void> {
  console.log('[i18n] Changement de langue vers:', languageCode);
  localStorage.setItem(LANGUAGE_STORAGE_KEY, languageCode);
  return i18n.changeLanguage(languageCode);
}

// Initialiser i18n avec la langue sauvegardée ou détectée
const initialLanguage = getInitialLanguage();

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      fr: { translation: fr },
      es: { translation: es },
      it: { translation: it },
      'pt-BR': { translation: ptBR },
      zh: { translation: zh },
      ja: { translation: ja },
      ko: { translation: ko },
      id: { translation: id },
    },
    lng: initialLanguage, // Utiliser la langue déterminée
    fallbackLng: 'fr',
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false, // Éviter les problèmes de chargement
    },
  });

console.log('[i18n] Initialisé avec la langue:', initialLanguage);

export default i18n;
```

---

## 4. vite.config.ts (ORIGINAL)

```typescript

  import { defineConfig } from 'vite';
  import react from '@vitejs/plugin-react-swc';
  import path from 'path';

  export default defineConfig({
    plugins: [react()],
    resolve: {
      extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
      alias: {
        'vaul@1.1.2': 'vaul',
        'sonner@2.0.3': 'sonner',
        'recharts@2.15.2': 'recharts',
        'react-resizable-panels@2.1.7': 'react-resizable-panels',
        'react-hook-form@7.55.0': 'react-hook-form',
        'react-day-picker@8.10.1': 'react-day-picker',
        'next-themes@0.4.6': 'next-themes',
        'lucide-react@0.487.0': 'lucide-react',
        'input-otp@1.4.2': 'input-otp',
        'embla-carousel-react@8.6.0': 'embla-carousel-react',
        'cmdk@1.1.1': 'cmdk',
        'class-variance-authority@0.7.1': 'class-variance-authority',
        '@radix-ui/react-tooltip@1.1.8': '@radix-ui/react-tooltip',
        '@radix-ui/react-toggle@1.1.2': '@radix-ui/react-toggle',
        '@radix-ui/react-toggle-group@1.1.2': '@radix-ui/react-toggle-group',
        '@radix-ui/react-tabs@1.1.3': '@radix-ui/react-tabs',
        '@radix-ui/react-switch@1.1.3': '@radix-ui/react-switch',
        '@radix-ui/react-slot@1.1.2': '@radix-ui/react-slot',
        '@radix-ui/react-slider@1.2.3': '@radix-ui/react-slider',
        '@radix-ui/react-separator@1.1.2': '@radix-ui/react-separator',
        '@radix-ui/react-select@2.1.6': '@radix-ui/react-select',
        '@radix-ui/react-scroll-area@1.2.3': '@radix-ui/react-scroll-area',
        '@radix-ui/react-radio-group@1.2.3': '@radix-ui/react-radio-group',
        '@radix-ui/react-progress@1.1.2': '@radix-ui/react-progress',
        '@radix-ui/react-popover@1.1.6': '@radix-ui/react-popover',
        '@radix-ui/react-navigation-menu@1.2.5': '@radix-ui/react-navigation-menu',
        '@radix-ui/react-menubar@1.1.6': '@radix-ui/react-menubar',
        '@radix-ui/react-label@2.1.2': '@radix-ui/react-label',
        '@radix-ui/react-hover-card@1.1.6': '@radix-ui/react-hover-card',
        '@radix-ui/react-dropdown-menu@2.1.6': '@radix-ui/react-dropdown-menu',
        '@radix-ui/react-dialog@1.1.6': '@radix-ui/react-dialog',
        '@radix-ui/react-context-menu@2.2.6': '@radix-ui/react-context-menu',
        '@radix-ui/react-collapsible@1.1.3': '@radix-ui/react-collapsible',
        '@radix-ui/react-checkbox@1.1.4': '@radix-ui/react-checkbox',
        '@radix-ui/react-avatar@1.1.3': '@radix-ui/react-avatar',
        '@radix-ui/react-aspect-ratio@1.1.2': '@radix-ui/react-aspect-ratio',
        '@radix-ui/react-alert-dialog@1.1.6': '@radix-ui/react-alert-dialog',
        '@radix-ui/react-accordion@1.2.3': '@radix-ui/react-accordion',
        '@': path.resolve(__dirname, './src'),
      },
    },
    build: {
      target: 'esnext',
      outDir: 'build',
    },
    server: {
      port: 3000,
      open: true,
    },
  });
```

---

## Commandes de rollback

Pour revenir à la version précédente :

```bash
# 1. Désinstaller le package ajouté
npm uninstall i18next-http-backend

# 2. Supprimer les nouveaux fichiers
rm src/components/LazySection.tsx
rm -rf public/locales

# 3. Restaurer les fichiers originaux depuis ce document
# (Copier le contenu de chaque section ci-dessus dans les fichiers correspondants)

# 4. Rebuilder
npm run build
```

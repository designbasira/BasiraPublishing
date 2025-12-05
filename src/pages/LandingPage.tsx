import { useState, lazy, Suspense } from "react";
import { Header } from "../components/landing/Header";
import { HeroSection } from "../components/landing/HeroSection";
import { LazySection } from "../components/LazySection";

// Lazy load below-the-fold sections
const AuthModal = lazy(() => import("../components/landing/AuthModal").then(m => ({ default: m.AuthModal })));
const ScrollToTop = lazy(() => import("../components/ScrollToTop").then(m => ({ default: m.ScrollToTop })));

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
        {/* Above-the-fold: Load immediately */}
        <HeroSection onOpenAuthModal={handleOpenAuthModal} />

        {/* Below-the-fold: Lazy load with intersection observer */}
        <LazySection
          importFn={() => import("../components/landing/FeaturesSection").then(m => ({ default: m.FeaturesSection }))}
          minHeight="600px"
        />
        <LazySection
          importFn={() => import("../components/landing/MultiPlatformVisual").then(m => ({ default: m.MultiPlatformVisual }))}
          minHeight="400px"
        />
        <LazySection
          importFn={() => import("../components/landing/DashboardMockup").then(m => ({ default: m.DashboardMockup }))}
          minHeight="500px"
        />
        <LazySection
          importFn={() => import("../components/landing/PricingSection").then(m => ({ default: m.PricingSection }))}
          componentProps={{ onOpenAuthModal: handleOpenAuthModal }}
          minHeight="700px"
        />
        <LazySection
          importFn={() => import("../components/landing/TestimonialsSection").then(m => ({ default: m.TestimonialsSection }))}
          minHeight="400px"
        />
        <div id="faq">
          <LazySection
            importFn={() => import("../components/landing/FAQSection").then(m => ({ default: m.FAQSection }))}
            minHeight="500px"
          />
        </div>
        <LazySection
          importFn={() => import("../components/landing/CTASection").then(m => ({ default: m.CTASection }))}
          componentProps={{ onOpenAuthModal: handleOpenAuthModal }}
          minHeight="300px"
        />
      </main>

      {/* Footer - lazy load */}
      <LazySection
        importFn={() => import("../components/landing/Footer").then(m => ({ default: m.Footer }))}
        minHeight="200px"
      />

      {/* Modal and utilities - only render when needed */}
      {authModalOpen && (
        <Suspense fallback={null}>
          <AuthModal
            isOpen={authModalOpen}
            onClose={() => setAuthModalOpen(false)}
            mode={authMode}
            onSwitchMode={setAuthMode}
            onSuccess={handleAuthSuccess}
          />
        </Suspense>
      )}

      <Suspense fallback={null}>
        <ScrollToTop />
      </Suspense>
    </div>
  );
}
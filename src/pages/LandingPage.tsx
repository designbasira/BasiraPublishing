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
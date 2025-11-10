import { useState } from "react";
import { useNavigate } from "react-router-dom";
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

interface LandingPageProps {
  initialPage?: string;
}

export function LandingPage({ initialPage }: LandingPageProps) {
  const navigate = useNavigate();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [theme, setTheme] = useState<"light" | "dark">("dark");

  const handleOpenAuthModal = (mode: "login" | "signup") => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleToggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
    // In a real app, you would apply the theme change to the document
  };

  const handleAuthSuccess = () => {
    setAuthModalOpen(false);
    // Navigate to dashboard after successful authentication
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-[#F5F5F7]">
      <Header
        onOpenAuthModal={handleOpenAuthModal}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />
      
      <main>
        <HeroSection onOpenAuthModal={handleOpenAuthModal} />
        <FeaturesSection />
        <MultiPlatformVisual />
        <DashboardMockup />
        <PricingSection onOpenAuthModal={handleOpenAuthModal} />
        <TestimonialsSection />
        <FAQSection />
        <CTASection onOpenAuthModal={handleOpenAuthModal} />
      </main>

      <Footer theme={theme} onToggleTheme={handleToggleTheme} />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        mode={authMode}
        onSwitchMode={setAuthMode}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
}
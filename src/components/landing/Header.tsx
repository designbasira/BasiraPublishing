import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X, Sparkles } from "lucide-react";
import { Button } from "../ui/button";
import { LanguageSelector } from "../LanguageSelector";
import { ThemeToggle } from "../ThemeToggle";
import { useTranslation } from "react-i18next";

interface HeaderProps {
  onOpenAuthModal: (mode: "login" | "signup") => void;
}

export function Header({ onOpenAuthModal }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t } = useTranslation();

  const navLinks = [
    { label: t("landing.nav.features"), href: "#features" },
    { label: t("landing.nav.pricing"), href: "#pricing" },
    { label: "Blog", href: "#blog" },
    { label: t("landing.nav.faq"), href: "#faq" },
  ];

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl"
      style={{
        borderBottom: '1px solid var(--border-primary)',
        backgroundColor: 'var(--bg-elevated-alpha)',
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-lg"
              style={{
                background: 'linear-gradient(to bottom right, var(--gold-medium), var(--gold-light))',
                boxShadow: 'var(--glow-gold)',
              }}
            >
              <Sparkles className="h-5 w-5" style={{ color: 'var(--bg-primary)' }} />
            </div>
            <span
              className="bg-clip-text text-transparent font-bold text-xl"
              style={{
                backgroundImage: 'linear-gradient(to right, var(--gold-light), var(--gold-medium))',
              }}
            >
              BasiraPublishing
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm transition-colors"
                style={{
                  color: 'var(--text-secondary)',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--accent-primary)')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-4">
            {/* Language Selector */}
            <LanguageSelector />

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Auth Buttons */}
            <Button
              variant="outline"
              onClick={() => onOpenAuthModal("login")}
              style={{
                borderColor: 'var(--accent-primary)',
                color: 'var(--accent-primary)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--accent-primary-alpha)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              {t("landing.nav.login")}
            </Button>
            <button
              onClick={() => onOpenAuthModal("signup")}
              className="px-4 py-2 rounded-md font-medium transition-all"
              style={{
                background: 'linear-gradient(to right, var(--gold-medium), var(--gold-light))',
                color: 'var(--bg-primary)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = 'var(--glow-gold-lg)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              {t("landing.nav.signup")}
            </button>
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="sm"
            className="lg:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden backdrop-blur-xl"
            style={{
              borderTop: '1px solid var(--border-primary)',
              backgroundColor: 'var(--bg-elevated-alpha)',
            }}
          >
            <div className="px-4 py-4 space-y-3">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="block py-2 text-sm transition-colors"
                  style={{ color: 'var(--text-secondary)' }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--accent-primary)')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </a>
              ))}
              <div className="pt-3 space-y-2">
                <div className="pb-2">
                  <LanguageSelector />
                </div>
                <Button
                  variant="outline"
                  onClick={() => {
                    onOpenAuthModal("login");
                    setMobileMenuOpen(false);
                  }}
                  className="w-full"
                  style={{
                    borderColor: 'var(--accent-primary)',
                    color: 'var(--accent-primary)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--accent-primary-alpha)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  {t("landing.nav.login")}
                </Button>
                <button
                  onClick={() => {
                    onOpenAuthModal("signup");
                    setMobileMenuOpen(false);
                  }}
                  className="w-full px-4 py-2 rounded-md font-medium transition-all"
                  style={{
                    background: 'linear-gradient(to right, var(--gold-medium), var(--gold-light))',
                    color: 'var(--bg-primary)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = 'var(--glow-gold-lg)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  {t("landing.nav.signup")}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

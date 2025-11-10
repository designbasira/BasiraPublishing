import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Globe, Menu, Moon, Sun, X, Sparkles } from "lucide-react";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

interface HeaderProps {
  onOpenAuthModal: (mode: "login" | "signup") => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
}

export function Header({ onOpenAuthModal, theme, onToggleTheme }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [language, setLanguage] = useState("FR");

  const languages = [
    { code: "FR", name: "Français" },
    { code: "EN", name: "English" },
    { code: "ES", name: "Español" },
    { code: "DE", name: "Deutsch" },
    { code: "IT", name: "Italiano" },
    { code: "PT", name: "Português" },
    { code: "AR", name: "العربية" },
  ];

  const navLinks = [
    { label: "Accueil", href: "#home" },
    { label: "Fonctionnalités", href: "#features" },
    { label: "Tarifs", href: "#pricing" },
    { label: "Blog", href: "#blog" },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 right-0 z-50 border-b border-[#d4af37]/20 bg-[#0A0A0F]/80 backdrop-blur-xl"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#d4af37] to-[#FFD700] shadow-[0_0_20px_rgba(212,175,55,0.5)]">
              <Sparkles className="h-5 w-5 text-[#0A0A0F]" />
            </div>
            <span className="bg-gradient-to-r from-[#FFD700] to-[#d4af37] bg-clip-text text-transparent">
              BasiraPublishing
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm text-[#F5F5F7]/70 transition-colors hover:text-[#d4af37]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-4">
            {/* Language Selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-2 border-[#d4af37]/20 hover:border-[#d4af37]/40 hover:bg-[#d4af37]/10"
                >
                  <Globe className="h-4 w-4" />
                  <span className="text-sm">{language}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-[#13131A] border-[#d4af37]/20">
                {languages.map((lang) => (
                  <DropdownMenuItem
                    key={lang.code}
                    onClick={() => setLanguage(lang.code)}
                    className="text-[#F5F5F7] hover:bg-[#d4af37]/10 hover:text-[#d4af37]"
                  >
                    {lang.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={onToggleTheme}
              className="border-[#d4af37]/20 hover:border-[#d4af37]/40 hover:bg-[#d4af37]/10"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>

            {/* Auth Buttons */}
            <Button
              variant="outline"
              onClick={() => onOpenAuthModal("login")}
              className="border-[#d4af37] text-[#d4af37] hover:bg-[#d4af37]/10"
            >
              Se connecter
            </Button>
            <Button
              onClick={() => onOpenAuthModal("signup")}
              className="bg-gradient-to-r from-[#d4af37] to-[#FFD700] text-[#0A0A0F] hover:shadow-[0_0_30px_rgba(212,175,55,0.6)] transition-shadow"
            >
              Commencer gratuitement
            </Button>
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
            className="lg:hidden border-t border-[#d4af37]/20 bg-[#0A0A0F]/95 backdrop-blur-xl"
          >
            <div className="px-4 py-4 space-y-3">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="block py-2 text-sm text-[#F5F5F7]/70 hover:text-[#d4af37]"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {link.label}
                </a>
              ))}
              <div className="pt-3 space-y-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    onOpenAuthModal("login");
                    setMobileMenuOpen(false);
                  }}
                  className="w-full border-[#d4af37] text-[#d4af37] hover:bg-[#d4af37]/10"
                >
                  Se connecter
                </Button>
                <Button
                  onClick={() => {
                    onOpenAuthModal("signup");
                    setMobileMenuOpen(false);
                  }}
                  className="w-full bg-gradient-to-r from-[#d4af37] to-[#FFD700] text-[#0A0A0F]"
                >
                  Commencer gratuitement
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

import { Sparkles, Facebook, Twitter, Instagram, Linkedin, Youtube, Globe, Moon, Sun } from "lucide-react";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

interface FooterProps {
  theme: "light" | "dark";
  onToggleTheme: () => void;
}

export function Footer({ theme, onToggleTheme }: FooterProps) {
  const footerLinks = {
    product: [
      { label: "Fonctionnalités", href: "#features" },
      { label: "Tarifs", href: "#pricing" },
      { label: "Roadmap", href: "#roadmap" },
      { label: "Changelog", href: "#changelog" },
    ],
    resources: [
      { label: "Blog", href: "#blog" },
      { label: "Documentation", href: "#docs" },
      { label: "Guides", href: "#guides" },
      { label: "API", href: "#api" },
    ],
    company: [
      { label: "À propos", href: "#about" },
      { label: "Carrières", href: "#careers" },
      { label: "Presse", href: "#press" },
      { label: "Partenaires", href: "#partners" },
    ],
    legal: [
      { label: "Confidentialité", href: "#privacy" },
      { label: "CGU", href: "#terms" },
      { label: "Cookies", href: "#cookies" },
      { label: "Suppression de données", href: "#data-deletion" },
    ],
  };

  const socialLinks = [
    { icon: Facebook, href: "#", color: "#1877F2" },
    { icon: Twitter, href: "#", color: "#1DA1F2" },
    { icon: Instagram, href: "#", color: "#E1306C" },
    { icon: Linkedin, href: "#", color: "#0A66C2" },
    { icon: Youtube, href: "#", color: "#FF0000" },
  ];

  const languages = [
    { code: "FR", name: "Français" },
    { code: "EN", name: "English" },
    { code: "ES", name: "Español" },
    { code: "DE", name: "Deutsch" },
    { code: "IT", name: "Italiano" },
    { code: "PT", name: "Português" },
    { code: "AR", name: "العربية" },
  ];

  return (
    <footer className="relative border-t border-[#d4af37]/20 bg-[#0A0A0F]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        {/* Main Footer Content */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-12">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#d4af37] to-[#FFD700] shadow-[0_0_20px_rgba(212,175,55,0.5)]">
                <Sparkles className="h-5 w-5 text-[#0A0A0F]" />
              </div>
              <span className="bg-gradient-to-r from-[#FFD700] to-[#d4af37] bg-clip-text text-transparent">
                BasiraPublishing
              </span>
            </div>
            <p className="text-sm text-[#F5F5F7]/70 mb-6">
              La plateforme tout-en-un pour gérer vos réseaux sociaux
            </p>
            {/* Social Links */}
            <div className="flex gap-3">
              {socialLinks.map((social, index) => {
                const Icon = social.icon;
                return (
                  <a
                    key={index}
                    href={social.href}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#d4af37]/20 bg-[#13131A]/50 transition-all hover:border-[#d4af37]/40 hover:bg-[#d4af37]/10"
                    style={{
                      ['--hover-color' as string]: social.color,
                    }}
                  >
                    <Icon className="h-4 w-4 text-[#F5F5F7]/70 transition-colors hover:text-[#d4af37]" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="mb-4 text-sm text-[#d4af37]">Produit</h4>
            <ul className="space-y-3">
              {footerLinks.product.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-sm text-[#F5F5F7]/70 transition-colors hover:text-[#d4af37]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="mb-4 text-sm text-[#d4af37]">Ressources</h4>
            <ul className="space-y-3">
              {footerLinks.resources.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-sm text-[#F5F5F7]/70 transition-colors hover:text-[#d4af37]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="mb-4 text-sm text-[#d4af37]">Entreprise</h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-sm text-[#F5F5F7]/70 transition-colors hover:text-[#d4af37]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="mb-4 text-sm text-[#d4af37]">Légal</h4>
            <ul className="space-y-3">
              {footerLinks.legal.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-sm text-[#F5F5F7]/70 transition-colors hover:text-[#d4af37]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-[#d4af37]/10">
          <p className="text-sm text-[#F5F5F7]/50">
            © 2025 BasiraPublishing. Tous droits réservés.
          </p>

          <div className="flex items-center gap-4">
            {/* Language Selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-2 border-[#d4af37]/20 hover:border-[#d4af37]/40 hover:bg-[#d4af37]/10"
                >
                  <Globe className="h-4 w-4" />
                  <span className="text-sm">FR</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-[#13131A] border-[#d4af37]/20">
                {languages.map((lang) => (
                  <DropdownMenuItem
                    key={lang.code}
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
          </div>
        </div>
      </div>
    </footer>
  );
}

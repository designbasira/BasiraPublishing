import { Sparkles, Facebook, Twitter, Instagram, Linkedin, Youtube, Globe, Moon, Sun } from "lucide-react";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

interface FooterProps {
  theme: "light" | "dark";
  onToggleTheme: () => void;
}

export function Footer({ theme, onToggleTheme }: FooterProps) {
  const { t, i18n } = useTranslation();

  const footerLinks = {
    product: t("landing.footer.product_links", { returnObjects: true }) as Array<{ label: string; href: string }>,
    resources: t("landing.footer.resources_links", { returnObjects: true }) as Array<{ label: string; href: string }>,
    support: t("landing.footer.support_links", { returnObjects: true }) as Array<{ label: string; href: string }>,
    legal: t("landing.footer.legal_links", { returnObjects: true }) as Array<{ label: string; href: string }>,
  };

  const socialLinks = [
    { icon: Facebook, href: "#", color: "#1877F2" },
    { icon: Twitter, href: "#", color: "#1DA1F2" },
    { icon: Instagram, href: "#", color: "#E1306C" },
    { icon: Linkedin, href: "#", color: "#0A66C2" },
    { icon: Youtube, href: "#", color: "#FF0000" },
  ];

  const languages = [
    { code: "fr", name: "Français", flag: "🇫🇷" },
    { code: "en", name: "English", flag: "🇬🇧" },
    { code: "es", name: "Español", flag: "🇪🇸" },
    { code: "it", name: "Italiano", flag: "🇮🇹" },
    { code: "pt-BR", name: "Português", flag: "🇧🇷" },
    { code: "zh", name: "中文", flag: "🇨🇳" },
    { code: "ja", name: "日本語", flag: "🇯🇵" },
    { code: "ko", name: "한국어", flag: "🇰🇷" },
    { code: "id", name: "Bahasa Indonesia", flag: "🇮🇩" },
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
              {t("landing.footer.tagline")}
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
            <h4 className="mb-4 text-sm text-[#d4af37]">{t("landing.footer.product")}</h4>
            <ul className="space-y-3">
              {footerLinks.product.map((link, index) => (
                <li key={index}>
                  {link.href.startsWith('#') ? (
                    <a
                      href={link.href}
                      className="text-sm text-[#F5F5F7]/70 transition-colors hover:text-[#d4af37]"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      to={link.href}
                      className="text-sm text-[#F5F5F7]/70 transition-colors hover:text-[#d4af37]"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="mb-4 text-sm text-[#d4af37]">{t("landing.footer.resources")}</h4>
            <ul className="space-y-3">
              {footerLinks.resources.map((link, index) => (
                <li key={index}>
                  {link.href.startsWith('#') ? (
                    <a
                      href={link.href}
                      className="text-sm text-[#F5F5F7]/70 transition-colors hover:text-[#d4af37]"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      to={link.href}
                      className="text-sm text-[#F5F5F7]/70 transition-colors hover:text-[#d4af37]"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="mb-4 text-sm text-[#d4af37]">{t("landing.footer.support")}</h4>
            <ul className="space-y-3">
              {footerLinks.support.map((link, index) => (
                <li key={index}>
                  {link.href.startsWith('#') || link.href.startsWith('mailto:') ? (
                    <a
                      href={link.href}
                      className="text-sm text-[#F5F5F7]/70 transition-colors hover:text-[#d4af37]"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      to={link.href}
                      className="text-sm text-[#F5F5F7]/70 transition-colors hover:text-[#d4af37]"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="mb-4 text-sm text-[#d4af37]">{t("landing.footer.legal")}</h4>
            <ul className="space-y-3">
              {footerLinks.legal.map((link, index) => (
                <li key={index}>
                  {link.href.startsWith('#') || link.href.startsWith('mailto:') ? (
                    <a
                      href={link.href}
                      className="text-sm text-[#F5F5F7]/70 transition-colors hover:text-[#d4af37]"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      to={link.href}
                      className="text-sm text-[#F5F5F7]/70 transition-colors hover:text-[#d4af37]"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-[#d4af37]/10">
          <p className="text-sm text-[#F5F5F7]/50">
            {t("landing.footer.copyright")}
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
                  <span className="text-sm">
                    {languages.find(l => l.code === i18n.language)?.flag || languages[0].flag} {i18n.language.toUpperCase()}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-[#13131A] border-[#d4af37]/20">
                {languages.map((lang) => (
                  <DropdownMenuItem
                    key={lang.code}
                    onClick={() => i18n.changeLanguage(lang.code)}
                    className="text-[#F5F5F7] hover:bg-[#d4af37]/10 hover:text-[#d4af37] cursor-pointer flex items-center gap-2"
                  >
                    <span className="text-lg">{lang.flag}</span>
                    <span>{lang.name}</span>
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

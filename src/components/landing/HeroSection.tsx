import React, { useMemo } from "react";
import { motion } from "motion/react";
import { Play } from "lucide-react";
import { Button } from "../ui/button";
import { useTranslation } from "react-i18next";
import { useTheme } from "../../contexts/ThemeContext";
import { LaptopAnimation } from "./LaptopAnimation";
import { useReducedMotion, motionConfig } from "../../hooks/useReducedMotion";

interface HeroSectionProps {
  onOpenAuthModal: (mode: "login" | "signup") => void;
}

const socialPlatforms = [
  { name: "Instagram", color: "#E1306C", icon: "instagram" },
  { name: "TikTok", color: "#000000", icon: "tiktok" },
  { name: "YouTube", color: "#FF0000", icon: "youtube" },
  { name: "Twitter", color: "#1DA1F2", icon: "twitter" },
  { name: "Facebook", color: "#1877F2", icon: "facebook" },
  { name: "LinkedIn", color: "#0A66C2", icon: "linkedin" },
  { name: "Pinterest", color: "#E60023", icon: "pinterest" },
  { name: "Snapchat", color: "#FFFC00", icon: "snapchat" },
  { name: "WhatsApp", color: "#25D366", icon: "whatsapp" },
  { name: "Threads", color: "#000000", icon: "threads" },
  { name: "Reddit", color: "#FF4500", icon: "reddit" },
  { name: "Telegram", color: "#0088cc", icon: "telegram" },
];

export function HeroSection({ onOpenAuthModal }: HeroSectionProps) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { motionLevel } = useReducedMotion();

  // Configuration des animations selon le niveau de motion
  const bgAnimationConfig = useMemo(() => ({
    duration: motionLevel === 'full' ? 8 : motionLevel === 'reduced' ? 12 : 0,
    repeat: motionConfig.repeat[motionLevel],
    blur: motionLevel === 'minimal' ? 0 : motionLevel === 'reduced' ? 20 : 48,
    orbCount: motionLevel === 'minimal' ? 0 : motionLevel === 'reduced' ? 1 : 3,
  }), [motionLevel]);

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16"
      style={{ backgroundColor: 'var(--bg-primary)' }}
    >
      {/* Background Effects */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at center, ${
            theme === 'light'
              ? 'rgba(255, 195, 39, 0.08)'
              : 'rgba(212, 175, 55, 0.05)'
          } 0%, transparent 70%)`,
        }}
      />
      {/* Animated background orbs - conditionnels selon motionLevel */}
      {bgAnimationConfig.orbCount > 0 && (
        <div className="absolute inset-0">
          {[...Array(bgAnimationConfig.orbCount)].map((_, i) => (
            bgAnimationConfig.duration > 0 ? (
              <motion.div
                key={i}
                className="absolute rounded-full"
                style={{
                  width: 400 + i * 200,
                  height: 400 + i * 200,
                  left: `${20 + i * 20}%`,
                  top: `${10 + i * 15}%`,
                  backgroundColor: theme === 'light'
                    ? 'rgba(255, 195, 39, 0.1)'
                    : 'rgba(212, 175, 55, 0.1)',
                  filter: `blur(${bgAnimationConfig.blur}px)`,
                }}
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.3, 0.5, 0.3],
                }}
                transition={{
                  duration: bgAnimationConfig.duration + i * 2,
                  repeat: bgAnimationConfig.repeat,
                  ease: "easeInOut",
                }}
              />
            ) : (
              <div
                key={i}
                className="absolute rounded-full"
                style={{
                  width: 400 + i * 200,
                  height: 400 + i * 200,
                  left: `${20 + i * 20}%`,
                  top: `${10 + i * 15}%`,
                  backgroundColor: theme === 'light'
                    ? 'rgba(255, 195, 39, 0.1)'
                    : 'rgba(212, 175, 55, 0.1)',
                  filter: `blur(${bgAnimationConfig.blur}px)`,
                  opacity: 0.4,
                }}
              />
            )
          ))}
        </div>
      )}

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left: Text Content */}
          <div className="text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="mb-6">
                <span
                  className="block mb-2"
                  style={{
                    color: theme === 'light' ? '#d19c05' : 'transparent',
                    backgroundImage: theme === 'light' ? 'none' : 'linear-gradient(to right, var(--gold-light), var(--gold-medium), var(--gold-dark))',
                    backgroundClip: theme === 'light' ? 'unset' : 'text',
                    WebkitBackgroundClip: theme === 'light' ? 'unset' : 'text',
                    WebkitTextFillColor: theme === 'light' ? '#d19c05' : 'transparent',
                  }}
                >
                  {t("landing.hero.title_line1")}
                </span>
                <span
                  className="block"
                  style={{
                    color: theme === 'light' ? '#d19c05' : 'transparent',
                    backgroundImage: theme === 'light' ? 'none' : 'linear-gradient(to right, var(--gold-light), var(--gold-medium), var(--gold-dark))',
                    backgroundClip: theme === 'light' ? 'unset' : 'text',
                    WebkitBackgroundClip: theme === 'light' ? 'unset' : 'text',
                    WebkitTextFillColor: theme === 'light' ? '#d19c05' : 'transparent',
                  }}
                >
                  {t("landing.hero.title_line2")}
                </span>
              </h1>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mb-8 max-w-xl mx-auto lg:mx-0"
              style={{ color: theme === 'light' ? '#111111' : 'var(--text-primary)' }}
            >
              {t("landing.hero.subtitle")}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
            >
              <button
                onClick={() => onOpenAuthModal("signup")}
                className="px-6 py-3 rounded-md font-medium text-lg transition-all"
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
                {t("landing.hero.cta_trial")}
              </button>
              <button
                className="px-6 py-3 rounded-md font-medium text-lg gap-2 flex items-center justify-center transition-all"
                style={{
                  border: '1px solid var(--accent-primary)',
                  color: 'var(--accent-primary)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--accent-primary-alpha)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                <Play className="h-4 w-4" />
                {t("landing.hero.cta_demo")}
              </button>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="mt-6 text-sm"
              style={{ color: theme === 'light' ? '#111111' : 'var(--text-tertiary)' }}
            >
              {t("landing.hero.no_credit_card")}
            </motion.p>
          </div>

          {/* Right: Laptop Animation */}
          <LaptopAnimation />
        </div>
      </div>
    </section>
  );
}

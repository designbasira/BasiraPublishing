import React from "react";
import { motion } from "motion/react";
import { Play } from "lucide-react";
import { Button } from "../ui/button";
import { useTranslation } from "react-i18next";
import { LaptopAnimation } from "./LaptopAnimation";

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

  return (
    <section id="home" className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-radial from-[#d4af37]/5 via-transparent to-transparent" />
      <div className="absolute inset-0">
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-[#d4af37]/10 blur-3xl"
            style={{
              width: 400 + i * 200,
              height: 400 + i * 200,
              left: `${20 + i * 20}%`,
              top: `${10 + i * 15}%`,
            }}
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{
              duration: 8 + i * 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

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
                <span className="block mb-2 bg-gradient-to-r from-[#FFD700] via-[#d4af37] to-[#B8860B] bg-clip-text text-transparent">
                  {t("landing.hero.title_line1")}
                </span>
                <span className="block bg-gradient-to-r from-[#FFD700] via-[#d4af37] to-[#B8860B] bg-clip-text text-transparent">
                  {t("landing.hero.title_line2")}
                </span>
              </h1>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mb-8 text-[#F5F5F7]/70 max-w-xl mx-auto lg:mx-0"
            >
              {t("landing.hero.subtitle")}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
            >
              <Button
                size="lg"
                onClick={() => onOpenAuthModal("signup")}
                className="bg-gradient-to-r from-[#d4af37] to-[#FFD700] text-[#0A0A0F] hover:shadow-[0_0_40px_rgba(212,175,55,0.8)] transition-shadow"
              >
                {t("landing.hero.cta_trial")}
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="gap-2 border-[#d4af37] text-[#d4af37] hover:bg-[#d4af37]/10"
              >
                <Play className="h-4 w-4" />
                {t("landing.hero.cta_demo")}
              </Button>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="mt-6 text-sm text-[#F5F5F7]/50"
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

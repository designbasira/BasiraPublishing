import React from "react";
import { motion } from "motion/react";
import { Play } from "lucide-react";
import { Button } from "../ui/button";
import { useTranslation } from "react-i18next";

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

          {/* Right: Visual Animation */}
          <div className="relative h-[500px] lg:h-[600px]">
            {/* Center Post */}
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
            >
              <div className="relative flex h-32 w-32 items-center justify-center rounded-2xl bg-gradient-to-br from-[#d4af37] to-[#FFD700] shadow-[0_0_60px_rgba(212,175,55,0.6)]">
                <svg className="h-16 w-16 text-[#0A0A0F]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <div className="absolute -bottom-8 whitespace-nowrap text-sm text-[#d4af37]">
                  {t("landing.hero.one_post")}
                </div>
              </div>
            </motion.div>

            {/* Platform Icons at Branch Ends */}
            {socialPlatforms.map((platform, index) => {
              const angle = (index * 360) / socialPlatforms.length;
              const branchLength = 250; // Longueur des branches
              const x = Math.cos((angle - 90) * (Math.PI / 180)) * branchLength;
              const y = Math.sin((angle - 90) * (Math.PI / 180)) * branchLength;

              return (
                <React.Fragment key={platform.name}>
                  {/* Branch Line from Center to Platform */}
                  <motion.div
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.8, delay: 1.2 + index * 0.05 }}
                    className="absolute left-1/2 top-1/2 -z-10 pointer-events-none"
                    style={{
                      width: Math.abs(x) + 10,
                      height: Math.abs(y) + 10,
                      transform: `translate(${x > 0 ? 0 : x}px, ${y > 0 ? 0 : y}px)`,
                    }}
                  >
                    <svg
                      width={Math.abs(x) + 10}
                      height={Math.abs(y) + 10}
                      className="absolute top-0 left-0"
                    >
                      <motion.line
                        x1={x > 0 ? 0 : Math.abs(x)}
                        y1={y > 0 ? 0 : Math.abs(y)}
                        x2={x > 0 ? Math.abs(x) : 0}
                        y2={y > 0 ? Math.abs(y) : 0}
                        stroke="#d4af37"
                        strokeWidth="2"
                        strokeDasharray="5,5"
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: 0.6 }}
                        transition={{ duration: 0.8, delay: 1.2 + index * 0.05 }}
                      />
                    </svg>
                  </motion.div>

                  {/* Platform Icon at End of Branch */}
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.5, delay: 1.5 + index * 0.1 }}
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                    style={{
                      transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`,
                    }}
                  >
                    <div className="flex flex-col items-center gap-2">
                      {/* Platform Icon */}
                      <div
                        className="flex h-14 w-14 items-center justify-center rounded-full border-2 shadow-lg"
                        style={{
                          backgroundColor: platform.color === "#000000" ? "#1A1A24" : platform.color,
                          borderColor: platform.color,
                          boxShadow: `0 0 25px ${platform.color}60`,
                        }}
                      >
                        <span className="text-sm font-bold text-white">
                          {platform.name.slice(0, 2)}
                        </span>
                      </div>
                      {/* Platform Name */}
                      <span
                        className="text-xs font-semibold whitespace-nowrap px-2 py-1 rounded-md"
                        style={{
                          color: platform.color === "#000000" || platform.color === "#FFFC00"
                            ? "#FFD700"
                            : platform.color,
                          textShadow: `0 0 10px ${platform.color}40`,
                        }}
                      >
                        {platform.name}
                      </span>
                    </div>
                  </motion.div>
                </React.Fragment>
              );
            })}

            {/* Bottom Text */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 2.5 }}
              className="absolute bottom-0 left-1/2 -translate-x-1/2 text-center"
            >
              <div className="rounded-lg border border-[#d4af37]/20 bg-[#13131A]/80 px-6 py-3 backdrop-blur-sm">
                <p className="bg-gradient-to-r from-[#FFD700] to-[#d4af37] bg-clip-text text-transparent">
                  {t("landing.hero.platform_tagline")}
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

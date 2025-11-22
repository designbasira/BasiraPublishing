import { motion } from "motion/react";
import { Sparkles } from "lucide-react";
import { Button } from "../ui/button";
import { useTranslation } from "react-i18next";
import { useTheme } from "../../contexts/ThemeContext";

interface CTASectionProps {
  onOpenAuthModal: (mode: "login" | "signup") => void;
}

export function CTASection({ onOpenAuthModal }: CTASectionProps) {
  const { t } = useTranslation();
  const { theme } = useTheme();

  return (
    <section className="relative py-24 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#d4af37]/10 via-[#d4af37]/5 to-transparent" />
        <motion.div
          className="absolute left-1/2 top-1/2 h-[800px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-[#d4af37]/20 to-[#FFD700]/20 blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-3xl border p-12 md:p-16 shadow-[0_0_80px_rgba(212,175,55,0.2)]"
          style={{
            border: theme === 'light' ? '1px solid rgba(255, 195, 39, 0.3)' : '1px solid rgba(212, 175, 55, 0.3)',
            background: theme === 'light' ? 'rgba(217, 207, 187, 0.65)' : 'linear-gradient(to bottom, rgba(19, 19, 26, 0.8), rgba(26, 26, 36, 0.8))',
            backdropFilter: 'blur(12px)',
          }}
        >
          {/* Icon */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            whileInView={{ scale: 1, rotate: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mx-auto mb-8 inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-[#d4af37] to-[#FFD700] shadow-[0_0_60px_rgba(212,175,55,0.6)]"
          >
            <Sparkles className="h-10 w-10 text-[#0A0A0F]" />
          </motion.div>

          {/* Title */}
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="mb-6"
            style={{
              color: theme === 'light' ? '#ffffff' : 'transparent',
              backgroundImage: theme === 'light' ? 'none' : 'linear-gradient(to right, #FFD700, #d4af37, #B8860B)',
              backgroundClip: theme === 'light' ? 'unset' : 'text',
              WebkitBackgroundClip: theme === 'light' ? 'unset' : 'text',
              WebkitTextFillColor: theme === 'light' ? '#ffffff' : 'transparent',
              textShadow: theme === 'light' ? '0 2px 4px rgba(0, 0, 0, 0.3), 0 0 12px rgba(0, 0, 0, 0.2)' : 'none',
            }}
          >
            {t("landing.cta.title")}
          </motion.h2>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="mb-8 text-lg"
            style={{
              color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)',
            }}
          >
            {t("landing.cta.subtitle")}
          </motion.p>

          {/* CTA Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="mb-6"
          >
            <Button
              size="lg"
              onClick={() => onOpenAuthModal("signup")}
              className="bg-gradient-to-r from-[#d4af37] to-[#FFD700] text-[#0A0A0F] hover:shadow-[0_0_60px_rgba(212,175,55,0.8)] transition-shadow px-12"
            >
              {t("landing.cta.button")}
            </Button>
          </motion.div>

          {/* Features List */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
            className="flex flex-wrap items-center justify-center gap-4 text-sm"
            style={{ color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.5)' }}
          >
            {(t("landing.cta.features", { returnObjects: true }) as string[]).map((feature, index) => (
              <div key={index} className="flex items-center gap-2">
                <div
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: theme === 'light' ? '#d19c05' : '#d4af37' }}
                />
                <span>{feature}</span>
              </div>
            ))}
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.6 }}
            className="mt-12 grid grid-cols-3 gap-8 pt-8"
            style={{
              borderTop: theme === 'light' ? '1px solid rgba(255, 195, 39, 0.3)' : '1px solid rgba(212, 175, 55, 0.2)',
            }}
          >
            {(t("landing.cta.stats", { returnObjects: true }) as Array<{
              value: string;
              label: string;
            }>).map((stat, index) => (
              <div key={index}>
                <p
                  className="mb-1"
                  style={{
                    color: theme === 'light' ? '#d19c05' : 'transparent',
                    backgroundImage: theme === 'light' ? 'none' : 'linear-gradient(to right, #FFD700, #d4af37)',
                    backgroundClip: theme === 'light' ? 'unset' : 'text',
                    WebkitBackgroundClip: theme === 'light' ? 'unset' : 'text',
                    WebkitTextFillColor: theme === 'light' ? '#d19c05' : 'transparent',
                  }}
                >
                  {stat.value}
                </p>
                <p
                  className="text-xs"
                  style={{ color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.5)' }}
                >
                  {stat.label}
                </p>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

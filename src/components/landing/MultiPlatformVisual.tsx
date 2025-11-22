import { motion } from "motion/react";
import { TrendingUp } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useTheme } from "../../contexts/ThemeContext";
import { OrbitingPhonesAnimation } from "./OrbitingPhonesAnimation";

export function MultiPlatformVisual() {
  const { t } = useTranslation();
  const { theme } = useTheme();

  return (
    <section className="relative py-24 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#d4af37]/10 via-transparent to-[#d4af37]/10" />
        <motion.div
          className="absolute left-1/2 top-1/2 h-[800px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d4af37]/5 blur-3xl"
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2
            className="mb-4"
            style={{
              color: theme === 'light' ? '#0f0f0f' : 'transparent',
              backgroundImage: theme === 'light' ? 'none' : 'linear-gradient(to right, #FFD700, #d4af37, #B8860B)',
              backgroundClip: theme === 'light' ? 'unset' : 'text',
              WebkitBackgroundClip: theme === 'light' ? 'unset' : 'text',
              WebkitTextFillColor: theme === 'light' ? '#0f0f0f' : 'transparent',
            }}
          >
            {t('landing.visuals.multi_platform.title')}
          </h2>
          <p style={{ color: theme === 'light' ? '#0f0f0f' : 'rgba(245, 245, 247, 0.7)' }}>
            {t('landing.visuals.multi_platform.subtitle')}
          </p>
        </motion.div>

        {/* Nouvelle animation avec smartphone et orbite */}
        <OrbitingPhonesAnimation />

        {/* Stats Cards */}
        <div className="mt-16 grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 1.5 }}
            className="rounded-2xl p-6 backdrop-blur-sm"
            style={{
              border: theme === 'light' ? '2px solid #0f0f0f' : '1px solid rgba(212, 175, 55, 0.2)',
              backgroundColor: theme === 'light' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(19, 19, 26, 0.5)',
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p
                  className="text-sm mb-2"
                  style={{ color: theme === 'light' ? '#4a4a4a' : 'rgba(245, 245, 247, 0.7)' }}
                >
                  {t('landing.visuals.multi_platform.time_saved')}
                </p>
                <p
                  style={{
                    color: theme === 'light' ? '#0f0f0f' : 'transparent',
                    backgroundImage: theme === 'light' ? 'none' : 'linear-gradient(to right, #FFD700, #d4af37)',
                    backgroundClip: theme === 'light' ? 'unset' : 'text',
                    WebkitBackgroundClip: theme === 'light' ? 'unset' : 'text',
                    WebkitTextFillColor: theme === 'light' ? '#0f0f0f' : 'transparent',
                  }}
                >
                  {t('landing.visuals.multi_platform.time_saved_value')}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#d4af37]/20">
                <svg className="h-6 w-6 text-[#d4af37]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className="mt-4 h-2 rounded-full bg-[#1A1A24]">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: "95%" }}
                viewport={{ once: true }}
                transition={{ duration: 1.5, delay: 2 }}
                className="h-full rounded-full bg-gradient-to-r from-[#d4af37] to-[#FFD700] shadow-[0_0_10px_rgba(212,175,55,0.6)]"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 1.7 }}
            className="rounded-2xl p-6 backdrop-blur-sm"
            style={{
              border: theme === 'light' ? '2px solid #0f0f0f' : '1px solid rgba(212, 175, 55, 0.2)',
              backgroundColor: theme === 'light' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(19, 19, 26, 0.5)',
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p
                  className="text-sm mb-2"
                  style={{ color: theme === 'light' ? '#4a4a4a' : 'rgba(245, 245, 247, 0.7)' }}
                >
                  {t('landing.visuals.multi_platform.reach_multiplied')}
                </p>
                <p
                  style={{
                    color: theme === 'light' ? '#0f0f0f' : 'transparent',
                    backgroundImage: theme === 'light' ? 'none' : 'linear-gradient(to right, #FFD700, #d4af37)',
                    backgroundClip: theme === 'light' ? 'unset' : 'text',
                    WebkitBackgroundClip: theme === 'light' ? 'unset' : 'text',
                    WebkitTextFillColor: theme === 'light' ? '#0f0f0f' : 'transparent',
                  }}
                >
                  {t('landing.visuals.multi_platform.reach_multiplied_value')}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#d4af37]/20">
                <TrendingUp className="h-6 w-6 text-[#d4af37]" />
              </div>
            </div>
            <p
              className="mt-2 text-xs"
              style={{ color: theme === 'light' ? '#4a4a4a' : 'rgba(245, 245, 247, 0.5)' }}
            >
              {t('landing.visuals.multi_platform.reach_description')}
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

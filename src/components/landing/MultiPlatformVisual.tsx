import { motion } from "motion/react";
import { TrendingUp } from "lucide-react";
import { useTranslation } from "react-i18next";
import { OrbitingPhonesAnimation } from "./OrbitingPhonesAnimation";

export function MultiPlatformVisual() {
  const { t } = useTranslation();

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
          <h2 className="mb-4 bg-gradient-to-r from-[#FFD700] via-[#d4af37] to-[#B8860B] bg-clip-text text-transparent">
            {t('landing.visuals.multi_platform.title')}
          </h2>
          <p className="text-[#F5F5F7]/70">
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
            className="rounded-2xl border border-[#d4af37]/20 bg-[#13131A]/50 p-6 backdrop-blur-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#F5F5F7]/70 mb-2">{t('landing.visuals.multi_platform.time_saved')}</p>
                <p className="bg-gradient-to-r from-[#FFD700] to-[#d4af37] bg-clip-text text-transparent">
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
            className="rounded-2xl border border-[#d4af37]/20 bg-[#13131A]/50 p-6 backdrop-blur-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#F5F5F7]/70 mb-2">{t('landing.visuals.multi_platform.reach_multiplied')}</p>
                <p className="bg-gradient-to-r from-[#FFD700] to-[#d4af37] bg-clip-text text-transparent">
                  {t('landing.visuals.multi_platform.reach_multiplied_value')}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#d4af37]/20">
                <TrendingUp className="h-6 w-6 text-[#d4af37]" />
              </div>
            </div>
            <p className="mt-2 text-xs text-[#F5F5F7]/50">
              {t('landing.visuals.multi_platform.reach_description')}
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

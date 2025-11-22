import { motion } from "motion/react";
import { PenSquare, Folder, Image, BarChart3, Search, Calendar } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useTheme } from "../../contexts/ThemeContext";

export function FeaturesSection() {
  const { t } = useTranslation();
  const { theme } = useTheme();

  const features = [
    {
      icon: PenSquare,
      key: "multi_platform",
    },
    {
      icon: Folder,
      key: "projects",
    },
    {
      icon: Image,
      key: "media",
    },
    {
      icon: BarChart3,
      key: "analytics",
    },
    {
      icon: Search,
      key: "keywords",
    },
    {
      icon: Calendar,
      key: "scheduling",
    },
  ];

  return (
    <section id="features" className="relative py-24 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#d4af37]/5 to-transparent" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2
            className="mb-4"
            style={{
              color: theme === 'light' ? '#d19c05' : 'transparent',
              backgroundImage: theme === 'light' ? 'none' : 'linear-gradient(to right, #FFD700, #d4af37, #B8860B)',
              backgroundClip: theme === 'light' ? 'unset' : 'text',
              WebkitBackgroundClip: theme === 'light' ? 'unset' : 'text',
              WebkitTextFillColor: theme === 'light' ? '#d19c05' : 'transparent',
            }}
          >
            {t("landing.features.section_title")}
          </h2>
          <p
            className="max-w-2xl mx-auto"
            style={{ color: theme === 'light' ? '#0f0f0f' : 'rgba(245, 245, 247, 0.7)' }}
          >
            {t("landing.features.section_subtitle")}
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="group relative"
              >
                <div
                  className="relative h-full rounded-2xl border p-8 transition-all"
                  style={{
                    border: theme === 'light' ? '1px solid rgba(255, 195, 39, 0.3)' : '1px solid rgba(212, 175, 55, 0.2)',
                    backgroundColor: theme === 'light' ? 'rgba(217, 207, 187, 0.65)' : 'rgba(19, 19, 26, 0.5)',
                    backdropFilter: 'blur(12px)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = theme === 'light' ? 'rgba(255, 195, 39, 0.5)' : 'rgba(212, 175, 55, 0.4)';
                    e.currentTarget.style.boxShadow = '0 0 40px rgba(212, 175, 55, 0.15)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = theme === 'light' ? 'rgba(255, 195, 39, 0.3)' : 'rgba(212, 175, 55, 0.2)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  {/* Icon */}
                  <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-[#d4af37]/20 to-[#FFD700]/20 transition-shadow group-hover:shadow-[0_0_30px_rgba(212,175,55,0.4)]">
                    <Icon className="h-7 w-7 text-[#d4af37]" />
                  </div>

                  {/* Content */}
                  <h3
                    className="mb-3"
                    style={{ color: theme === 'light' ? '#ffffff' : '#F5F5F7' }}
                  >
                    {t(`landing.features.${feature.key}.title`)}
                  </h3>
                  <p
                    className="mb-4 text-sm"
                    style={{ color: theme === 'light' ? '#4a4a4a' : 'rgba(245, 245, 247, 0.7)' }}
                  >
                    {t(`landing.features.${feature.key}.description`)}
                  </p>

                  {/* Stat Badge */}
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#d4af37]/30 bg-[#d4af37]/10 px-3 py-1">
                    <div className="h-1.5 w-1.5 rounded-full bg-[#d4af37] shadow-[0_0_6px_rgba(212,175,55,0.8)]" />
                    <span className="text-xs text-[#d4af37]">
                      {t(`landing.features.${feature.key}.stat`)}
                    </span>
                  </div>

                  {/* Glow Effect */}
                  <div className="absolute inset-0 -z-10 rounded-2xl bg-gradient-to-br from-[#d4af37]/0 to-[#d4af37]/5 opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

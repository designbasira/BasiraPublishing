import { motion } from "motion/react";
import { TrendingUp } from "lucide-react";
import { useTranslation } from "react-i18next";

const platforms = [
  { name: "Instagram", color: "#E1306C" },
  { name: "TikTok", color: "#000000" },
  { name: "YouTube", color: "#FF0000" },
  { name: "Twitter", color: "#1DA1F2" },
  { name: "Facebook", color: "#1877F2" },
  { name: "LinkedIn", color: "#0A66C2" },
  { name: "Pinterest", color: "#E60023" },
  { name: "Snapchat", color: "#FFFC00" },
  { name: "WhatsApp", color: "#25D366" },
  { name: "Threads", color: "#000000" },
  { name: "Reddit", color: "#FF4500" },
  { name: "Telegram", color: "#0088cc" },
];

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

        {/* Visual Circle */}
        <div className="relative mx-auto max-w-4xl">
          <div className="relative h-[600px] md:h-[700px]">
            {/* Center Post */}
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
            >
              <div className="relative">
                <div className="flex h-40 w-40 items-center justify-center rounded-3xl bg-gradient-to-br from-[#d4af37] to-[#FFD700] shadow-[0_0_80px_rgba(212,175,55,0.6)]">
                  <svg className="h-20 w-20 text-[#0A0A0F]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </div>
                <motion.div
                  className="absolute inset-0 rounded-3xl bg-gradient-to-br from-[#d4af37] to-[#FFD700] blur-xl"
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.5, 0.8, 0.5],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              </div>
            </motion.div>

            {/* Platform Icons */}
            {platforms.map((platform, index) => {
              const angle = (index * 360) / platforms.length;
              const radius = 250;
              const x = Math.cos((angle - 90) * (Math.PI / 180)) * radius;
              const y = Math.sin((angle - 90) * (Math.PI / 180)) * radius;

              return (
                <div key={platform.name}>
                  {/* Connection Line */}
                  <svg
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                    style={{ width: "100%", height: "100%", overflow: "visible" }}
                  >
                    <motion.line
                      x1="50%"
                      y1="50%"
                      x2={`calc(50% + ${x}px)`}
                      y2={`calc(50% + ${y}px)`}
                      stroke="#d4af37"
                      strokeWidth="2"
                      strokeDasharray="8,8"
                      initial={{ pathLength: 0, opacity: 0 }}
                      whileInView={{ pathLength: 1, opacity: 0.4 }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, delay: 0.8 + index * 0.05 }}
                    />
                  </svg>

                  {/* Platform Icon */}
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 1 + index * 0.08 }}
                    className="absolute left-1/2 top-1/2"
                    style={{
                      transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`,
                    }}
                  >
                    <motion.div
                      whileHover={{ scale: 1.2 }}
                      className="relative flex h-16 w-16 items-center justify-center rounded-2xl border-2 shadow-lg cursor-pointer"
                      style={{
                        backgroundColor: platform.color === "#000000" ? "#1A1A24" : platform.color,
                        borderColor: platform.color,
                        boxShadow: `0 0 25px ${platform.color}60`,
                      }}
                    >
                      <span className="text-xs text-white">
                        {platform.name.length > 8 ? platform.name.slice(0, 2) : platform.name.slice(0, 3)}
                      </span>
                    </motion.div>

                    {/* Platform Name */}
                    <div className="absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap text-xs text-[#F5F5F7]/70">
                      {platform.name}
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>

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
      </div>
    </section>
  );
}

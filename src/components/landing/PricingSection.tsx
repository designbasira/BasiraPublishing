import { motion } from "motion/react";
import { Check, Star, Clock } from "lucide-react";
import { Button } from "../ui/button";
import { useTranslation } from "react-i18next";
import { useTheme } from "../../contexts/ThemeContext";

interface PricingSectionProps {
  onOpenAuthModal: (mode: "login" | "signup") => void;
}

export function PricingSection({ onOpenAuthModal }: PricingSectionProps) {
  const { t } = useTranslation();
  const { theme } = useTheme();

  const plans = [
    {
      key: "free",
      highlighted: false,
    },
    {
      key: "premium",
      highlighted: true,
    },
    {
      key: "enterprise",
      highlighted: false,
    },
  ];

  return (
    <section id="pricing" className="relative py-24 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#d4af37]/5 to-transparent" />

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
              color: theme === 'light' ? '#d19c05' : 'transparent',
              backgroundImage: theme === 'light' ? 'none' : 'linear-gradient(to right, #FFD700, #d4af37, #B8860B)',
              backgroundClip: theme === 'light' ? 'unset' : 'text',
              WebkitBackgroundClip: theme === 'light' ? 'unset' : 'text',
              WebkitTextFillColor: theme === 'light' ? '#d19c05' : 'transparent',
            }}
          >
            {t("landing.pricing.section_title")}
          </h2>
          <p style={{ color: theme === 'light' ? '#111111' : 'rgba(245, 245, 247, 0.7)' }}>
            {t("landing.pricing.section_subtitle")}
          </p>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -10 }}
              className={`relative rounded-3xl border p-8 backdrop-blur-sm transition-all ${
                plan.highlighted
                  ? "border-[#d4af37] shadow-[0_0_60px_rgba(212,175,55,0.3)] scale-105 md:scale-110"
                  : "border-[#d4af37]/20 hover:border-[#d4af37]/40"
              }`}
              style={{
                background: plan.highlighted && theme === 'light'
                  ? 'linear-gradient(180deg, #0c0c0c 0%, #4a4a4a 100%)'
                  : plan.highlighted
                  ? 'linear-gradient(to bottom, rgba(212, 175, 55, 0.1), rgba(19, 19, 26, 0.5))'
                  : theme === 'light'
                  ? 'rgba(217, 207, 187, 0.65)'
                  : 'rgba(19, 19, 26, 0.5)',
                backdropFilter: plan.highlighted ? 'none' : 'blur(12px)',
              }}
            >
              {/* Badge */}
              {t(`landing.pricing.${plan.key}.badge`, { defaultValue: "" }) && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <div className="flex items-center gap-1 rounded-full bg-gradient-to-r from-[#d4af37] to-[#FFD700] px-4 py-1.5 shadow-[0_0_20px_rgba(212,175,55,0.6)]">
                    <Star className="h-3 w-3 text-[#0A0A0F]" fill="#0A0A0F" />
                    <span className="text-xs text-[#0A0A0F]">
                      {t(`landing.pricing.${plan.key}.badge`)}
                    </span>
                  </div>
                </div>
              )}

              {/* Header */}
              <div className="mb-6">
                <h3
                  className="mb-2"
                  style={{
                    color: plan.highlighted && theme === 'light' ? '#ffffff' : theme === 'light' ? '#111111' : '#F5F5F7',
                  }}
                >
                  {t(`landing.pricing.${plan.key}.name`)}
                </h3>
                <p
                  className="text-sm"
                  style={{
                    color: plan.highlighted && theme === 'light' ? 'rgba(255, 255, 255, 0.9)' : theme === 'light' ? '#111111' : 'rgba(245, 245, 247, 0.7)',
                  }}
                >
                  {t(`landing.pricing.${plan.key}.description`)}
                </p>
              </div>

              {/* Price */}
              <div className="mb-6">
                <div className="flex items-baseline gap-1">
                  <span
                    style={{
                      color: plan.highlighted && theme === 'light' ? '#ffffff' : theme === 'light' ? '#111111' : plan.highlighted ? 'transparent' : '#F5F5F7',
                      backgroundImage: plan.highlighted && theme === 'dark' ? 'linear-gradient(to right, #FFD700, #d4af37)' : 'none',
                      backgroundClip: plan.highlighted && theme === 'dark' ? 'text' : 'unset',
                      WebkitBackgroundClip: plan.highlighted && theme === 'dark' ? 'text' : 'unset',
                      WebkitTextFillColor: plan.highlighted && theme === 'dark' ? 'transparent' : 'unset',
                    }}
                  >
                    {t(`landing.pricing.${plan.key}.price`)}
                  </span>
                  <span
                    className="text-sm"
                    style={{
                      color: plan.highlighted && theme === 'light' ? 'rgba(255, 255, 255, 0.7)' : theme === 'light' ? 'rgba(17, 17, 17, 0.6)' : 'rgba(245, 245, 247, 0.5)',
                    }}
                  >
                    {t(`landing.pricing.${plan.key}.period`)}
                  </span>
                </div>
              </div>

              {/* Features */}
              <ul className="mb-8 space-y-3">
                {(t(`landing.pricing.${plan.key}.features`, { returnObjects: true }) as string[]).map((feature, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full ${
                        plan.highlighted ? "bg-[#d4af37]" : "bg-[#d4af37]/20"
                      }`}
                    >
                      <Check className={`h-3 w-3 ${plan.highlighted ? "text-[#0A0A0F]" : "text-[#d4af37]"}`} />
                    </div>
                    <span
                      className="text-sm"
                      style={{
                        color: plan.highlighted && theme === 'light' ? 'rgba(255, 255, 255, 0.9)' : theme === 'light' ? '#111111' : 'rgba(245, 245, 247, 0.7)',
                      }}
                    >
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Stat */}
              {t(`landing.pricing.${plan.key}.stat`, { defaultValue: "" }) && (
                <div className="mb-6 rounded-xl border border-[#d4af37]/30 bg-[#d4af37]/10 p-3">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-[#d4af37]" />
                    <span className="text-sm text-[#d4af37]">
                      {t(`landing.pricing.${plan.key}.stat`)}
                    </span>
                  </div>
                </div>
              )}

              {/* CTA */}
              <Button
                onClick={() => onOpenAuthModal("signup")}
                className={`w-full ${
                  plan.highlighted
                    ? "bg-gradient-to-r from-[#d4af37] to-[#FFD700] text-[#0A0A0F] hover:shadow-[0_0_40px_rgba(212,175,55,0.8)]"
                    : "border-[#d4af37] text-[#d4af37] hover:bg-[#d4af37]/10"
                }`}
                variant={plan.highlighted ? "default" : "outline"}
                size="lg"
              >
                {t(`landing.pricing.${plan.key}.cta`)}
              </Button>
            </motion.div>
          ))}
        </div>

        {/* Benefits Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-24"
        >
          <h3 className="mb-12 text-center bg-gradient-to-r from-[#FFD700] to-[#d4af37] bg-clip-text text-transparent">
            {t("landing.pricing.benefits_title")}
          </h3>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[Clock, Star, Check].map((Icon, index) => {
              const benefits = t("landing.pricing.benefits", { returnObjects: true }) as Array<{
                title: string;
                description: string;
              }>;
              const benefit = benefits[index];

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="rounded-2xl border p-6"
                  style={{
                    border: theme === 'light' ? '1px solid rgba(255, 195, 39, 0.3)' : '1px solid rgba(212, 175, 55, 0.2)',
                    backgroundColor: theme === 'light' ? 'rgba(217, 207, 187, 0.65)' : 'rgba(19, 19, 26, 0.5)',
                    backdropFilter: 'blur(12px)',
                  }}
                >
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#d4af37]/20">
                    <Icon className="h-6 w-6 text-[#d4af37]" />
                  </div>
                  <h4
                    className="mb-2"
                    style={{ color: theme === 'light' ? '#111111' : '#F5F5F7' }}
                  >
                    {benefit.title}
                  </h4>
                  <p
                    className="text-sm"
                    style={{ color: theme === 'light' ? '#111111' : 'rgba(245, 245, 247, 0.7)' }}
                  >
                    {benefit.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

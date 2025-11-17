import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Card } from "../../components/ui/card";
import { Cookie, Clock, Shield, Settings, Eye, BarChart, ArrowLeft } from "lucide-react";
import { COMPANY_INFO } from "../../config/company-info";
import { Link } from "react-router-dom";

export function CookiePolicyPage() {
  const { t } = useTranslation();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  const sections = [
    {
      id: "introduction",
      icon: Cookie,
      title: t("legal.cookie_policy.sections.introduction.title"),
      content: t("legal.cookie_policy.sections.introduction.content"),
    },
    {
      id: "what_are_cookies",
      icon: Eye,
      title: t("legal.cookie_policy.sections.what_are_cookies.title"),
      content: t("legal.cookie_policy.sections.what_are_cookies.content"),
    },
    {
      id: "types_of_cookies",
      icon: Settings,
      title: t("legal.cookie_policy.sections.types_of_cookies.title"),
      items: t("legal.cookie_policy.sections.types_of_cookies.items", { returnObjects: true }) as Array<{ title: string; description: string }>,
    },
    {
      id: "purposes",
      icon: BarChart,
      title: t("legal.cookie_policy.sections.purposes.title"),
      items: t("legal.cookie_policy.sections.purposes.items", { returnObjects: true }) as string[],
    },
    {
      id: "duration",
      icon: Clock,
      title: t("legal.cookie_policy.sections.duration.title"),
      content: t("legal.cookie_policy.sections.duration.content"),
    },
    {
      id: "consent",
      icon: Shield,
      title: t("legal.cookie_policy.sections.consent.title"),
      content: t("legal.cookie_policy.sections.consent.content"),
    },
    {
      id: "manage_cookies",
      icon: Settings,
      title: t("legal.cookie_policy.sections.manage_cookies.title"),
      content: t("legal.cookie_policy.sections.manage_cookies.content"),
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0A0A0F] via-[#13131A] to-[#0A0A0F] pt-20">
      {/* Back to Home Button */}
      <Link
        to="/"
        className="fixed top-28 left-8 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#d4af37] to-[#FFD700] shadow-lg transition-all hover:shadow-[0_0_20px_rgba(212,175,55,0.5)] hover:scale-110"
      >
        <ArrowLeft className="h-6 w-6 text-[#0A0A0F]" />
      </Link>

      {/* Hero Section */}
      <div className="relative border-b border-[#d4af37]/20 bg-gradient-to-b from-[#0A0A0F] to-[#13131A]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#d4af37]/5 via-transparent to-transparent" />

        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <div className="mb-6 flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#d4af37] to-[#FFD700] shadow-[0_0_30px_rgba(212,175,55,0.3)]">
                <Cookie className="h-8 w-8 text-[#0A0A0F]" />
              </div>
            </div>

            <h1 className="mb-4 text-4xl font-bold tracking-tight text-[#F5F5F7] sm:text-5xl lg:text-6xl">
              {t("legal.cookie_policy.title")}
            </h1>

            <p className="text-lg text-[#F5F5F7]/70">
              {t("legal.cookie_policy.subtitle")}
            </p>

            <div className="mt-6 flex items-center justify-center gap-4 text-sm text-[#F5F5F7]/50">
              <span>{COMPANY_INFO.name}</span>
              <span>•</span>
              <span>{t("legal.cookie_policy.last_updated")}</span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-8"
        >
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <motion.div key={section.id} variants={itemVariants}>
                <Card className="p-8 card-luxury">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#d4af37]/20 to-[#FFD700]/10">
                      <Icon className="h-6 w-6 text-[#d4af37]" />
                    </div>

                    <div className="flex-1">
                      <h2 className="mb-4 text-2xl font-bold text-[#F5F5F7]">
                        {section.title}
                      </h2>

                      {section.content && (
                        <p className="text-[#F5F5F7]/70 leading-relaxed whitespace-pre-line">
                          {section.content}
                        </p>
                      )}

                      {section.items && Array.isArray(section.items) && (
                        <ul className="space-y-3">
                          {section.items.map((item: any, index: number) => (
                            <li key={index} className="flex items-start gap-3">
                              <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-[#d4af37]/10 text-xs font-bold text-[#d4af37]">
                                {index + 1}
                              </span>
                              <div className="flex-1">
                                {typeof item === "string" ? (
                                  <p className="text-[#F5F5F7]/70">{item}</p>
                                ) : (
                                  <>
                                    <p className="font-semibold text-[#F5F5F7] mb-1">
                                      {item.title}
                                    </p>
                                    <p className="text-[#F5F5F7]/70">
                                      {item.description}
                                    </p>
                                  </>
                                )}
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}

          {/* Contact Section */}
          <motion.div variants={itemVariants}>
            <Card className="p-8 card-luxury bg-gradient-to-br from-[#d4af37]/5 to-transparent border-[#d4af37]/20">
              <div className="text-center">
                <h2 className="mb-4 text-2xl font-bold text-[#F5F5F7]">
                  {t("legal.cookie_policy.contact.title")}
                </h2>
                <p className="text-[#F5F5F7]/70 mb-6">
                  {t("legal.cookie_policy.contact.description")}
                </p>
                <a
                  href={`mailto:${COMPANY_INFO.contact.email}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#d4af37] to-[#FFD700] px-6 py-3 font-semibold text-[#0A0A0F] transition-all hover:shadow-[0_0_20px_rgba(212,175,55,0.3)]"
                >
                  {COMPANY_INFO.contact.email}
                </a>
              </div>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

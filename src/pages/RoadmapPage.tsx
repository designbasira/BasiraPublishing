import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Card } from "../components/ui/card";
import { Map, Rocket, Zap, Star, Check, Clock, Target, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export function RoadmapPage() {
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

  const roadmapItems = t("roadmap.items", { returnObjects: true }) as Array<{
    quarter: string;
    status: string;
    features: Array<{ title: string; description: string; status: string }>;
  }>;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <Check className="w-5 h-5 text-green-400" />;
      case "in_progress":
        return <Clock className="w-5 h-5 text-yellow-400" />;
      default:
        return <Target className="w-5 h-5 text-blue-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "border-green-500/50 bg-green-500/5";
      case "in_progress":
        return "border-yellow-500/50 bg-yellow-500/5";
      default:
        return "border-blue-500/50 bg-blue-500/5";
    }
  };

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

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <div className="mb-8 flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#d4af37] to-[#FFD700] shadow-[0_0_30px_rgba(212,175,55,0.3)]">
                <Map className="h-8 w-8 text-[#0A0A0F]" />
              </div>
            </div>

            <h1 className="mb-4 text-4xl font-bold tracking-tight text-[#F5F5F7] sm:text-5xl lg:text-6xl">
              {t("roadmap.title")}
            </h1>

            <p className="text-lg text-[#F5F5F7]/70 max-w-3xl mx-auto">
              {t("roadmap.subtitle")}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-12"
        >
          {roadmapItems.map((item, index) => (
            <motion.div key={index} variants={itemVariants}>
              <div className="mb-6">
                <div className="flex items-center gap-3">
                  <Rocket className="w-6 h-6 text-[#d4af37]" />
                  <h2 className="text-3xl font-bold text-[#F5F5F7]">{item.quarter}</h2>
                  <span
                    className={`ml-auto px-4 py-1 rounded-full text-sm font-semibold ${
                      item.status === "completed"
                        ? "bg-green-500/20 text-green-400 border border-green-500/50"
                        : item.status === "in_progress"
                        ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/50"
                        : "bg-blue-500/20 text-blue-400 border border-blue-500/50"
                    }`}
                  >
                    {t(`roadmap.status.${item.status}`)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {item.features.map((feature, featureIndex) => (
                  <Card
                    key={featureIndex}
                    className={`p-6 card-luxury ${getStatusColor(feature.status)}`}
                  >
                    <div className="flex items-start gap-3 mb-4">
                      {getStatusIcon(feature.status)}
                      <h3 className="text-xl font-semibold text-[#F5F5F7] flex-1">
                        {feature.title}
                      </h3>
                    </div>
                    <p className="text-[#F5F5F7]/70 leading-relaxed">
                      {feature.description}
                    </p>
                  </Card>
                ))}
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-16"
        >
          <Card className="p-8 card-luxury bg-gradient-to-br from-[#d4af37]/5 to-transparent border-[#d4af37]/20 text-center">
            <Star className="w-12 h-12 text-[#d4af37] mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-[#F5F5F7] mb-4">
              {t("roadmap.cta.title")}
            </h2>
            <p className="text-[#F5F5F7]/70 mb-6 max-w-2xl mx-auto">
              {t("roadmap.cta.description")}
            </p>
            <a
              href="mailto:contact@basirapublishing.com"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#d4af37] to-[#FFD700] px-6 py-3 font-semibold text-[#0A0A0F] transition-all hover:shadow-[0_0_20px_rgba(212,175,55,0.3)]"
            >
              {t("roadmap.cta.button")}
            </a>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

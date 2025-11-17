import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Card } from "../components/ui/card";
import { FileText, Plus, Zap, Bug, Sparkles, Shield, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export function ChangelogPage() {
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

  const changelogEntries = t("changelog.entries", { returnObjects: true }) as Array<{
    version: string;
    date: string;
    changes: Array<{ type: string; description: string }>;
  }>;

  const getChangeIcon = (type: string) => {
    switch (type) {
      case "new":
        return <Plus className="w-5 h-5 text-green-400" />;
      case "improvement":
        return <Zap className="w-5 h-5 text-blue-400" />;
      case "fix":
        return <Bug className="w-5 h-5 text-yellow-400" />;
      case "security":
        return <Shield className="w-5 h-5 text-red-400" />;
      default:
        return <Sparkles className="w-5 h-5 text-purple-400" />;
    }
  };

  const getChangeColor = (type: string) => {
    switch (type) {
      case "new":
        return "bg-green-500/10 border-green-500/30";
      case "improvement":
        return "bg-blue-500/10 border-blue-500/30";
      case "fix":
        return "bg-yellow-500/10 border-yellow-500/30";
      case "security":
        return "bg-red-500/10 border-red-500/30";
      default:
        return "bg-purple-500/10 border-purple-500/30";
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
                <FileText className="h-8 w-8 text-[#0A0A0F]" />
              </div>
            </div>

            <h1 className="mb-4 text-4xl font-bold tracking-tight text-[#F5F5F7] sm:text-5xl lg:text-6xl">
              {t("changelog.title")}
            </h1>

            <p className="text-lg text-[#F5F5F7]/70 max-w-3xl mx-auto">
              {t("changelog.subtitle")}
            </p>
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
          {changelogEntries.map((entry, index) => (
            <motion.div key={index} variants={itemVariants}>
              <Card className="p-8 card-luxury">
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#d4af37]/20">
                  <div>
                    <h2 className="text-2xl font-bold text-[#F5F5F7] mb-1">
                      {entry.version}
                    </h2>
                    <p className="text-sm text-[#F5F5F7]/50">{entry.date}</p>
                  </div>
                  <div className="px-4 py-2 rounded-lg bg-[#d4af37]/10 border border-[#d4af37]/30">
                    <span className="text-[#d4af37] font-semibold">
                      {t("changelog.latest")}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  {entry.changes.map((change, changeIndex) => (
                    <div
                      key={changeIndex}
                      className={`flex items-start gap-3 p-4 rounded-lg border ${getChangeColor(
                        change.type
                      )}`}
                    >
                      <div className="flex-shrink-0 mt-0.5">
                        {getChangeIcon(change.type)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-semibold uppercase text-[#F5F5F7]/70">
                            {t(`changelog.types.${change.type}`)}
                          </span>
                        </div>
                        <p className="text-[#F5F5F7]/90 leading-relaxed">
                          {change.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Subscribe Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-16"
        >
          <Card className="p-8 card-luxury bg-gradient-to-br from-[#d4af37]/5 to-transparent border-[#d4af37]/20 text-center">
            <Sparkles className="w-12 h-12 text-[#d4af37] mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-[#F5F5F7] mb-4">
              {t("changelog.subscribe.title")}
            </h2>
            <p className="text-[#F5F5F7]/70 mb-6 max-w-2xl mx-auto">
              {t("changelog.subscribe.description")}
            </p>
            <a
              href="mailto:contact@basirapublishing.com?subject=Subscribe to Updates"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#d4af37] to-[#FFD700] px-6 py-3 font-semibold text-[#0A0A0F] transition-all hover:shadow-[0_0_20px_rgba(212,175,55,0.3)]"
            >
              {t("changelog.subscribe.button")}
            </a>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

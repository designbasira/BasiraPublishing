import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import { Card } from "../components/ui/card";
import { FileText, Plus, Zap, Bug, Sparkles, Shield, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { useTheme } from "../contexts/ThemeContext";

export function ChangelogPage() {
  const { t } = useTranslation();
  const { theme } = useTheme();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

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
    const iconColor = theme === 'light' ? '#d19c05' : (
      type === "new" ? "text-green-400" :
      type === "improvement" ? "text-blue-400" :
      type === "fix" ? "text-yellow-400" :
      type === "security" ? "text-red-400" : "text-purple-400"
    );

    const iconProps = theme === 'light'
      ? { className: "w-5 h-5", style: { color: '#d19c05' } }
      : { className: `w-5 h-5 ${iconColor}` };

    switch (type) {
      case "new":
        return <Plus {...iconProps} />;
      case "improvement":
        return <Zap {...iconProps} />;
      case "fix":
        return <Bug {...iconProps} />;
      case "security":
        return <Shield {...iconProps} />;
      default:
        return <Sparkles {...iconProps} />;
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
    <div
      className="min-h-screen pt-20"
      style={{
        background: theme === 'light'
          ? 'var(--bg-primary)'
          : 'linear-gradient(to bottom, #0A0A0F, #13131A, #0A0A0F)',
      }}
    >
      {/* Back to Home Button */}
      <Link
        to="/"
        className="fixed top-32 z-50 flex h-12 w-12 items-center justify-center rounded-full shadow-lg transition-all hover:shadow-[0_0_20px_rgba(212,175,55,0.5)] hover:scale-110"
        style={{
          left: '2rem',
          background: theme === 'light' ? '#ffc327' : 'linear-gradient(to bottom right, #d4af37, #FFD700)',
        }}
      >
        <ArrowLeft className="h-6 w-6" style={{ color: theme === 'light' ? '#3a3a3a' : '#0A0A0F' }} />
      </Link>

      {/* Hero Section */}
      <div
        className="relative border-b py-16 lg:py-24"
        style={{
          background: theme === 'light'
            ? 'var(--bg-primary)'
            : 'linear-gradient(to bottom, #0A0A0F, #13131A)',
          borderBottomColor: theme === 'light' ? 'rgba(244, 175, 55, 0.35)' : 'rgba(212, 175, 55, 0.2)',
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background: theme === 'light'
              ? 'radial-gradient(circle at center, rgba(255, 195, 39, 0.05), transparent)'
              : 'radial-gradient(circle at center, rgba(212, 175, 55, 0.05), transparent)',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-6 sm:px-8 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <div className="mb-8 mt-4 flex justify-center">
              <div
                className="flex h-16 w-16 items-center justify-center rounded-2xl shadow-[0_0_30px_rgba(212,175,55,0.3)]"
                style={{
                  background: theme === 'light' ? '#ffc327' : 'linear-gradient(135deg, #d4af37, #FFD700)',
                  margin: '0 1rem'
                }}
              >
                <FileText className="h-8 w-8" style={{ color: theme === 'light' ? '#3a3a3a' : '#0A0A0F' }} />
              </div>
            </div>

            <h1
              className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl"
              style={{ color: theme === 'light' ? '#d19c05' : '#F5F5F7' }}
            >
              {t("changelog.title")}
            </h1>

            <p
              className="text-lg max-w-3xl mx-auto"
              style={{
                color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)',
                marginBottom: '1.5rem'
              }}
            >
              {t("changelog.subtitle")}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-4xl px-6 sm:px-8 lg:px-10 py-12 lg:py-16">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-8"
        >
          {changelogEntries.map((entry, index) => (
            <motion.div key={index} variants={itemVariants}>
              <Card
                className="p-8"
                style={{
                  background: theme === 'light' ? '#EBE3D0' : 'linear-gradient(135deg, rgba(26, 26, 36, 0.6) 0%, rgba(19, 19, 26, 0.8) 100%)',
                  backdropFilter: 'blur(12px)',
                  border: theme === 'light' ? '1px solid rgba(255, 195, 39, 0.3)' : '1px solid rgba(212, 175, 55, 0.1)',
                }}
              >
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#d4af37]/20">
                  <div>
                    <h2
                      className="text-2xl font-bold mb-1"
                      style={{ color: theme === 'light' ? '#d19c05' : '#F5F5F7' }}
                    >
                      {entry.version}
                    </h2>
                    <p
                      className="text-sm"
                      style={{ color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.5)' }}
                    >
                      {entry.date}
                    </p>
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
                          <span
                            className="text-xs font-semibold uppercase"
                            style={{ color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)' }}
                          >
                            {t(`changelog.types.${change.type}`)}
                          </span>
                        </div>
                        <p
                          className="leading-relaxed"
                          style={{ color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.9)' }}
                        >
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
          <Card
            className="p-8 text-center"
            style={{
              background: theme === 'light' ? '#EBE3D0' : 'linear-gradient(135deg, rgba(26, 26, 36, 0.6) 0%, rgba(19, 19, 26, 0.8) 100%)',
              backdropFilter: 'blur(12px)',
              border: theme === 'light' ? '1px solid rgba(255, 195, 39, 0.3)' : '1px solid rgba(212, 175, 55, 0.1)',
            }}
          >
            <Sparkles
              className="w-12 h-12 mx-auto mb-4"
              style={{ color: theme === 'light' ? '#ffc327' : '#d4af37' }}
            />
            <h2
              className="text-2xl font-bold mb-4"
              style={{ color: theme === 'light' ? '#d19c05' : '#F5F5F7' }}
            >
              {t("changelog.subscribe.title")}
            </h2>
            <p
              className="mb-6 max-w-2xl mx-auto"
              style={{ color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)' }}
            >
              {t("changelog.subscribe.description")}
            </p>
            <a
              href="mailto:contact@basirapublishing.com?subject=Subscribe to Updates"
              className="inline-flex items-center gap-2 rounded-lg px-6 py-3 font-semibold transition-all hover:shadow-[0_0_20px_rgba(212,175,55,0.3)]"
              style={{
                background: theme === 'light' ? 'linear-gradient(to right, #d19c05, #ffc327)' : 'linear-gradient(to right, #d4af37, #FFD700)',
                color: '#ffffff',
              }}
            >
              {t("changelog.subscribe.button")}
            </a>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

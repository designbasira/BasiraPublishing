import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import { Card } from "../components/ui/card";
import { Map, Rocket, Zap, Star, Check, Clock, Target, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { useTheme } from "../contexts/ThemeContext";

export function RoadmapPage() {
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

  const roadmapItems = t("roadmap.items", { returnObjects: true }) as Array<{
    quarter: string;
    status: string;
    features: Array<{ title: string; description: string; status: string }>;
  }>;

  const getStatusIcon = (status: string) => {
    const iconProps = theme === 'light'
      ? { className: "w-5 h-5", style: { color: '#d19c05' } }
      : {
          className: status === "completed" ? "w-5 h-5 text-green-400" :
                     status === "in_progress" ? "w-5 h-5 text-yellow-400" : "w-5 h-5 text-blue-400"
        };

    switch (status) {
      case "completed":
        return <Check {...iconProps} />;
      case "in_progress":
        return <Clock {...iconProps} />;
      default:
        return <Target {...iconProps} />;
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
                <Map className="h-8 w-8" style={{ color: theme === 'light' ? '#3a3a3a' : '#0A0A0F' }} />
              </div>
            </div>

            <h1
              className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl"
              style={{ color: theme === 'light' ? '#d19c05' : '#F5F5F7' }}
            >
              {t("roadmap.title")}
            </h1>

            <p
              className="text-lg max-w-3xl mx-auto"
              style={{
                color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)',
                marginBottom: '1.5rem'
              }}
            >
              {t("roadmap.subtitle")}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-10 py-12 lg:py-16">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-12"
        >
          {roadmapItems.map((item, index) => (
            <motion.div key={index} variants={itemVariants}>
              <div className="mb-6" style={{ marginTop: index > 0 ? '3rem' : '0' }}>
                <div className="flex items-center gap-3" style={{ gap: '0.75rem' }}>
                  <Rocket
                    className="w-6 h-6"
                    style={{ color: theme === 'light' ? '#ffc327' : '#d4af37' }}
                  />
                  <h2
                    className="text-3xl font-bold"
                    style={{ color: theme === 'light' ? '#d19c05' : '#F5F5F7' }}
                  >
                    {item.quarter}
                  </h2>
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
                    className={`p-6 transition-all group ${getStatusColor(feature.status)}`}
                    style={{
                      background: theme === 'light' ? '#EBE3D0' : 'linear-gradient(135deg, rgba(26, 26, 36, 0.6) 0%, rgba(19, 19, 26, 0.8) 100%)',
                      backdropFilter: 'blur(12px)',
                      border: theme === 'light' ? '1px solid rgba(255, 195, 39, 0.3)' : '1px solid rgba(212, 175, 55, 0.1)',
                    }}
                  >
                    <div className="flex items-start gap-3 mb-4">
                      {getStatusIcon(feature.status)}
                      <h3
                        className="text-xl font-semibold flex-1"
                        style={{ color: theme === 'light' ? '#d19c05' : '#F5F5F7' }}
                      >
                        {feature.title}
                      </h3>
                    </div>
                    <p
                      className="leading-relaxed"
                      style={{ color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)' }}
                    >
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
          <Card
            className="p-8 text-center"
            style={{
              background: theme === 'light' ? '#EBE3D0' : 'linear-gradient(135deg, rgba(26, 26, 36, 0.6) 0%, rgba(19, 19, 26, 0.8) 100%)',
              backdropFilter: 'blur(12px)',
              border: theme === 'light' ? '1px solid rgba(255, 195, 39, 0.3)' : '1px solid rgba(212, 175, 55, 0.1)',
            }}
          >
            <Star
              className="w-12 h-12 mx-auto mb-4"
              style={{ color: theme === 'light' ? '#ffc327' : '#d4af37' }}
            />
            <h2
              className="text-2xl font-bold mb-4"
              style={{ color: theme === 'light' ? '#d19c05' : '#F5F5F7' }}
            >
              {t("roadmap.cta.title")}
            </h2>
            <p
              className="mb-6 max-w-2xl mx-auto"
              style={{ color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)' }}
            >
              {t("roadmap.cta.description")}
            </p>
            <a
              href="mailto:contact@basirapublishing.com"
              className="inline-flex items-center gap-2 rounded-lg px-6 py-3 font-semibold transition-all hover:shadow-[0_0_20px_rgba(212,175,55,0.3)]"
              style={{
                background: theme === 'light' ? 'linear-gradient(to right, #d19c05, #ffc327)' : 'linear-gradient(to right, #d4af37, #FFD700)',
                color: '#ffffff',
              }}
            >
              {t("roadmap.cta.button")}
            </a>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

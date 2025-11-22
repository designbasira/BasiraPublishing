import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import { useTheme } from "../contexts/ThemeContext";
import { Card } from "../components/ui/card";
import { Book, Rocket, Share2, BarChart3, Settings, Lightbulb, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export function DocumentationPage() {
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

  const documentationSections = [
    {
      title: "Getting Started",
      icon: Rocket,
      items: [
        {
          title: "Quick Start Guide",
          description: "Get up and running with BasiraPublishing in minutes. Learn the basics and publish your first post.",
        },
        {
          title: "Installation & Setup",
          description: "Step-by-step instructions for setting up your account and configuring your first social media connections.",
        },
        {
          title: "First Steps",
          description: "Essential tips and best practices for new users to maximize your social media publishing workflow.",
        },
      ],
    },
    {
      title: "Platform Overview",
      icon: Settings,
      items: [
        {
          title: "Dashboard Navigation",
          description: "Understanding the main dashboard, navigation menus, and how to access all features efficiently.",
        },
        {
          title: "User Interface Guide",
          description: "Comprehensive overview of the UI components, layouts, and interaction patterns used throughout the platform.",
        },
        {
          title: "Account Settings",
          description: "Manage your profile, preferences, notifications, and account security settings.",
        },
      ],
    },
    {
      title: "Features",
      icon: Lightbulb,
      items: [
        {
          title: "Multi-Platform Publishing",
          description: "Publish to 12+ social networks simultaneously with optimized content for each platform.",
        },
        {
          title: "Content Scheduling",
          description: "Schedule posts in advance with intelligent timing suggestions to maximize engagement.",
        },
        {
          title: "Media Management",
          description: "Upload, organize, and optimize images and videos for all your social media channels.",
        },
      ],
    },
    {
      title: "Integrations",
      icon: Share2,
      items: [
        {
          title: "Social Media Connections",
          description: "Connect Facebook, Instagram, Twitter, LinkedIn, TikTok, YouTube, and more platforms.",
        },
        {
          title: "OAuth Authentication",
          description: "Secure OAuth 2.0 authentication flow for all supported platforms with token management.",
        },
        {
          title: "API Integrations",
          description: "Leverage third-party integrations and webhooks to extend platform capabilities.",
        },
      ],
    },
    {
      title: "Advanced Topics",
      icon: BarChart3,
      items: [
        {
          title: "Analytics & Insights",
          description: "Deep dive into analytics data, performance metrics, and audience insights across platforms.",
        },
        {
          title: "Team Collaboration",
          description: "Manage team members, assign roles, and collaborate on content creation and publishing.",
        },
        {
          title: "Advanced Automation",
          description: "Set up automated workflows, content recycling, and intelligent posting strategies.",
        },
      ],
    },
  ];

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
        className="fixed top-32 z-50 flex h-12 w-12 items-center justify-center rounded-full shadow-lg transition-all hover:scale-110"
        style={{
          left: '2rem',
          background: theme === 'light'
            ? '#ffc327'
            : 'linear-gradient(to bottom right, #d4af37, #FFD700)',
          boxShadow: theme === 'light'
            ? 'var(--shadow-md)'
            : '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.boxShadow = '0 0 20px rgba(212, 175, 55, 0.5)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow = theme === 'light' ? 'var(--shadow-md)' : '0 10px 15px -3px rgba(0, 0, 0, 0.5)';
        }}
      >
        <ArrowLeft
          className="h-6 w-6"
          style={{ color: theme === 'light' ? '#3a3a3a' : '#0A0A0F' }}
        />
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

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
                  background: theme === 'light'
                    ? '#ffc327'
                    : 'linear-gradient(to bottom right, #d4af37, #FFD700)',
                  margin: '0 1rem',
                }}
              >
                <Book
                  className="h-8 w-8"
                  style={{ color: theme === 'light' ? '#3a3a3a' : '#0A0A0F' }}
                />
              </div>
            </div>

            <h1
              className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl"
              style={{ color: theme === 'light' ? '#d19c05' : '#F5F5F7' }}
            >
              Documentation
            </h1>

            <p
              className="text-lg max-w-3xl mx-auto"
              style={{
                color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)',
                marginBottom: '1.5rem'
              }}
            >
              Everything you need to know about BasiraPublishing. Comprehensive guides, tutorials, and references to help you master social media publishing.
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
          {documentationSections.map((section, index) => (
            <motion.div key={index} variants={itemVariants}>
              <div className="mb-6" style={{ marginTop: index > 0 ? '3rem' : '0' }}>
                <div className="flex items-center" style={{ gap: '0.75rem' }}>
                  <section.icon
                    className="w-6 h-6"
                    style={{ color: theme === 'light' ? '#ffc327' : '#d4af37' }}
                  />
                  <h2
                    className="text-3xl font-bold"
                    style={{ color: theme === 'light' ? '#d19c05' : '#F5F5F7' }}
                  >
                    {section.title}
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {section.items.map((item, itemIndex) => (
                  <Card
                    key={itemIndex}
                    className="p-6 transition-all cursor-pointer group"
                    style={{
                      background: theme === 'light' ? '#EBE3D0' : 'linear-gradient(135deg, rgba(26, 26, 36, 0.6) 0%, rgba(19, 19, 26, 0.8) 100%)',
                      backdropFilter: 'blur(12px)',
                      border: theme === 'light' ? '1px solid rgba(255, 195, 39, 0.3)' : '1px solid rgba(212, 175, 55, 0.1)',
                      borderColor: theme === 'light' ? 'rgba(255, 195, 39, 0.3)' : 'rgba(212, 175, 55, 0.1)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = theme === 'light' ? 'rgba(255, 195, 39, 0.5)' : 'rgba(212, 175, 55, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = theme === 'light' ? 'rgba(255, 195, 39, 0.3)' : 'rgba(212, 175, 55, 0.1)';
                    }}
                  >
                    <h3
                      className="text-xl font-semibold mb-3 transition-colors"
                      style={{
                        color: theme === 'light' ? '#d19c05' : '#F5F5F7',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = theme === 'light' ? '#ffc327' : '#d4af37';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = theme === 'light' ? '#d19c05' : '#F5F5F7';
                      }}
                    >
                      {item.title}
                    </h3>
                    <p
                      className="leading-relaxed"
                      style={{ color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)' }}
                    >
                      {item.description}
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
              border: theme === 'light' ? '1px solid rgba(255, 195, 39, 0.3)' : '1px solid rgba(212, 175, 55, 0.2)',
            }}
          >
            <Book
              className="w-12 h-12 mx-auto mb-4"
              style={{ color: theme === 'light' ? '#ffc327' : '#d4af37' }}
            />
            <h2
              className="text-2xl font-bold mb-4"
              style={{ color: theme === 'light' ? '#d19c05' : '#F5F5F7' }}
            >
              Need More Help?
            </h2>
            <p
              className="mb-6 max-w-2xl mx-auto"
              style={{ color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)' }}
            >
              Can't find what you're looking for? Our support team is here to help you with any questions or issues.
            </p>
            <a
              href="mailto:support@basirapublishing.com"
              className="inline-flex items-center gap-2 rounded-lg px-6 py-3 font-semibold transition-all"
              style={{
                background: theme === 'light'
                  ? 'linear-gradient(to right, #d19c05, #ffc327)'
                  : 'linear-gradient(to right, #d4af37, #FFD700)',
                color: '#ffffff',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 0 20px rgba(212, 175, 55, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              Contact Support
            </a>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

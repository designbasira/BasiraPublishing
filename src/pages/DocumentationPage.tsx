import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Card } from "../components/ui/card";
import { Book, Rocket, Share2, BarChart3, Settings, Lightbulb, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export function DocumentationPage() {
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
                <Book className="h-8 w-8 text-[#0A0A0F]" />
              </div>
            </div>

            <h1 className="mb-4 text-4xl font-bold tracking-tight text-[#F5F5F7] sm:text-5xl lg:text-6xl">
              Documentation
            </h1>

            <p className="text-lg text-[#F5F5F7]/70 max-w-3xl mx-auto">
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
              <div className="mb-6">
                <div className="flex items-center gap-3">
                  <section.icon className="w-6 h-6 text-[#d4af37]" />
                  <h2 className="text-3xl font-bold text-[#F5F5F7]">{section.title}</h2>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {section.items.map((item, itemIndex) => (
                  <Card
                    key={itemIndex}
                    className="p-6 card-luxury hover:border-[#d4af37]/40 transition-all cursor-pointer group"
                  >
                    <h3 className="text-xl font-semibold text-[#F5F5F7] mb-3 group-hover:text-[#d4af37] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-[#F5F5F7]/70 leading-relaxed">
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
          <Card className="p-8 card-luxury bg-gradient-to-br from-[#d4af37]/5 to-transparent border-[#d4af37]/20 text-center">
            <Book className="w-12 h-12 text-[#d4af37] mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-[#F5F5F7] mb-4">
              Need More Help?
            </h2>
            <p className="text-[#F5F5F7]/70 mb-6 max-w-2xl mx-auto">
              Can't find what you're looking for? Our support team is here to help you with any questions or issues.
            </p>
            <a
              href="mailto:support@basirapublishing.com"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#d4af37] to-[#FFD700] px-6 py-3 font-semibold text-[#0A0A0F] transition-all hover:shadow-[0_0_20px_rgba(212,175,55,0.3)]"
            >
              Contact Support
            </a>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

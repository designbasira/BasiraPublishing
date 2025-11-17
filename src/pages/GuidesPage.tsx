import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Card } from "../components/ui/card";
import { BookOpen, GraduationCap, Send, BarChart, Users, HelpCircle, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export function GuidesPage() {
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

  const guideCategories = [
    {
      category: "Beginners",
      icon: GraduationCap,
      color: "from-green-500/20 to-green-600/10",
      borderColor: "border-green-500/30",
      guides: [
        {
          title: "Your First Post",
          description: "Learn how to create and publish your first social media post across multiple platforms.",
          readTime: "5 min read",
        },
        {
          title: "Understanding the Dashboard",
          description: "Navigate the BasiraPublishing dashboard like a pro with this comprehensive walkthrough.",
          readTime: "8 min read",
        },
        {
          title: "Connecting Social Accounts",
          description: "Step-by-step guide to securely connect your Facebook, Instagram, Twitter, and other accounts.",
          readTime: "10 min read",
        },
      ],
    },
    {
      category: "Publishing",
      icon: Send,
      color: "from-blue-500/20 to-blue-600/10",
      borderColor: "border-blue-500/30",
      guides: [
        {
          title: "Multi-Platform Publishing",
          description: "Master the art of publishing to 12+ platforms simultaneously with optimized content.",
          readTime: "12 min read",
        },
        {
          title: "Content Scheduling Strategies",
          description: "Learn when and how to schedule posts for maximum engagement and reach.",
          readTime: "15 min read",
        },
        {
          title: "Media Optimization Guide",
          description: "Best practices for images, videos, and media content across different social networks.",
          readTime: "10 min read",
        },
      ],
    },
    {
      category: "Analytics",
      icon: BarChart,
      color: "from-purple-500/20 to-purple-600/10",
      borderColor: "border-purple-500/30",
      guides: [
        {
          title: "Understanding Metrics",
          description: "Deep dive into engagement rates, reach, impressions, and other key performance indicators.",
          readTime: "12 min read",
        },
        {
          title: "Performance Reports",
          description: "Generate and interpret detailed performance reports to optimize your social strategy.",
          readTime: "10 min read",
        },
        {
          title: "Audience Insights",
          description: "Analyze your audience demographics, behaviors, and preferences across platforms.",
          readTime: "15 min read",
        },
      ],
    },
    {
      category: "Team Management",
      icon: Users,
      color: "from-orange-500/20 to-orange-600/10",
      borderColor: "border-orange-500/30",
      guides: [
        {
          title: "Adding Team Members",
          description: "Invite collaborators and manage team access with role-based permissions.",
          readTime: "7 min read",
        },
        {
          title: "Collaboration Workflows",
          description: "Set up approval processes and content review workflows for your team.",
          readTime: "12 min read",
        },
        {
          title: "Team Permissions Guide",
          description: "Configure granular permissions and access controls for different team roles.",
          readTime: "8 min read",
        },
      ],
    },
    {
      category: "Troubleshooting",
      icon: HelpCircle,
      color: "from-red-500/20 to-red-600/10",
      borderColor: "border-red-500/30",
      guides: [
        {
          title: "Common Connection Issues",
          description: "Resolve authentication problems and reconnect social media accounts.",
          readTime: "6 min read",
        },
        {
          title: "Publishing Failures",
          description: "Troubleshoot and fix common issues when posts fail to publish.",
          readTime: "8 min read",
        },
        {
          title: "API Rate Limits",
          description: "Understand and work within platform API rate limits to avoid disruptions.",
          readTime: "10 min read",
        },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0A0A0F] via-[#13131A] to-[#0A0A0F] pt-20">
      {/* Back to Home Button */}
      <Link
        to="/"
        className="fixed top-24 left-6 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#d4af37] to-[#FFD700] shadow-lg transition-all hover:shadow-[0_0_20px_rgba(212,175,55,0.5)] hover:scale-110"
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
            <div className="mb-6 flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#d4af37] to-[#FFD700] shadow-[0_0_30px_rgba(212,175,55,0.3)]">
                <BookOpen className="h-8 w-8 text-[#0A0A0F]" />
              </div>
            </div>

            <h1 className="mb-4 text-4xl font-bold tracking-tight text-[#F5F5F7] sm:text-5xl lg:text-6xl">
              Guides & Tutorials
            </h1>

            <p className="text-lg text-[#F5F5F7]/70 max-w-3xl mx-auto">
              Step-by-step tutorials and practical guides to help you master BasiraPublishing and grow your social media presence.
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
          {guideCategories.map((category, index) => (
            <motion.div key={index} variants={itemVariants}>
              <div className="mb-6">
                <div className="flex items-center gap-3">
                  <category.icon className="w-6 h-6 text-[#d4af37]" />
                  <h2 className="text-3xl font-bold text-[#F5F5F7]">{category.category}</h2>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {category.guides.map((guide, guideIndex) => (
                  <Card
                    key={guideIndex}
                    className={`p-6 card-luxury bg-gradient-to-br ${category.color} border ${category.borderColor} hover:border-[#d4af37]/40 transition-all cursor-pointer group`}
                  >
                    <div className="flex flex-col h-full">
                      <h3 className="text-xl font-semibold text-[#F5F5F7] mb-3 group-hover:text-[#d4af37] transition-colors">
                        {guide.title}
                      </h3>
                      <p className="text-[#F5F5F7]/70 leading-relaxed mb-4 flex-1">
                        {guide.description}
                      </p>
                      <div className="flex items-center justify-between pt-4 border-t border-[#d4af37]/10">
                        <span className="text-sm text-[#d4af37]">{guide.readTime}</span>
                        <span className="text-sm text-[#F5F5F7]/50 group-hover:text-[#d4af37] transition-colors">
                          Read guide →
                        </span>
                      </div>
                    </div>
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
            <BookOpen className="w-12 h-12 text-[#d4af37] mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-[#F5F5F7] mb-4">
              Can't Find What You Need?
            </h2>
            <p className="text-[#F5F5F7]/70 mb-6 max-w-2xl mx-auto">
              Request a new guide or tutorial topic. We're constantly adding new content based on user feedback.
            </p>
            <a
              href="mailto:guides@basirapublishing.com?subject=Guide Request"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#d4af37] to-[#FFD700] px-6 py-3 font-semibold text-[#0A0A0F] transition-all hover:shadow-[0_0_20px_rgba(212,175,55,0.3)]"
            >
              Request a Guide
            </a>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

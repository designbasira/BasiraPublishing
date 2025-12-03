import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import { useTheme } from "../contexts/ThemeContext";
import { Card } from "../components/ui/card";
import { BookOpen, GraduationCap, Send, BarChart, Users, HelpCircle, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export function GuidesPage() {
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
                <BookOpen
                  className="h-8 w-8"
                  style={{ color: theme === 'light' ? '#3a3a3a' : '#0A0A0F' }}
                />
              </div>
            </div>

            <h1
              className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl"
              style={{ color: theme === 'light' ? '#d19c05' : '#F5F5F7' }}
            >
              Guides & Tutorials
            </h1>

            <p
              className="text-lg max-w-3xl mx-auto"
              style={{
                color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)',
                marginBottom: '1.5rem'
              }}
            >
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
              <div className="mb-6" style={{ marginTop: index > 0 ? '3rem' : '0' }}>
                <div className="flex items-center" style={{ gap: '0.75rem' }}>
                  <category.icon
                    className="w-6 h-6"
                    style={{ color: theme === 'light' ? '#ffc327' : '#d4af37' }}
                  />
                  <h2
                    className="text-3xl font-bold"
                    style={{ color: theme === 'light' ? '#d19c05' : '#F5F5F7' }}
                  >
                    {category.category}
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {category.guides.map((guide, guideIndex) => (
                  <Card
                    key={guideIndex}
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
                    <div className="flex flex-col h-full">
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
                        {guide.title}
                      </h3>
                      <p
                        className="leading-relaxed mb-4 flex-1"
                        style={{ color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)' }}
                      >
                        {guide.description}
                      </p>
                      <div
                        className="flex items-center justify-between pt-4 border-t"
                        style={{
                          borderTopColor: theme === 'light' ? 'rgba(255, 195, 39, 0.2)' : 'rgba(212, 175, 55, 0.1)',
                        }}
                      >
                        <span
                          className="text-sm"
                          style={{ color: theme === 'light' ? '#ffc327' : '#d4af37' }}
                        >
                          {guide.readTime}
                        </span>
                        <span
                          className="text-sm transition-colors"
                          style={{
                            color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.5)',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.color = theme === 'light' ? '#ffc327' : '#d4af37';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.color = theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.5)';
                          }}
                        >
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
          <Card
            className="p-8 text-center"
            style={{
              background: theme === 'light' ? '#EBE3D0' : 'linear-gradient(135deg, rgba(26, 26, 36, 0.6) 0%, rgba(19, 19, 26, 0.8) 100%)',
              backdropFilter: 'blur(12px)',
              border: theme === 'light' ? '1px solid rgba(255, 195, 39, 0.3)' : '1px solid rgba(212, 175, 55, 0.2)',
            }}
          >
            <BookOpen
              className="w-12 h-12 mx-auto mb-4"
              style={{ color: theme === 'light' ? '#ffc327' : '#d4af37' }}
            />
            <h2
              className="text-2xl font-bold mb-4"
              style={{ color: theme === 'light' ? '#d19c05' : '#F5F5F7' }}
            >
              Can't Find What You Need?
            </h2>
            <p
              className="mb-6 max-w-2xl mx-auto"
              style={{ color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)' }}
            >
              Request a new guide or tutorial topic. We're constantly adding new content based on user feedback.
            </p>
            <a
              href="mailto:contact@basirapublishing.com?subject=Guide Request"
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
              Request a Guide
            </a>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

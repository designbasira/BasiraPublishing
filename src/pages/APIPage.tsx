import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import { Card } from "../components/ui/card";
import { Code, Key, Zap, Shield, Clock, Terminal, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { useTheme } from "../contexts/ThemeContext";

export function APIPage() {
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

  const apiSections = [
    {
      title: "Introduction",
      icon: Code,
      description: "The BasiraPublishing API provides programmatic access to all platform features, enabling you to integrate social media publishing into your applications.",
      items: [
        {
          title: "RESTful Architecture",
          description: "Our API follows REST principles with predictable, resource-oriented URLs and HTTP response codes.",
          code: "Base URL: https://api.basirapublishing.com/v1",
        },
        {
          title: "JSON Responses",
          description: "All responses are returned in JSON format with consistent structure and error handling.",
          code: "Content-Type: application/json",
        },
        {
          title: "API Versioning",
          description: "API versions are included in the URL path to ensure backward compatibility.",
          code: "Current Version: v1",
        },
      ],
    },
    {
      title: "Authentication",
      icon: Key,
      description: "Secure authentication using OAuth 2.0 and API keys to protect your data and maintain platform security.",
      items: [
        {
          title: "API Keys",
          description: "Generate and manage API keys from your dashboard settings for server-to-server authentication.",
          code: "Authorization: Bearer YOUR_API_KEY",
        },
        {
          title: "OAuth 2.0 Flow",
          description: "Implement OAuth 2.0 authorization for user-based access with refresh token support.",
          code: "grant_type: authorization_code",
        },
        {
          title: "Token Management",
          description: "Access tokens expire after 1 hour. Use refresh tokens to obtain new access tokens.",
          code: "expires_in: 3600",
        },
      ],
    },
    {
      title: "Endpoints",
      icon: Terminal,
      description: "Comprehensive API endpoints for posts, media, analytics, and account management.",
      items: [
        {
          title: "POST /posts",
          description: "Create and publish posts to multiple social media platforms simultaneously.",
          code: "curl -X POST /v1/posts -H 'Authorization: Bearer TOKEN'",
        },
        {
          title: "GET /analytics",
          description: "Retrieve analytics data and performance metrics for your published content.",
          code: "GET /v1/analytics?start_date=2024-01-01&end_date=2024-01-31",
        },
        {
          title: "POST /media/upload",
          description: "Upload images and videos to use in your social media posts.",
          code: "curl -X POST /v1/media/upload -F 'file=@image.jpg'",
        },
      ],
    },
    {
      title: "Rate Limits",
      icon: Clock,
      description: "API rate limits ensure fair usage and platform stability for all users.",
      items: [
        {
          title: "Standard Tier",
          description: "Standard accounts: 1,000 requests per hour, 10,000 requests per day.",
          code: "X-RateLimit-Limit: 1000",
        },
        {
          title: "Professional Tier",
          description: "Professional accounts: 5,000 requests per hour, 50,000 requests per day.",
          code: "X-RateLimit-Remaining: 4850",
        },
        {
          title: "Enterprise Tier",
          description: "Enterprise accounts: Custom rate limits tailored to your needs.",
          code: "X-RateLimit-Reset: 1640995200",
        },
      ],
    },
    {
      title: "Examples",
      icon: Zap,
      description: "Practical code examples in multiple programming languages to help you get started quickly.",
      items: [
        {
          title: "JavaScript/Node.js",
          description: "Publish a post using the BasiraPublishing API with Node.js and axios.",
          code: "const response = await axios.post('/v1/posts', { content: 'Hello' })",
        },
        {
          title: "Python",
          description: "Retrieve analytics data using Python requests library.",
          code: "response = requests.get('/v1/analytics', headers={'Authorization': f'Bearer {token}'})",
        },
        {
          title: "cURL",
          description: "Upload media files using cURL command-line tool.",
          code: "curl -X POST /v1/media/upload -H 'Authorization: Bearer TOKEN' -F 'file=@photo.jpg'",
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

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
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
                <Code className="h-8 w-8" style={{ color: theme === 'light' ? '#3a3a3a' : '#0A0A0F' }} />
              </div>
            </div>

            <h1
              className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl"
              style={{ color: theme === 'light' ? '#d19c05' : '#F5F5F7' }}
            >
              API Documentation
            </h1>

            <p
              className="text-lg max-w-3xl mx-auto"
              style={{
                color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)',
                marginBottom: theme === 'light' ? '2rem' : '0'
              }}
            >
              Build powerful integrations with the BasiraPublishing API. Access all platform features programmatically with our RESTful API.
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
          {apiSections.map((section, index) => (
            <motion.div key={index} variants={itemVariants}>
              <div className="mb-6" style={{ marginTop: index > 0 ? '3rem' : '0' }}>
                <div className="flex items-center gap-3 mb-3" style={{ gap: '0.75rem' }}>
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
                <p
                  className="ml-9"
                  style={{ color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)' }}
                >
                  {section.description}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {section.items.map((item, itemIndex) => (
                  <Card
                    key={itemIndex}
                    className="p-6 transition-all group cursor-pointer"
                    style={{
                      background: theme === 'light' ? '#EBE3D0' : 'linear-gradient(135deg, rgba(26, 26, 36, 0.6) 0%, rgba(19, 19, 26, 0.8) 100%)',
                      backdropFilter: 'blur(12px)',
                      border: theme === 'light' ? '1px solid rgba(255, 195, 39, 0.3)' : '1px solid rgba(212, 175, 55, 0.1)',
                    }}
                  >
                    <h3
                      className="text-lg font-semibold mb-3 transition-colors"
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
                      className="leading-relaxed mb-4 text-sm"
                      style={{ color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)' }}
                    >
                      {item.description}
                    </p>
                    <div
                      className="rounded-lg p-3 mt-auto"
                      style={{
                        backgroundColor: theme === 'light' ? 'rgba(235, 227, 208, 0.5)' : '#13131A',
                        border: theme === 'light' ? '1px solid rgba(255, 195, 39, 0.2)' : '1px solid rgba(212, 175, 55, 0.1)',
                      }}
                    >
                      <code
                        className="text-sm font-mono break-all"
                        style={{ color: theme === 'light' ? '#d19c05' : '#d4af37' }}
                      >
                        {item.code}
                      </code>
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
              border: theme === 'light' ? '1px solid rgba(255, 195, 39, 0.3)' : '1px solid rgba(212, 175, 55, 0.1)',
            }}
          >
            <Shield
              className="w-12 h-12 mx-auto mb-4"
              style={{ color: theme === 'light' ? '#ffc327' : '#d4af37' }}
            />
            <h2
              className="text-2xl font-bold mb-4"
              style={{ color: theme === 'light' ? '#d19c05' : '#F5F5F7' }}
            >
              Get Your API Key
            </h2>
            <p
              className="mb-6 max-w-2xl mx-auto"
              style={{ color: theme === 'light' ? '#3a3a3a' : 'rgba(245, 245, 247, 0.7)' }}
            >
              Start building with the BasiraPublishing API. Generate your API key from the dashboard to begin integration.
            </p>
            <a
              href="/dashboard/settings/api"
              className="inline-flex items-center gap-2 rounded-lg px-6 py-3 font-semibold transition-all hover:shadow-[0_0_20px_rgba(212,175,55,0.3)]"
              style={{
                background: theme === 'light' ? 'linear-gradient(to right, #d19c05, #ffc327)' : 'linear-gradient(to right, #d4af37, #FFD700)',
                color: '#ffffff',
              }}
            >
              Generate API Key
            </a>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

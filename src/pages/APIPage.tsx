import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Card } from "../components/ui/card";
import { Code, Key, Zap, Shield, Clock, Terminal, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export function APIPage() {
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
                <Code className="h-8 w-8 text-[#0A0A0F]" />
              </div>
            </div>

            <h1 className="mb-4 text-4xl font-bold tracking-tight text-[#F5F5F7] sm:text-5xl lg:text-6xl">
              API Documentation
            </h1>

            <p className="text-lg text-[#F5F5F7]/70 max-w-3xl mx-auto">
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
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-3">
                  <section.icon className="w-6 h-6 text-[#d4af37]" />
                  <h2 className="text-3xl font-bold text-[#F5F5F7]">{section.title}</h2>
                </div>
                <p className="text-[#F5F5F7]/70 ml-9">{section.description}</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {section.items.map((item, itemIndex) => (
                  <Card
                    key={itemIndex}
                    className="p-6 card-luxury bg-[#0A0A0F]/50 border-[#d4af37]/20 hover:border-[#d4af37]/40 transition-all group"
                  >
                    <h3 className="text-lg font-semibold text-[#F5F5F7] mb-3 group-hover:text-[#d4af37] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-[#F5F5F7]/70 leading-relaxed mb-4 text-sm">
                      {item.description}
                    </p>
                    <div className="bg-[#13131A] border border-[#d4af37]/10 rounded-lg p-3 mt-auto">
                      <code className="text-sm text-[#d4af37] font-mono break-all">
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
          <Card className="p-8 card-luxury bg-gradient-to-br from-[#d4af37]/5 to-transparent border-[#d4af37]/20 text-center">
            <Shield className="w-12 h-12 text-[#d4af37] mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-[#F5F5F7] mb-4">
              Get Your API Key
            </h2>
            <p className="text-[#F5F5F7]/70 mb-6 max-w-2xl mx-auto">
              Start building with the BasiraPublishing API. Generate your API key from the dashboard to begin integration.
            </p>
            <a
              href="/dashboard/settings/api"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#d4af37] to-[#FFD700] px-6 py-3 font-semibold text-[#0A0A0F] transition-all hover:shadow-[0_0_20px_rgba(212,175,55,0.3)]"
            >
              Generate API Key
            </a>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

import { motion } from "motion/react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { useTranslation } from "react-i18next";
import { TrendingUp, TrendingDown, Download, Filter } from "lucide-react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts";

const performanceData = [
  { month: "Jan", instagram: 4000, tiktok: 2400, youtube: 2400, twitter: 1200 },
  { month: "Fév", instagram: 3000, tiktok: 1398, youtube: 2210, twitter: 1800 },
  { month: "Mar", instagram: 2000, tiktok: 9800, youtube: 2290, twitter: 2200 },
  { month: "Avr", instagram: 2780, tiktok: 3908, youtube: 2000, twitter: 2500 },
  { month: "Mai", instagram: 1890, tiktok: 4800, youtube: 2181, twitter: 2100 },
  { month: "Juin", instagram: 2390, tiktok: 3800, youtube: 2500, twitter: 2800 },
];

const engagementData = [
  { platform: "Instagram", engagement: 85, reach: 90, growth: 75 },
  { platform: "TikTok", engagement: 92, reach: 88, growth: 95 },
  { platform: "YouTube", engagement: 78, reach: 82, growth: 68 },
  { platform: "Twitter", engagement: 65, reach: 70, growth: 60 },
];

const topPosts = [
  { id: 1, title: "Summer Collection Launch", platform: "Instagram", likes: 15420, comments: 823, shares: 456, engagement: 4.2 },
  { id: 2, title: "Behind The Scenes", platform: "TikTok", likes: 28950, comments: 1245, shares: 892, engagement: 6.8 },
  { id: 3, title: "Product Tutorial", platform: "YouTube", likes: 8234, comments: 456, shares: 234, engagement: 3.5 },
  { id: 4, title: "Company Announcement", platform: "Twitter", likes: 5123, comments: 289, shares: 178, engagement: 2.8 },
];

export function AnalyticsPage() {
  const { t } = useTranslation();
  return (
    <div className="p-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-8"
      >
        <div>
          <h1 className="text-gold-gradient mb-2">{t('dashboard.pages.analytics.title')}</h1>
          <p className="text-muted-foreground">{t('dashboard.pages.analytics.subtitle')}</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="border-gold/30 hover:bg-gold/10">
            <Filter className="w-4 h-4 mr-2" />
            {t('dashboard.pages.analytics.filters')}
          </Button>
          <Button className="gold-gradient hover:gold-glow">
            <Download className="w-4 h-4 mr-2" />
            {t('dashboard.pages.analytics.export')}
          </Button>
        </div>
      </motion.div>

      {/* Performance Over Time */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-6"
      >
        <Card className="p-6 card-luxury">
          <h3 className="mb-6 text-gold">Performance par Plateforme (6 mois)</h3>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(212, 175, 55, 0.1)" />
              <XAxis dataKey="month" stroke="#a0a0ab" />
              <YAxis stroke="#a0a0ab" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#13131a",
                  border: "1px solid rgba(212, 175, 55, 0.2)",
                  borderRadius: "0.5rem",
                }}
              />
              <Line type="monotone" dataKey="instagram" stroke="#d4af37" strokeWidth={2} />
              <Line type="monotone" dataKey="tiktok" stroke="#ffd700" strokeWidth={2} />
              <Line type="monotone" dataKey="youtube" stroke="#b8860b" strokeWidth={2} />
              <Line type="monotone" dataKey="twitter" stroke="#9d8044" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-6 mt-4 justify-center">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "#d4af37" }} />
              <span className="text-sm">Instagram</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "#ffd700" }} />
              <span className="text-sm">TikTok</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "#b8860b" }} />
              <span className="text-sm">YouTube</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "#9d8044" }} />
              <span className="text-sm">Twitter</span>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Engagement Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-6 card-luxury">
            <h3 className="mb-6 text-gold">Comparaison d'Engagement</h3>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={engagementData}>
                <PolarGrid stroke="rgba(212, 175, 55, 0.2)" />
                <PolarAngleAxis dataKey="platform" stroke="#a0a0ab" />
                <PolarRadiusAxis stroke="#a0a0ab" />
                <Radar name="Engagement" dataKey="engagement" stroke="#d4af37" fill="#d4af37" fillOpacity={0.3} />
                <Radar name="Reach" dataKey="reach" stroke="#ffd700" fill="#ffd700" fillOpacity={0.3} />
                <Radar name="Growth" dataKey="growth" stroke="#b8860b" fill="#b8860b" fillOpacity={0.3} />
              </RadarChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="p-6 card-luxury">
            <h3 className="mb-6 text-gold">Croissance Mensuelle</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(212, 175, 55, 0.1)" />
                <XAxis dataKey="month" stroke="#a0a0ab" />
                <YAxis stroke="#a0a0ab" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#13131a",
                    border: "1px solid rgba(212, 175, 55, 0.2)",
                    borderRadius: "0.5rem",
                  }}
                />
                <Bar dataKey="instagram" fill="#d4af37" />
                <Bar dataKey="tiktok" fill="#ffd700" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>
      </div>

      {/* Top Performing Posts */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card className="p-6 card-luxury">
          <h3 className="mb-6 text-gold">Meilleures Publications</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-muted-foreground">Publication</th>
                  <th className="text-left py-3 px-4 text-muted-foreground">Plateforme</th>
                  <th className="text-right py-3 px-4 text-muted-foreground">Likes</th>
                  <th className="text-right py-3 px-4 text-muted-foreground">Commentaires</th>
                  <th className="text-right py-3 px-4 text-muted-foreground">Partages</th>
                  <th className="text-right py-3 px-4 text-muted-foreground">Engagement</th>
                </tr>
              </thead>
              <tbody>
                {topPosts.map((post, index) => (
                  <motion.tr
                    key={post.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    className="border-b border-border/50 hover:bg-secondary/30 transition-colors"
                  >
                    <td className="py-4 px-4">{post.title}</td>
                    <td className="py-4 px-4">
                      <span className="px-3 py-1 rounded-full bg-gold/10 text-gold text-sm">
                        {post.platform}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right">{post.likes.toLocaleString()}</td>
                    <td className="py-4 px-4 text-right">{post.comments.toLocaleString()}</td>
                    <td className="py-4 px-4 text-right">{post.shares.toLocaleString()}</td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <span>{post.engagement}%</span>
                        {post.engagement > 4 ? (
                          <TrendingUp className="w-4 h-4 text-green-400" />
                        ) : (
                          <TrendingDown className="w-4 h-4 text-red-400" />
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}

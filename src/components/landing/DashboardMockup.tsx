import { motion } from "motion/react";
import { TrendingUp, TrendingDown, Users, Eye, Heart, Share2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useTheme } from "../../contexts/ThemeContext";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

const engagementData = [
  { date: "1 Nov", value: 12000 },
  { date: "5 Nov", value: 15000 },
  { date: "10 Nov", value: 13500 },
  { date: "15 Nov", value: 18000 },
  { date: "20 Nov", value: 22000 },
  { date: "25 Nov", value: 19500 },
  { date: "30 Nov", value: 25000 },
];

const platformData = [
  { name: "Instagram", value: 35000, color: "#E1306C" },
  { name: "TikTok", value: 28000, color: "#000000" },
  { name: "YouTube", value: 25000, color: "#FF0000" },
  { name: "Facebook", value: 18000, color: "#1877F2" },
  { name: "LinkedIn", value: 15000, color: "#0A66C2" },
  { name: "Twitter", value: 12000, color: "#1DA1F2" },
];

export function DashboardMockup() {
  const { t } = useTranslation();
  const { theme } = useTheme();

  const projectData = [
    { name: t('landing.visuals.dashboard.projects.perfumes'), value: 45, color: "#d4af37" },
    { name: t('landing.visuals.dashboard.projects.sport'), value: 30, color: "#FFD700" },
    { name: t('landing.visuals.dashboard.projects.fashion'), value: 25, color: "#B8860B" },
  ];

  const radarData = [
    { metric: t('landing.visuals.dashboard.metrics.engagement'), value: 85 },
    { metric: t('landing.visuals.dashboard.metrics.reach'), value: 75 },
    { metric: t('landing.visuals.dashboard.metrics.followers'), value: 90 },
    { metric: t('landing.visuals.dashboard.metrics.impressions'), value: 80 },
    { metric: t('landing.visuals.dashboard.metrics.shares'), value: 70 },
  ];

  const kpis = [
    {
      label: t('landing.visuals.dashboard.kpis.total_engagement'),
      value: "125,432",
      change: "+15%",
      trend: "up",
      icon: Heart,
    },
    {
      label: t('landing.visuals.dashboard.kpis.total_reach'),
      value: "2.5M",
      change: "+8%",
      trend: "up",
      icon: Eye,
    },
    {
      label: t('landing.visuals.dashboard.kpis.total_followers'),
      value: "85,234",
      change: "+12%",
      trend: "up",
      icon: Users,
    },
    {
      label: t('landing.visuals.dashboard.kpis.engagement_rate'),
      value: "4.2%",
      change: "+0.5%",
      trend: "up",
      icon: Share2,
    },
  ];

  return (
    <section className="relative py-24 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="mb-4 bg-gradient-to-r from-[#FFD700] via-[#d4af37] to-[#B8860B] bg-clip-text text-transparent">
            {t('landing.visuals.dashboard.title')}
          </h2>
          <p style={{ color: theme === 'light' ? '#4a4a4a' : 'rgba(245, 245, 247, 0.7)' }}>
            {t('landing.visuals.dashboard.subtitle')}
          </p>
        </motion.div>

        {/* Dashboard Mockup */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="rounded-3xl border border-[#d4af37]/20 bg-[#13131A]/80 p-4 md:p-8 backdrop-blur-sm shadow-[0_0_60px_rgba(212,175,55,0.1)]"
        >
          {/* Dashboard Header */}
          <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="mb-1 text-[#F5F5F7]">{t('landing.visuals.dashboard.header_title')}</h3>
              <p className="text-sm text-[#F5F5F7]/50">{t('landing.visuals.dashboard.header_subtitle')}</p>
            </div>
            <select className="rounded-lg border border-[#d4af37]/20 bg-[#1A1A24] px-4 py-2 text-sm text-[#F5F5F7] outline-none focus:border-[#d4af37]/40">
              <option>{t('landing.visuals.dashboard.all_projects')}</option>
              <option>{t('landing.visuals.dashboard.projects.perfumes')}</option>
              <option>{t('landing.visuals.dashboard.projects.sport')}</option>
              <option>{t('landing.visuals.dashboard.projects.fashion')}</option>
            </select>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {kpis.map((kpi, index) => {
              const Icon = kpi.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="rounded-2xl border border-[#d4af37]/20 bg-[#1A1A24]/50 p-4 backdrop-blur-sm transition-all hover:border-[#d4af37]/40 hover:shadow-[0_0_30px_rgba(212,175,55,0.1)]"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#d4af37]/20">
                      <Icon className="h-5 w-5 text-[#d4af37]" />
                    </div>
                    <div
                      className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs ${
                        kpi.trend === "up"
                          ? "bg-green-500/10 text-green-500"
                          : "bg-red-500/10 text-red-500"
                      }`}
                    >
                      {kpi.trend === "up" ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : (
                        <TrendingDown className="h-3 w-3" />
                      )}
                      {kpi.change}
                    </div>
                  </div>
                  <p className="text-sm text-[#F5F5F7]/70 mb-1">{kpi.label}</p>
                  <p className="text-[#F5F5F7]">{kpi.value}</p>
                </motion.div>
              );
            })}
          </div>

          {/* Charts Grid */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Line Chart */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="rounded-2xl border border-[#d4af37]/20 bg-[#1A1A24]/50 p-6"
            >
              <h4 className="mb-4 text-sm text-[#F5F5F7]">{t('landing.visuals.dashboard.charts.engagement_evolution')}</h4>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={engagementData}>
                  <XAxis
                    dataKey="date"
                    stroke="#F5F5F7"
                    opacity={0.3}
                    tick={{ fill: "#F5F5F7", fontSize: 12 }}
                  />
                  <YAxis
                    stroke="#F5F5F7"
                    opacity={0.3}
                    tick={{ fill: "#F5F5F7", fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1A1A24",
                      border: "1px solid rgba(212, 175, 55, 0.2)",
                      borderRadius: "8px",
                      color: "#F5F5F7",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#d4af37"
                    strokeWidth={3}
                    dot={{ fill: "#d4af37", r: 4 }}
                    activeDot={{ r: 6, fill: "#FFD700" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Bar Chart */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="rounded-2xl border border-[#d4af37]/20 bg-[#1A1A24]/50 p-6"
            >
              <h4 className="mb-4 text-sm text-[#F5F5F7]">{t('landing.visuals.dashboard.charts.platform_performance')}</h4>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={platformData}>
                  <XAxis
                    dataKey="name"
                    stroke="#F5F5F7"
                    opacity={0.3}
                    tick={{ fill: "#F5F5F7", fontSize: 10 }}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis
                    stroke="#F5F5F7"
                    opacity={0.3}
                    tick={{ fill: "#F5F5F7", fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1A1A24",
                      border: "1px solid rgba(212, 175, 55, 0.2)",
                      borderRadius: "8px",
                      color: "#F5F5F7",
                    }}
                  />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                    {platformData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Pie Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="rounded-2xl border border-[#d4af37]/20 bg-[#1A1A24]/50 p-6"
            >
              <h4 className="mb-4 text-sm text-[#F5F5F7]">{t('landing.visuals.dashboard.charts.accounts_distribution')}</h4>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={projectData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {projectData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1A1A24",
                      border: "1px solid rgba(212, 175, 55, 0.2)",
                      borderRadius: "8px",
                      color: "#F5F5F7",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 flex justify-center gap-4">
                {projectData.map((project, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: project.color }}
                    />
                    <span className="text-xs text-[#F5F5F7]/70">{project.name}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Radar Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="rounded-2xl border border-[#d4af37]/20 bg-[#1A1A24]/50 p-6"
            >
              <h4 className="mb-4 text-sm text-[#F5F5F7]">{t('landing.visuals.dashboard.charts.global_performance')}</h4>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#d4af37" opacity={0.2} />
                  <PolarAngleAxis
                    dataKey="metric"
                    tick={{ fill: "#F5F5F7", fontSize: 12 }}
                  />
                  <Radar
                    dataKey="value"
                    stroke="#d4af37"
                    fill="#d4af37"
                    fillOpacity={0.3}
                    strokeWidth={2}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1A1A24",
                      border: "1px solid rgba(212, 175, 55, 0.2)",
                      borderRadius: "8px",
                      color: "#F5F5F7",
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

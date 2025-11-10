import { motion } from "motion/react";
import { Card } from "./ui/card";
import { TrendingUp, Users, Heart, Eye, MessageCircle, Share2, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const engagementData = [
  { name: "Lun", likes: 4000, vues: 2400, comments: 1800 },
  { name: "Mar", likes: 3000, vues: 1398, comments: 2100 },
  { name: "Mer", likes: 2000, vues: 9800, comments: 2900 },
  { name: "Jeu", likes: 2780, vues: 3908, comments: 3200 },
  { name: "Ven", likes: 1890, vues: 4800, comments: 2500 },
  { name: "Sam", likes: 2390, vues: 3800, comments: 3100 },
  { name: "Dim", likes: 3490, vues: 4300, comments: 2800 },
];

const platformData = [
  { name: "Instagram", value: 35, color: "#d4af37" },
  { name: "TikTok", value: 25, color: "#ffd700" },
  { name: "YouTube", value: 20, color: "#b8860b" },
  { name: "X", value: 12, color: "#9d8044" },
  { name: "Autres", value: 8, color: "#f5e6c8" },
];

const StatCard = ({ title, value, change, icon: Icon, trend }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
  >
    <Card className="p-6 card-luxury hover:gold-border-glow transition-all duration-300 cursor-pointer group">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-muted-foreground mb-2">{title}</p>
          <h3 className="text-gold-gradient mb-3">{value}</h3>
          <div className="flex items-center gap-2">
            {trend === "up" ? (
              <ArrowUpRight className="w-4 h-4 text-green-400" />
            ) : (
              <ArrowDownRight className="w-4 h-4 text-red-400" />
            )}
            <span className={trend === "up" ? "text-green-400" : "text-red-400"}>
              {change}
            </span>
          </div>
        </div>
        <div className="p-3 rounded-xl bg-accent/10 group-hover:gold-glow transition-all duration-300">
          <Icon className="w-6 h-6 text-gold" />
        </div>
      </div>
    </Card>
  </motion.div>
);

export function DashboardPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 pb-20 lg:pb-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-gold-gradient mb-2">Dashboard</h1>
          <p className="text-muted-foreground text-sm sm:text-base">Vue d'ensemble de vos performances</p>
        </div>
        <div className="flex items-center gap-3">
          <select className="px-3 sm:px-4 py-2 rounded-lg bg-card border border-border text-foreground text-sm sm:text-base w-full sm:w-auto">
            <option>7 derniers jours</option>
            <option>30 derniers jours</option>
            <option>3 derniers mois</option>
          </select>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <StatCard
          title="Engagement Total"
          value="127.5K"
          change="+12.5%"
          icon={Heart}
          trend="up"
        />
        <StatCard
          title="Vues Totales"
          value="2.4M"
          change="+8.2%"
          icon={Eye}
          trend="up"
        />
        <StatCard
          title="Nouveaux Followers"
          value="15.3K"
          change="+23.1%"
          icon={Users}
          trend="up"
        />
        <StatCard
          title="Taux d'Engagement"
          value="4.8%"
          change="-2.3%"
          icon={TrendingUp}
          trend="down"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Engagement Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-4 sm:p-6 card-luxury">
            <h3 className="mb-4 sm:mb-6 text-gold">Engagement sur 7 jours</h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={engagementData}>
                <defs>
                  <linearGradient id="colorLikes" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#d4af37" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#d4af37" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(212, 175, 55, 0.1)" />
                <XAxis dataKey="name" stroke="#a0a0ab" />
                <YAxis stroke="#a0a0ab" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#13131a",
                    border: "1px solid rgba(212, 175, 55, 0.2)",
                    borderRadius: "0.5rem",
                  }}
                />
                <Area type="monotone" dataKey="likes" stroke="#d4af37" fillOpacity={1} fill="url(#colorLikes)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </motion.div>

        {/* Platform Distribution */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="p-4 sm:p-6 card-luxury">
            <h3 className="mb-4 sm:mb-6 text-gold">Répartition par Plateforme</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={platformData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {platformData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#13131a",
                    border: "1px solid rgba(212, 175, 55, 0.2)",
                    borderRadius: "0.5rem",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-3 mt-6">
              {platformData.map((platform) => (
                <div key={platform.name} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: platform.color }}
                  />
                  <span className="text-sm text-muted-foreground">{platform.name}</span>
                  <span className="text-sm ml-auto">{platform.value}%</span>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Recent Posts */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card className="p-4 sm:p-6 card-luxury">
          <h3 className="mb-4 sm:mb-6 text-gold">Publications Récentes</h3>
          <div className="space-y-3 sm:space-y-4">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg bg-secondary/50 hover:bg-secondary transition-all cursor-pointer group"
              >
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-lg bg-accent/20 flex items-center justify-center text-gold flex-shrink-0">
                  <Share2 className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="truncate">Publication #{item}</h4>
                  <p className="text-muted-foreground text-sm">Publiée il y a {item * 2}h</p>
                </div>
                <div className="hidden sm:flex items-center gap-4 lg:gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-gold" />
                    <span>{(Math.random() * 10).toFixed(1)}K</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-gold" />
                    <span>{(Math.random() * 1000).toFixed(0)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Share2 className="w-4 h-4 text-gold" />
                    <span>{(Math.random() * 500).toFixed(0)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </motion.div>
    </div>
  );
}

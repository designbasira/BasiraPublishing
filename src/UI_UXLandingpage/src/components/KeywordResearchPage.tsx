import { motion } from "motion/react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Search, TrendingUp, Hash, Copy, Sparkles } from "lucide-react";

const trendingKeywords = [
  { keyword: "summer vibes", volume: "125K", difficulty: "Medium", trend: "+25%", color: "green" },
  { keyword: "tech innovation", volume: "89K", difficulty: "High", trend: "+18%", color: "green" },
  { keyword: "lifestyle goals", volume: "67K", difficulty: "Low", trend: "+42%", color: "green" },
  { keyword: "fitness journey", volume: "54K", difficulty: "Medium", trend: "-5%", color: "red" },
  { keyword: "sustainable living", volume: "43K", difficulty: "Medium", trend: "+31%", color: "green" },
];

const relatedHashtags = [
  "#viral", "#trending", "#explorepage", "#fyp", "#foryou",
  "#instagood", "#instagram", "#love", "#photooftheday", "#fashion",
  "#beautiful", "#happy", "#cute", "#like4like", "#followme"
];

const platformKeywords = {
  instagram: ["reels", "stories", "igtv", "explore"],
  tiktok: ["fyp", "foryoupage", "viral", "duet"],
  youtube: ["shorts", "tutorial", "review", "vlog"],
};

export function KeywordResearchPage() {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState("all");

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-gold-gradient mb-2">{t('dashboard.pages.keywords.title')}</h1>
        <p className="text-muted-foreground">{t('dashboard.pages.keywords.subtitle')}</p>
      </motion.div>

      {/* Search Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-6"
      >
        <Card className="p-6 card-luxury">
          <div className="flex gap-4 flex-wrap">
            <div className="flex-1 min-w-[300px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder={t('dashboard.pages.keywords.search_placeholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 bg-secondary/50 border-border h-12"
                />
              </div>
            </div>
            <select
              value={selectedPlatform}
              onChange={(e) => setSelectedPlatform(e.target.value)}
              className="px-4 py-2 rounded-lg bg-secondary border border-border text-foreground min-w-[150px]"
            >
              <option value="all">{t('dashboard.pages.keywords.all_platforms')}</option>
              <option value="instagram">Instagram</option>
              <option value="tiktok">TikTok</option>
              <option value="youtube">YouTube</option>
              <option value="twitter">Twitter</option>
            </select>
            <Button className="gold-gradient hover:gold-glow">
              <Sparkles className="w-4 h-4 mr-2" />
              {t('dashboard.pages.keywords.generate_ai')}
            </Button>
          </div>
        </Card>
      </motion.div>

      {/* Trending Keywords */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mb-6"
      >
        <Card className="p-6 card-luxury">
          <h3 className="mb-6 text-gold flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            {t('dashboard.pages.keywords.trending_keywords')}
          </h3>
          <div className="space-y-3">
            {trendingKeywords.map((item, index) => (
              <motion.div
                key={item.keyword}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.05 }}
                className="flex items-center justify-between p-4 rounded-lg bg-secondary/50 hover:bg-secondary transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-4 flex-1">
                  <Hash className="w-5 h-5 text-gold" />
                  <div>
                    <h4>{item.keyword}</h4>
                    <p className="text-sm text-muted-foreground">
                      {t('dashboard.pages.keywords.volume')}: {item.volume} • {t('dashboard.pages.keywords.difficulty')}: {item.difficulty}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Badge className={`${item.color === "green" ? "bg-green-500/20 text-green-400 border-green-500/30" : "bg-red-500/20 text-red-400 border-red-500/30"}`}>
                    {item.trend}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </Card>
      </motion.div>

      {/* Hashtag Suggestions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mb-6"
      >
        <Card className="p-6 card-luxury">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-gold flex items-center gap-2">
              <Hash className="w-5 h-5" />
              {t('dashboard.pages.keywords.recommended_hashtags')}
            </h3>
            <Button variant="outline" className="border-gold/30 hover:bg-gold/10" size="sm">
              <Copy className="w-4 h-4 mr-2" />
              {t('dashboard.pages.keywords.copy_all')}
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {relatedHashtags.map((tag, index) => (
              <motion.button
                key={tag}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + index * 0.03 }}
                className="px-4 py-2 rounded-full bg-accent/10 hover:bg-gold/10 border border-gold/20 hover:border-gold/50 transition-all group"
              >
                <span className="text-gold group-hover:text-gold-light">{tag}</span>
              </motion.button>
            ))}
          </div>
        </Card>
      </motion.div>

      {/* Platform Specific */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {Object.entries(platformKeywords).map(([platform, keywords], index) => (
          <motion.div
            key={platform}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 + index * 0.1 }}
          >
            <Card className="p-6 card-luxury">
              <h4 className="mb-4 capitalize text-gold">{platform}</h4>
              <div className="space-y-2">
                {keywords.map((keyword) => (
                  <div
                    key={keyword}
                    className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors cursor-pointer group"
                  >
                    <span className="text-sm">#{keyword}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

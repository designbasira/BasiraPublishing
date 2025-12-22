import { motion, AnimatePresence } from "motion/react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import {
  Search,
  TrendingUp,
  Hash,
  Copy,
  Sparkles,
  Filter,
  Clock,
  BarChart3,
  ArrowUp,
  ArrowDown,
  Minus,
  Globe,
  CheckCircle2,
  Send,
} from "lucide-react";
import { SocialPlatform } from "../types/social";
import {
  KeywordType,
  Language,
  KeywordSuggestion,
  TrendDirection,
  TrendingHashtag,
} from "../types/keywords";
import { keywordService } from "../services/keywords/KeywordService";
import { supabase } from "../lib/supabase";
import { toast } from "sonner";
import { useTheme } from "../contexts/ThemeContext";

import { createModuleLogger } from '../utils/logger';

const log = createModuleLogger('KeywordResearchPage');

// Icônes de plateformes
const platformIcons: Record<SocialPlatform, string> = {
  instagram: "📸",
  tiktok: "🎵",
  facebook: "👥",
  youtube: "📺",
  twitter: "🐦",
  linkedin: "💼",
  pinterest: "📌",
  snapchat: "👻",
  whatsapp: "💬",
  threads: "🧵",
  reddit: "🤖",
  telegram: "✈️",
};

const platformColors: Record<SocialPlatform, string> = {
  instagram: "bg-pink-500/20 text-pink-400 border-pink-500/30",
  tiktok: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  facebook: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  youtube: "bg-red-500/20 text-red-400 border-red-500/30",
  twitter: "bg-sky-500/20 text-sky-400 border-sky-500/30",
  linkedin: "bg-indigo-500/20 text-indigo-400 border-indigo-500/30",
  pinterest: "bg-rose-500/20 text-rose-400 border-rose-500/30",
  snapchat: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  whatsapp: "bg-green-500/20 text-green-400 border-green-500/30",
  threads: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  reddit: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  telegram: "bg-blue-400/20 text-blue-300 border-blue-400/30",
};

export function KeywordResearchPage() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const navigate = useNavigate();

  // États de recherche
  const [selectedKeywords, setSelectedKeywords] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPlatforms, setSelectedPlatforms] = useState<SocialPlatform[]>([]);
  const [includeTrendingHashtags, setIncludeTrendingHashtags] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState<Language>("fr");
  const [selectedType, setSelectedType] = useState<KeywordType | "all">("all");

  // États des résultats
  const [suggestions, setSuggestions] = useState<KeywordSuggestion[]>([]);
  const [trendingHashtags, setTrendingHashtags] = useState<TrendingHashtag[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchHistory, setSearchHistory] = useState<any[]>([]);

  // UI États
  const [showFilters, setShowFilters] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  // Plateformes disponibles
  const availablePlatforms: SocialPlatform[] = [
    "instagram",
    "tiktok",
    "facebook",
    "youtube",
    "twitter",
    "linkedin",
    "pinterest",
    "reddit",
  ];

  // Langues disponibles
  const availableLanguages: Language[] = ["fr", "en", "es", "de", "it", "pt", "ar"];

  // Charger l'historique au démarrage
  useEffect(() => {
    loadSearchHistory();
  }, []);

  // Fonction de recherche
  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      toast.error("Veuillez entrer un mot-clé");
      return;
    }

    if (selectedPlatforms.length === 0) {
      toast.error("Veuillez sélectionner au moins une plateforme");
      return;
    }

    setIsSearching(true);

    try {
      // Recherche de suggestions
      const results = await keywordService.searchKeywords({
        query: searchQuery,
        platforms: selectedPlatforms,
        includeTrendingHashtags,
        language: selectedLanguage,
        type: selectedType === "all" ? undefined : selectedType,
      });

      setSuggestions(results);

      // Si hashtags tendance activés
      if (includeTrendingHashtags) {
        const trending = await keywordService.getTrendingHashtags(
          selectedPlatforms,
          selectedLanguage
        );
        setTrendingHashtags(trending);
      }

      // Sauvegarder la recherche
      await saveSearch(searchQuery, results.length);

      toast.success(`${results.length} suggestions trouvées`);
    } catch (error) {
      log.error('Search error:', error);
      toast.error("Erreur lors de la recherche");
    } finally {
      setIsSearching(false);
    }
  };

  // Toggle platform selection
  const togglePlatform = (platform: SocialPlatform) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platform)
        ? prev.filter((p) => p !== platform)
        : [...prev, platform]
    );
  };

  // Sélectionner toutes les plateformes
  const selectAllPlatforms = () => {
    setSelectedPlatforms(availablePlatforms);
  };

  // Désélectionner toutes
  const clearPlatforms = () => {
    setSelectedPlatforms([]);
  };

  // Sauvegarder une recherche
  const saveSearch = async (query: string, resultsCount: number) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const { error } = await supabase.from("keyword_queries").insert({
        user_id: user.id,
        query: query,
        platforms: selectedPlatforms,
        language: selectedLanguage,
        include_trending: includeTrendingHashtags,
        results_count: resultsCount,
      });

      if (error) throw error;

      // Recharger l'historique
      loadSearchHistory();
    } catch (error) {
      log.error('Error saving search:', error);
    }
  };

  // Charger l'historique
  const loadSearchHistory = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) return;

      const { data, error } = await supabase
        .from("keyword_queries")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(10);

      if (error) throw error;

      setSearchHistory(data || []);
    } catch (error) {
      log.error('Error loading history:', error);
    }
  };

  // Copier dans le presse-papier
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copié dans le presse-papier");
  };

  // Copier tous les hashtags
  const copyAllHashtags = () => {
    const hashtags = suggestions
      .filter((s) => s.type === "hashtag")
      .map((s) => s.text)
      .join(" ");
    copyToClipboard(hashtags);
  };

  // Sélectionner/Désélectionner un mot-clé pour l'envoi vers CreatePost
  const toggleKeywordSelection = (text: string) => {
    setSelectedKeywords(prev => {
      const newSet = new Set(prev);
      if (newSet.has(text)) {
        newSet.delete(text);
      } else {
        newSet.add(text);
      }
      return newSet;
    });
  };

  // Sélectionner tous les hashtags
  const selectAllHashtags = () => {
    const allHashtags = suggestions.filter(s => s.type === "hashtag").map(s => s.text);
    setSelectedKeywords(new Set(allHashtags));
  };

  // Envoyer les mots-clés sélectionnés vers CreatePost
  const sendToCreatePost = () => {
    if (selectedKeywords.size === 0) {
      toast.error("Veuillez sélectionner au moins un mot-clé ou hashtag");
      return;
    }

    const keywordsArray = Array.from(selectedKeywords);
    const hashtagsText = keywordsArray.join(" ");

    // Naviguer vers CreatePost avec les hashtags en state
    navigate("/creer", {
      state: {
        hashtags: hashtagsText,
        keywords: keywordsArray
      }
    });

    toast.success(`${keywordsArray.length} mot(s)-clé(s) envoyé(s) vers la création de post`);
  };

  // Icône de tendance
  const getTrendIcon = (trend: TrendDirection) => {
    switch (trend) {
      case "up":
        return <ArrowUp className="w-4 h-4 text-green-400" />;
      case "down":
        return <ArrowDown className="w-4 h-4 text-red-400" />;
      case "stable":
        return <Minus className="w-4 h-4 text-gray-400" />;
    }
  };

  // Couleur de tendance
  const getTrendColor = (trend: TrendDirection) => {
    switch (trend) {
      case "up":
        return "bg-green-500/20 text-green-400 border-green-500/30";
      case "down":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      case "stable":
        return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  // Badge de compétition
  const getCompetitionBadge = (
    competition: "low" | "medium" | "high"
  ) => {
    const colors = {
      low: "bg-green-500/20 text-green-400 border-green-500/30",
      medium: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
      high: "bg-red-500/20 text-red-400 border-red-500/30",
    };

    const labels = {
      low: "Faible",
      medium: "Moyenne",
      high: "Élevée",
    };

    return (
      <Badge className={colors[competition]}>{labels[competition]}</Badge>
    );
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-heading)' }}>
          {t("keywords.title", "Recherche de Mots-Clés")}
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          {t(
            "keywords.description",
            "Découvrez les tendances, mots-clés et hashtags populaires par plateforme"
          )}
        </p>
      </motion.div>

      {/* Barre de recherche principale */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-6"
      >
        <Card
          className="p-6"
          style={{
            backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
            borderColor: 'var(--border-primary)',
            backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
          }}
        >
          <div className="flex gap-4 flex-wrap">
            {/* Input recherche */}
            <div className="flex-1 min-w-[300px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Rechercher des mots-clés ou hashtags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                  className="pl-12 border-border h-12"
                  style={{
                    backgroundColor: theme === 'light' ? '#FFFFFF' : 'rgba(var(--secondary-rgb), 0.5)',
                    color: theme === 'light' ? '#1a1a1a' : 'inherit',
                  }}
                />
              </div>
            </div>

            {/* Boutons d'action */}
            <Button
              onClick={() => setShowFilters(!showFilters)}
              variant="outline"
              className="border-gold/30 hover:bg-gold/10"
            >
              <Filter className="w-4 h-4 mr-2" />
              Filtres
              {(selectedPlatforms.length > 0 ||
                selectedType !== "all") && (
                <Badge className="ml-2 bg-gold/20 text-gold">
                  {selectedPlatforms.length +
                    (selectedType !== "all" ? 1 : 0)}
                </Badge>
              )}
            </Button>

            <Button
              onClick={handleSearch}
              className="gold-gradient hover:gold-glow"
              disabled={isSearching}
            >
              {isSearching ? (
                <>
                  <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Recherche...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Rechercher
                </>
              )}
            </Button>

            <Button
              onClick={() => setShowHistory(!showHistory)}
              variant="outline"
              className="border-border"
            >
              <Clock className="w-4 h-4 mr-2" />
              Historique
            </Button>
          </div>

          {/* Panel Filtres */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-6 pt-6 border-t border-border"
              >
                {/* Sélection des plateformes */}
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-medium text-gold">
                      <Globe className="w-4 h-4 inline mr-2" />
                      Plateformes
                    </label>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={selectAllPlatforms}
                        className="text-xs"
                      >
                        Tout sélectionner
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={clearPlatforms}
                        className="text-xs"
                      >
                        Tout effacer
                      </Button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {availablePlatforms.map((platform) => (
                      <motion.button
                        key={platform}
                        onClick={() => togglePlatform(platform)}
                        className={`px-4 py-2 rounded-lg border-2 transition-all ${
                          selectedPlatforms.includes(platform)
                            ? platformColors[platform]
                            : "border-border bg-secondary/50 hover:bg-secondary"
                        }`}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <span className="mr-2">{platformIcons[platform]}</span>
                        <span className="capitalize">{platform}</span>
                        {selectedPlatforms.includes(platform) && (
                          <CheckCircle2 className="w-4 h-4 ml-2 inline" />
                        )}
                      </motion.button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Type de contenu */}
                  <div>
                    <label className="text-sm font-medium text-gold mb-2 block">
                      <Hash className="w-4 h-4 inline mr-2" />
                      Type de contenu
                    </label>
                    <select
                      value={selectedType}
                      onChange={(e) =>
                        setSelectedType(e.target.value as KeywordType | "all")
                      }
                      className="w-full px-4 py-2 rounded-lg bg-secondary border border-border text-foreground"
                    >
                      <option value="all">Tous</option>
                      <option value="keyword">Mots-clés</option>
                      <option value="hashtag">Hashtags</option>
                    </select>
                  </div>

                  {/* Langue */}
                  <div>
                    <label className="text-sm font-medium text-gold mb-2 block">
                      🌍 Langue
                    </label>
                    <select
                      value={selectedLanguage}
                      onChange={(e) =>
                        setSelectedLanguage(e.target.value as Language)
                      }
                      className="w-full px-4 py-2 rounded-lg bg-secondary border border-border text-foreground"
                    >
                      <option value="fr">Français</option>
                      <option value="en">English</option>
                      <option value="es">Español</option>
                      <option value="de">Deutsch</option>
                      <option value="it">Italiano</option>
                      <option value="pt">Português</option>
                      <option value="ar">العربية</option>
                    </select>
                  </div>

                  {/* Toggle hashtags tendance */}
                  <div>
                    <label className="text-sm font-medium text-gold mb-2 block">
                      <TrendingUp className="w-4 h-4 inline mr-2" />
                      Options
                    </label>
                    <label className="flex items-center gap-3 px-4 py-2 rounded-lg bg-secondary border border-border cursor-pointer hover:bg-secondary/80 transition-colors">
                      <input
                        type="checkbox"
                        checked={includeTrendingHashtags}
                        onChange={(e) =>
                          setIncludeTrendingHashtags(e.target.checked)
                        }
                        className="w-4 h-4 rounded border-border bg-background"
                      />
                      <span className="text-sm">Inclure hashtags tendance</span>
                    </label>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </motion.div>

      {/* Panel Historique */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-6"
          >
            <Card
          className="p-6"
          style={{
            backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
            borderColor: 'var(--border-primary)',
            backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
          }}
        >
              <h3 className="text-gold mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Historique des recherches
              </h3>
              {searchHistory.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  Aucune recherche sauvegardée
                </p>
              ) : (
                <div className="space-y-2">
                  {searchHistory.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors cursor-pointer group"
                      onClick={() => {
                        setSearchQuery(item.query);
                        setSelectedPlatforms(item.platforms);
                        setSelectedLanguage(item.language);
                        setIncludeTrendingHashtags(item.include_trending);
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <Search className="w-4 h-4 text-gold" />
                        <div>
                          <p className="font-medium">{item.query}</p>
                          <p className="text-xs text-muted-foreground">
                            {item.results_count} résultats •{" "}
                            {new Date(item.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {item.platforms.slice(0, 3).map((p: SocialPlatform) => (
                          <span key={p} className="text-sm">
                            {platformIcons[p]}
                          </span>
                        ))}
                        {item.platforms.length > 3 && (
                          <span className="text-xs text-muted-foreground">
                            +{item.platforms.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Résultats de recherche */}
      {suggestions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <Card
          className="p-6"
          style={{
            backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
            borderColor: 'var(--border-primary)',
            backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
          }}
        >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-gold flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Suggestions ({suggestions.length})
                {selectedKeywords.size > 0 && (
                  <Badge className="bg-gold/20 text-gold ml-2">
                    {selectedKeywords.size} sélectionné(s)
                  </Badge>
                )}
              </h3>
              <div className="flex gap-2">
                {suggestions.some((s) => s.type === "hashtag") && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={selectAllHashtags}
                      className="border-gold/30 hover:bg-gold/10"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Tout sélectionner
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={copyAllHashtags}
                      className="border-gold/30 hover:bg-gold/10"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copier tous
                    </Button>
                  </>
                )}
                {selectedKeywords.size > 0 && (
                  <Button
                    size="sm"
                    onClick={sendToCreatePost}
                    className="gold-gradient hover:gold-glow"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Utiliser dans un post
                  </Button>
                )}
              </div>
            </div>

            <div className="space-y-3">
              {suggestions.map((suggestion, index) => {
                const isSelected = selectedKeywords.has(suggestion.text);
                return (
                <motion.div
                  key={suggestion.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => toggleKeywordSelection(suggestion.text)}
                  className={`flex items-center justify-between p-4 rounded-lg transition-all cursor-pointer group ${
                    isSelected
                      ? 'bg-gold/20 border-2 border-gold'
                      : 'bg-secondary/50 hover:bg-secondary border-2 border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-4 flex-1">
                    {/* Checkbox */}
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                      isSelected ? 'bg-gold border-gold' : 'border-muted-foreground'
                    }`}>
                      {isSelected && <CheckCircle2 className="w-3 h-3 text-black" />}
                    </div>
                    {/* Icône */}
                    <div className="flex-shrink-0">
                      {suggestion.type === "hashtag" ? (
                        <Hash className="w-5 h-5 text-gold" />
                      ) : (
                        <Search className="w-5 h-5 text-gold" />
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium">{suggestion.text}</h4>
                        <Badge
                          className={`text-xs ${
                            suggestion.type === "hashtag"
                              ? "bg-purple-500/20 text-purple-400 border-purple-500/30"
                              : "bg-blue-500/20 text-blue-400 border-blue-500/30"
                          }`}
                        >
                          {suggestion.type === "hashtag"
                            ? "Hashtag"
                            : "Mot-clé"}
                        </Badge>
                        <Badge className={platformColors[suggestion.platform]}>
                          {platformIcons[suggestion.platform]}{" "}
                          {suggestion.platform}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>Volume: {suggestion.volume.toLocaleString()}</span>
                        <span>Engagement: {suggestion.engagement}%</span>
                        <span>
                          Compétition: {getCompetitionBadge(suggestion.competition)}
                        </span>
                      </div>
                    </div>

                    {/* Tendance */}
                    <div className="flex items-center gap-2">
                      <Badge className={getTrendColor(suggestion.trend)}>
                        {getTrendIcon(suggestion.trend)}
                      </Badge>
                    </div>

                    {/* Actions */}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        copyToClipboard(suggestion.text);
                      }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              );
              })}
            </div>
          </Card>
        </motion.div>
      )}

      {/* Hashtags Tendance */}
      {trendingHashtags.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <Card
          className="p-6"
          style={{
            backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
            borderColor: 'var(--border-primary)',
            backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
          }}
        >
            <h3 className="text-gold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Hashtags Tendance
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {trendingHashtags.map((hashtag, index) => (
                <motion.div
                  key={`${hashtag.platform}-${hashtag.hashtag}`}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-4 rounded-lg bg-secondary/50 hover:bg-secondary transition-all group cursor-pointer"
                  onClick={() => copyToClipboard(hashtag.hashtag)}
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-medium text-gold">{hashtag.hashtag}</h4>
                    <Badge className={platformColors[hashtag.platform]}>
                      {platformIcons[hashtag.platform]}
                    </Badge>
                  </div>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p>Volume: {hashtag.volume.toLocaleString()}</p>
                    <p>Posts 24h: {hashtag.posts24h.toLocaleString()}</p>
                    <p>Engagement: {hashtag.engagement}%</p>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <Badge className={getTrendColor(hashtag.trend)}>
                      {getTrendIcon(hashtag.trend)}
                    </Badge>
                    <Copy className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </motion.div>
              ))}
            </div>
          </Card>
        </motion.div>
      )}

      {/* État vide */}
      {suggestions.length === 0 && !isSearching && searchQuery && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <Search className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
          <h3 className="text-xl mb-2 text-muted-foreground">
            Aucun résultat trouvé
          </h3>
          <p className="text-muted-foreground">
            Essayez avec d'autres mots-clés ou plateformes
          </p>
        </motion.div>
      )}
    </div>
  );
}

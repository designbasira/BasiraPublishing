import { motion } from "motion/react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Image, Video, Grid3x3, List, Upload, Search, Filter, MoreVertical, Play } from "lucide-react";

const mediaItems = [
  { id: 1, type: "image", name: "Summer Campaign", date: "2025-10-15", size: "2.4 MB" },
  { id: 2, type: "video", name: "Product Launch", date: "2025-10-14", size: "45.2 MB" },
  { id: 3, type: "image", name: "Behind the Scenes", date: "2025-10-13", size: "3.1 MB" },
  { id: 4, type: "image", name: "Team Event", date: "2025-10-12", size: "1.8 MB" },
  { id: 5, type: "video", name: "Tutorial Video", date: "2025-10-11", size: "67.5 MB" },
  { id: 6, type: "image", name: "Product Photos", date: "2025-10-10", size: "4.2 MB" },
  { id: 7, type: "image", name: "Instagram Stories", date: "2025-10-09", size: "2.1 MB" },
  { id: 8, type: "video", name: "Promo Video", date: "2025-10-08", size: "52.3 MB" },
];

export function MediaLibraryPage() {
  const { t } = useTranslation();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [filter, setFilter] = useState<"all" | "image" | "video">("all");

  const filteredItems = mediaItems.filter(item => 
    filter === "all" ? true : item.type === filter
  );

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-20 lg:pb-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8"
      >
        <div>
          <h1 className="text-gold-gradient mb-2">{t('dashboard.pages.media_library.title')}</h1>
          <p className="text-muted-foreground text-sm sm:text-base">{t('dashboard.pages.media_library.subtitle')}</p>
        </div>
        <Button className="gold-gradient hover:gold-glow w-full sm:w-auto">
          <Upload className="w-4 h-4 mr-2" />
          {t('dashboard.pages.media_library.upload_button')}
        </Button>
      </motion.div>

      {/* Toolbar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-4 sm:mb-6"
      >
        <Card className="p-3 sm:p-4 card-luxury">
          <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
            <div className="flex-1 w-full sm:w-auto sm:min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder={t('dashboard.pages.media_library.search_placeholder')}
                  className="pl-10 bg-secondary/50 border-border"
                />
              </div>
            </div>
            
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Button
                variant={filter === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter("all")}
                className={`${filter === "all" ? "gold-gradient" : "border-gold/30"} flex-1 sm:flex-none text-xs sm:text-sm`}
              >
                {t('dashboard.pages.media_library.filters.all')}
              </Button>
              <Button
                variant={filter === "image" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter("image")}
                className={`${filter === "image" ? "gold-gradient" : "border-gold/30"} flex-1 sm:flex-none text-xs sm:text-sm`}
              >
                <Image className="w-3 h-3 sm:w-4 sm:h-4 sm:mr-2" />
                <span className="hidden sm:inline">{t('dashboard.pages.media_library.filters.images')}</span>
              </Button>
              <Button
                variant={filter === "video" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter("video")}
                className={`${filter === "video" ? "gold-gradient" : "border-gold/30"} flex-1 sm:flex-none text-xs sm:text-sm`}
              >
                <Video className="w-3 h-3 sm:w-4 sm:h-4 sm:mr-2" />
                <span className="hidden sm:inline">{t('dashboard.pages.media_library.filters.videos')}</span>
              </Button>
            </div>

            <div className="hidden sm:flex items-center gap-2 border-l border-border pl-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode("grid")}
                className={viewMode === "grid" ? "text-gold" : ""}
              >
                <Grid3x3 className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode("list")}
                className={viewMode === "list" ? "text-gold" : ""}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Media Grid */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-6">
          {filteredItems.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="overflow-hidden card-luxury hover:gold-border-glow transition-all duration-300 cursor-pointer group">
                <div className="aspect-square bg-accent/10 relative overflow-hidden">
                  {item.type === "video" ? (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gold/20 to-transparent">
                      <Play className="w-12 h-12 text-gold" />
                    </div>
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-gold/20 to-transparent flex items-center justify-center">
                      <Image className="w-12 h-12 text-gold" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="sm" className="bg-black/50 hover:bg-black/70">
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="p-3 sm:p-4">
                  <h4 className="mb-1 truncate text-sm sm:text-base">{item.name}</h4>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-xs sm:text-sm text-muted-foreground gap-1">
                    <span className="truncate">{item.date}</span>
                    <span>{item.size}</span>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <Card className="card-luxury overflow-hidden">
          <div className="divide-y divide-border">
            {filteredItems.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-4 hover:bg-secondary/50 transition-colors cursor-pointer flex items-center gap-4"
              >
                <div className="w-16 h-16 rounded-lg bg-accent/10 flex items-center justify-center">
                  {item.type === "video" ? (
                    <Video className="w-6 h-6 text-gold" />
                  ) : (
                    <Image className="w-6 h-6 text-gold" />
                  )}
                </div>
                <div className="flex-1">
                  <h4>{item.name}</h4>
                  <p className="text-sm text-muted-foreground">{item.type === "video" ? t('dashboard.pages.media_library.list_view.video') : t('dashboard.pages.media_library.list_view.image')}</p>
                </div>
                <div className="text-sm text-muted-foreground">
                  {item.date}
                </div>
                <div className="text-sm text-muted-foreground">
                  {item.size}
                </div>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </motion.div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

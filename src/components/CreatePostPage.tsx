import { motion } from "motion/react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Input } from "./ui/input";
import { useState } from "react";
import { Image, Video, Calendar, Clock, Instagram, Youtube, Twitter, Send, Sparkles, Upload, Facebook, MessageCircle, Pin, Camera, Phone, AtSign, MessageSquare } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";

const socialPlatforms = [
  { id: "instagram", name: "Instagram", icon: Instagram, color: "#E1306C" },
  { id: "tiktok", name: "TikTok", icon: MessageCircle, color: "#000000" },
  { id: "youtube", name: "YouTube", icon: Youtube, color: "#FF0000" },
  { id: "twitter", name: "X (Twitter)", icon: Twitter, color: "#1DA1F2" },
  { id: "facebook", name: "Facebook", icon: Facebook, color: "#1877F2" },
  { id: "linkedin", name: "LinkedIn", icon: MessageSquare, color: "#0A66C2" },
  { id: "pinterest", name: "Pinterest", icon: Pin, color: "#E60023" },
  { id: "snapchat", name: "Snapchat", icon: Camera, color: "#FFFC00" },
  { id: "whatsapp", name: "WhatsApp", icon: Phone, color: "#25D366" },
  { id: "threads", name: "Threads", icon: AtSign, color: "#000000" },
  { id: "reddit", name: "Reddit", icon: MessageSquare, color: "#FF4500" },
  { id: "telegram", name: "Telegram", icon: Send, color: "#0088cc" },
];

export function CreatePostPage() {
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(["instagram", "tiktok"]);
  const [content, setContent] = useState("");

  const togglePlatform = (id: string) => {
    if (selectedPlatforms.includes(id)) {
      setSelectedPlatforms(selectedPlatforms.filter(p => p !== id));
    } else {
      setSelectedPlatforms([...selectedPlatforms, id]);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto pb-20 lg:pb-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 sm:mb-8"
      >
        <h1 className="text-gold-gradient mb-2">Créer une Publication</h1>
        <p className="text-muted-foreground text-sm sm:text-base">Publiez sur tous vos réseaux en un clic</p>
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        {/* Main Editor */}
        <div className="xl:col-span-2 space-y-4 sm:space-y-6">
          {/* Content Editor */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Card className="p-4 sm:p-6 card-luxury">
              <h3 className="mb-4 text-gold">Contenu</h3>
              <Textarea
                placeholder="Écrivez votre message ici..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[150px] sm:min-h-[200px] bg-secondary/50 border-border resize-none mb-4"
              />
              <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                <Button variant="outline" className="border-gold/30 hover:bg-gold/10 text-sm" size="sm">
                  <Image className="w-4 h-4 sm:mr-2" />
                  <span className="hidden sm:inline">Image</span>
                </Button>
                <Button variant="outline" className="border-gold/30 hover:bg-gold/10 text-sm" size="sm">
                  <Video className="w-4 h-4 sm:mr-2" />
                  <span className="hidden sm:inline">Vidéo</span>
                </Button>
                <Button variant="outline" className="border-gold/30 hover:bg-gold/10 text-sm" size="sm">
                  <Upload className="w-4 h-4 sm:mr-2" />
                  <span className="hidden sm:inline">Carrousel</span>
                </Button>
                <Button variant="outline" className="border-gold/30 hover:bg-gold/10 text-sm" size="sm">
                  <Sparkles className="w-4 h-4 sm:mr-2" />
                  <span className="hidden sm:inline">IA Assistant</span>
                </Button>
              </div>
            </Card>
          </motion.div>

          {/* Platform Selection */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="p-4 sm:p-6 card-luxury">
              <h3 className="mb-4 text-gold">Plateformes</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
                {socialPlatforms.map((platform) => {
                  const Icon = platform.icon;
                  const isSelected = selectedPlatforms.includes(platform.id);
                  return (
                    <button
                      key={platform.id}
                      onClick={() => togglePlatform(platform.id)}
                      className={`p-3 sm:p-4 rounded-lg border-2 transition-all duration-300 ${
                        isSelected
                          ? "border-gold bg-gold/10 gold-glow"
                          : "border-border bg-secondary/50 hover:border-gold/50"
                      }`}
                    >
                      <div className="flex items-center gap-2 sm:gap-3">
                        <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${isSelected ? "text-gold" : "text-muted-foreground"}`} />
                        <span className={`text-sm sm:text-base ${isSelected ? "text-gold" : "text-foreground"}`}>{platform.name}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>
          </motion.div>

          {/* Scheduling */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="p-4 sm:p-6 card-luxury">
              <h3 className="mb-4 text-gold">Planification</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">Date</label>
                  <Input type="date" className="bg-secondary/50 border-border" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">Heure</label>
                  <Input type="time" className="bg-secondary/50 border-border" />
                </div>
              </div>
              <div className="flex items-center gap-3 mt-4">
                <Button variant="outline" className="flex-1 border-gold/30 hover:bg-gold/10">
                  <Calendar className="w-4 h-4 mr-2" />
                  Planifier
                </Button>
                <Button className="flex-1 gold-gradient hover:gold-glow">
                  <Send className="w-4 h-4 mr-2" />
                  Publier maintenant
                </Button>
              </div>
            </Card>
          </motion.div>
        </div>

        {/* Preview Panel */}
        <div className="space-y-4 sm:space-y-6">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Card className="p-4 sm:p-6 card-luxury xl:sticky xl:top-6">
              <h3 className="mb-4 text-gold">Aperçu</h3>
              
              {selectedPlatforms.map((platformId, index) => {
                const platform = socialPlatforms.find(p => p.id === platformId);
                if (!platform) return null;
                const Icon = platform.icon;
                
                return (
                  <motion.div
                    key={platformId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="mb-4 p-4 rounded-lg bg-secondary/50 border border-border"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <Icon className="w-4 h-4 text-gold" />
                      <span className="text-sm">{platform.name}</span>
                    </div>
                    <div className="space-y-2">
                      <div className="aspect-square bg-accent/10 rounded-lg flex items-center justify-center">
                        <Upload className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-3">
                        {content || "Votre contenu apparaîtra ici..."}
                      </p>
                    </div>
                  </motion.div>
                );
              })}

              {selectedPlatforms.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <p>Sélectionnez au moins une plateforme</p>
                </div>
              )}
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

import { motion } from "motion/react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Input } from "./ui/input";
import { useState, useEffect, useRef } from "react";
import { Image, Video, Calendar, Clock, Instagram, Youtube, Twitter, Send, Sparkles, Upload, Facebook, MessageCircle, Pin, Camera, Phone, AtSign, MessageSquare, CheckCircle2, AlertCircle, Loader2, X } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { supabase } from "../lib/supabase";
import { FacebookPublisher } from "../services/publishers/FacebookPublisher";
import { InstagramPublisher } from "../services/publishers/InstagramPublisher";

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

interface ConnectedAccount {
  platform: string;
  username: string;
  access_token: string;
  connected: boolean;
}

export function CreatePostPage() {
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [content, setContent] = useState("");
  const [connectedAccounts, setConnectedAccounts] = useState<ConnectedAccount[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [publishing, setPublishing] = useState(false);
  const [publishResults, setPublishResults] = useState<Record<string, { success: boolean; message: string }>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load connected accounts on mount
  useEffect(() => {
    loadConnectedAccounts();
  }, []);

  const loadConnectedAccounts = async () => {
    try {
      const { data, error } = await supabase
        .from('social_connections')
        .select('platform, username, access_token, connected')
        .eq('connected', true);

      if (error) {
        console.error('Error loading connected accounts:', error);
        return;
      }

      setConnectedAccounts(data || []);
      console.log('[CreatePostPage] Loaded connected accounts:', data);
    } catch (err) {
      console.error('Error in loadConnectedAccounts:', err);
    }
  };

  const togglePlatform = (id: string) => {
    // Check if platform is connected
    const isConnected = connectedAccounts.some(
      acc => acc.platform.toLowerCase() === id.toLowerCase() && acc.connected
    );

    if (!isConnected) {
      alert(`Veuillez d'abord connecter ${id} dans la page Comptes.`);
      return;
    }

    if (selectedPlatforms.includes(id)) {
      setSelectedPlatforms(selectedPlatforms.filter(p => p !== id));
    } else {
      setSelectedPlatforms([...selectedPlatforms, id]);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handlePublish = async () => {
    if (!content.trim()) {
      alert('Veuillez entrer du contenu pour votre publication.');
      return;
    }

    if (selectedPlatforms.length === 0) {
      alert('Veuillez sélectionner au moins une plateforme.');
      return;
    }

    setPublishing(true);
    setPublishResults({});

    const results: Record<string, { success: boolean; message: string }> = {};

    // Upload image if present (simplified - in production use a proper storage service)
    let imageUrl = imagePreview;

    for (const platformId of selectedPlatforms) {
      try {
        const account = connectedAccounts.find(
          acc => acc.platform.toLowerCase() === platformId.toLowerCase()
        );

        if (!account) {
          results[platformId] = {
            success: false,
            message: 'Compte non trouvé ou non connecté'
          };
          continue;
        }

        console.log(`[CreatePostPage] Publishing to ${platformId}...`);

        if (platformId === 'facebook') {
          const publisher = new FacebookPublisher();
          // Note: For Facebook, we need a Page token, not user token
          // This is a simplified version - full implementation requires page selection
          results[platformId] = {
            success: false,
            message: 'Publication Facebook nécessite la sélection d\'une Page (permissions App Review requises)'
          };
        } else if (platformId === 'instagram') {
          const publisher = new InstagramPublisher();
          const result = await publisher.publishPost(
            account.access_token,
            {
              caption: content,
              imageUrl: imageUrl,
            }
          );

          results[platformId] = {
            success: result.success,
            message: result.success ? 'Publication réussie!' : result.error || 'Erreur inconnue'
          };
        } else {
          results[platformId] = {
            success: false,
            message: 'Plateforme non encore implémentée'
          };
        }
      } catch (err: any) {
        console.error(`Error publishing to ${platformId}:`, err);
        results[platformId] = {
          success: false,
          message: err.message || 'Une erreur est survenue'
        };
      }
    }

    setPublishResults(results);
    setPublishing(false);

    // Show summary
    const successful = Object.values(results).filter(r => r.success).length;
    const total = Object.keys(results).length;
    alert(`Publication terminée: ${successful}/${total} réussies`);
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

              {/* Image Preview */}
              {imagePreview && (
                <div className="relative mb-4 rounded-lg overflow-hidden border border-border">
                  <img src={imagePreview} alt="Preview" className="w-full h-auto" />
                  <button
                    onClick={removeImage}
                    className="absolute top-2 right-2 p-2 bg-black/50 hover:bg-black/70 rounded-full transition-colors"
                  >
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>
              )}

              {/* Hidden File Input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="hidden"
              />

              <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                <Button
                  variant="outline"
                  className="border-gold/30 hover:bg-gold/10 text-sm"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Image className="w-4 h-4 sm:mr-2" />
                  <span className="hidden sm:inline">Image</span>
                </Button>
                <Button variant="outline" className="border-gold/30 hover:bg-gold/10 text-sm" size="sm" disabled>
                  <Video className="w-4 h-4 sm:mr-2" />
                  <span className="hidden sm:inline">Vidéo</span>
                </Button>
                <Button variant="outline" className="border-gold/30 hover:bg-gold/10 text-sm" size="sm" disabled>
                  <Upload className="w-4 h-4 sm:mr-2" />
                  <span className="hidden sm:inline">Carrousel</span>
                </Button>
                <Button variant="outline" className="border-gold/30 hover:bg-gold/10 text-sm" size="sm" disabled>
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
              <p className="text-sm text-muted-foreground mb-4">
                Seuls les comptes connectés peuvent être sélectionnés
              </p>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
                {socialPlatforms.map((platform) => {
                  const Icon = platform.icon;
                  const isSelected = selectedPlatforms.includes(platform.id);
                  const isConnected = connectedAccounts.some(
                    acc => acc.platform.toLowerCase() === platform.id.toLowerCase()
                  );
                  const account = connectedAccounts.find(
                    acc => acc.platform.toLowerCase() === platform.id.toLowerCase()
                  );

                  return (
                    <button
                      key={platform.id}
                      onClick={() => togglePlatform(platform.id)}
                      disabled={!isConnected}
                      className={`p-3 sm:p-4 rounded-lg border-2 transition-all duration-300 relative ${
                        isSelected
                          ? "border-gold bg-gold/10 gold-glow"
                          : isConnected
                          ? "border-border bg-secondary/50 hover:border-gold/50"
                          : "border-border bg-secondary/20 opacity-50 cursor-not-allowed"
                      }`}
                    >
                      {/* Connected Badge */}
                      {isConnected && (
                        <div className="absolute top-1 right-1">
                          <CheckCircle2 className="w-3 h-3 text-green-500" />
                        </div>
                      )}

                      <div className="flex items-center gap-2 sm:gap-3">
                        <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${isSelected ? "text-gold" : isConnected ? "text-gold" : "text-muted-foreground"}`} />
                        <div className="text-left">
                          <div className={`text-sm sm:text-base ${isSelected ? "text-gold" : "text-foreground"}`}>
                            {platform.name}
                          </div>
                          {isConnected && account && (
                            <div className="text-xs text-muted-foreground truncate max-w-[100px]">
                              {account.username}
                            </div>
                          )}
                        </div>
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
                <Button variant="outline" className="flex-1 border-gold/30 hover:bg-gold/10" disabled>
                  <Calendar className="w-4 h-4 mr-2" />
                  Planifier
                </Button>
                <Button
                  className="flex-1 gold-gradient hover:gold-glow"
                  onClick={handlePublish}
                  disabled={publishing || selectedPlatforms.length === 0 || !content.trim()}
                >
                  {publishing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Publication...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Publier maintenant
                    </>
                  )}
                </Button>
              </div>

              {/* Publish Results */}
              {Object.keys(publishResults).length > 0 && (
                <div className="mt-4 space-y-2">
                  <h4 className="text-sm text-gold">Résultats:</h4>
                  {Object.entries(publishResults).map(([platform, result]) => (
                    <div
                      key={platform}
                      className={`p-2 rounded text-sm flex items-center gap-2 ${
                        result.success
                          ? "bg-green-500/10 text-green-400 border border-green-500/30"
                          : "bg-red-500/10 text-red-400 border border-red-500/30"
                      }`}
                    >
                      {result.success ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <AlertCircle className="w-4 h-4" />
                      )}
                      <span className="capitalize">{platform}:</span>
                      <span>{result.message}</span>
                    </div>
                  ))}
                </div>
              )}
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
                      <div className="aspect-square bg-accent/10 rounded-lg flex items-center justify-center overflow-hidden">
                        {imagePreview ? (
                          <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                          <Upload className="w-8 h-8 text-muted-foreground" />
                        )}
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

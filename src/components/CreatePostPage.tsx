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
import { MediaSelector } from "./MediaSelector";
import { MediaFile } from "../services/MediaService";
import { ProjectSelector } from "./ProjectSelector";
import { getProjectWithAccounts } from "../api/projectsApi";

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
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [content, setContent] = useState("");
  const [connectedAccounts, setConnectedAccounts] = useState<ConnectedAccount[]>([]);
  const [projectAccounts, setProjectAccounts] = useState<ConnectedAccount[]>([]);

  // Media files
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string>("");
  const [mediaType, setMediaType] = useState<'none' | 'image' | 'video' | 'carousel'>('none');

  // Publishing
  const [publishing, setPublishing] = useState(false);
  const [publishResults, setPublishResults] = useState<Record<string, { success: boolean; message: string }>>({});

  // Scheduling
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [isScheduled, setIsScheduled] = useState(false);

  // AI Assistant
  const [generatingAI, setGeneratingAI] = useState(false);
  const [showAIDialog, setShowAIDialog] = useState(false);

  // Draft
  const [draftName, setDraftName] = useState("");
  const [savingDraft, setSavingDraft] = useState(false);

  // Media Selector
  const [showMediaSelector, setShowMediaSelector] = useState(false);
  const [mediaSelectorType, setMediaSelectorType] = useState<'single' | 'carousel'>('single');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const carouselInputRef = useRef<HTMLInputElement>(null);

  // Load connected accounts on mount
  useEffect(() => {
    loadConnectedAccounts();
  }, []);

  // Load project accounts when project is selected
  useEffect(() => {
    if (selectedProjectId) {
      loadProjectAccounts();
    } else {
      setProjectAccounts([]);
    }
  }, [selectedProjectId]);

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

  const loadProjectAccounts = async () => {
    if (!selectedProjectId) return;

    try {
      const result = await getProjectWithAccounts(selectedProjectId);
      if (result.success && result.data) {
        // Map to ConnectedAccount format
        const accounts: ConnectedAccount[] = result.data.accounts.map(acc => ({
          platform: acc.platform,
          username: acc.username,
          access_token: '', // We don't need token for UI, only for publishing
          connected: acc.connected,
        }));
        setProjectAccounts(accounts);
        console.log('[CreatePostPage] Loaded project accounts:', accounts);
      }
    } catch (err) {
      console.error('Error loading project accounts:', err);
    }
  };

  const togglePlatform = (id: string) => {
    // Use project accounts if project selected, otherwise use all connected accounts
    const accountsToCheck = selectedProjectId ? projectAccounts : connectedAccounts;

    const isConnected = accountsToCheck.some(
      acc => acc.platform.toLowerCase() === id.toLowerCase() && acc.connected
    );

    if (!isConnected) {
      if (selectedProjectId) {
        alert(`Ce compte n'est pas dans le projet sélectionné. Ajoutez-le d'abord dans la gestion des projets.`);
      } else {
        alert(`Veuillez d'abord connecter ${id} dans la page Comptes.`);
      }
      return;
    }

    if (selectedPlatforms.includes(id)) {
      setSelectedPlatforms(selectedPlatforms.filter(p => p !== id));
    } else {
      setSelectedPlatforms([...selectedPlatforms, id]);
    }
  };

  // Image handling (single)
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFiles([file]);
      setMediaType('image');
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews([reader.result as string]);
      };
      reader.readAsDataURL(file);
    }
  };

  // Video handling
  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 100 * 1024 * 1024) { // 100MB limit
        alert('La vidéo doit faire moins de 100MB');
        return;
      }
      setVideoFile(file);
      setMediaType('video');
      const reader = new FileReader();
      reader.onloadend = () => {
        setVideoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Carousel handling (multiple images)
  const handleCarouselSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 10) {
      alert('Maximum 10 images pour un carrousel');
      return;
    }
    if (files.length < 2) {
      alert('Minimum 2 images pour un carrousel');
      return;
    }
    setImageFiles(files);
    setMediaType('carousel');

    const previews: string[] = [];
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        previews.push(reader.result as string);
        if (previews.length === files.length) {
          setImagePreviews(previews);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeMedia = () => {
    setImageFiles([]);
    setImagePreviews([]);
    setVideoFile(null);
    setVideoPreview("");
    setMediaType('none');
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (videoInputRef.current) videoInputRef.current.value = "";
    if (carouselInputRef.current) carouselInputRef.current.value = "";
  };

  const removeCarouselImage = (index: number) => {
    const newFiles = imageFiles.filter((_, i) => i !== index);
    const newPreviews = imagePreviews.filter((_, i) => i !== index);

    if (newFiles.length < 2) {
      removeMedia();
    } else {
      setImageFiles(newFiles);
      setImagePreviews(newPreviews);
    }
  };

  // Handle media selection from library
  const handleMediaFromLibrary = (media: MediaFile | MediaFile[]) => {
    if (Array.isArray(media)) {
      // Multiple images (carousel)
      if (media.length < 2) {
        alert('Minimum 2 images pour un carrousel');
        return;
      }
      setMediaType('carousel');
      setImagePreviews(media.map(m => m.url));
      // Note: We're using URLs from library, not File objects
      setImageFiles([]);
    } else {
      // Single media
      if (media.type === 'image') {
        setMediaType('image');
        setImagePreviews([media.url]);
        setImageFiles([]);
      } else if (media.type === 'video') {
        setMediaType('video');
        setVideoPreview(media.url);
        setVideoFile(null);
      }
    }
  };

  // AI Caption Generator
  const generateAICaption = async () => {
    setGeneratingAI(true);
    try {
      // Simuler l'IA - dans la réalité, vous appelleriez une API comme OpenAI
      await new Promise(resolve => setTimeout(resolve, 2000));

      const suggestions = [
        "✨ Découvrez notre dernière nouveauté ! #Innovation #Tendance",
        "🚀 Prêts pour une aventure extraordinaire ? Rejoignez-nous !",
        "💡 L'inspiration du jour : osez être différent ! #Motivation",
        "🎯 Atteignez vos objectifs avec nous ! #Success #Goals",
        "🌟 Brillez de mille feux avec notre collection ! #Style"
      ];

      const randomSuggestion = suggestions[Math.floor(Math.random() * suggestions.length)];
      setContent(randomSuggestion);
      setShowAIDialog(false);
      alert('Caption générée avec succès!');
    } catch (err) {
      alert('Erreur lors de la génération');
    } finally {
      setGeneratingAI(false);
    }
  };

  // Save as draft
  const saveDraft = async () => {
    if (!draftName.trim()) {
      alert('Veuillez entrer un nom pour le brouillon');
      return;
    }

    setSavingDraft(true);
    try {
      const draft = {
        name: draftName,
        content,
        platforms: selectedPlatforms,
        media_type: mediaType,
        image_previews: imagePreviews,
        video_preview: videoPreview,
        scheduled_date: scheduledDate,
        scheduled_time: scheduledTime,
        created_at: new Date().toISOString(),
      };

      // Save to Supabase
      const { error } = await supabase
        .from('drafts')
        .insert(draft);

      if (error) {
        console.error('Error saving draft:', error);
        // Si la table n'existe pas, on sauvegarde localement
        const drafts = JSON.parse(localStorage.getItem('drafts') || '[]');
        drafts.push(draft);
        localStorage.setItem('drafts', JSON.stringify(drafts));
      }

      alert('Brouillon sauvegardé avec succès!');
      setDraftName("");
    } catch (err) {
      console.error('Error in saveDraft:', err);
      alert('Erreur lors de la sauvegarde');
    } finally {
      setSavingDraft(false);
    }
  };

  // Schedule publication
  const handleSchedule = async () => {
    if (!scheduledDate || !scheduledTime) {
      alert('Veuillez sélectionner une date et une heure');
      return;
    }

    if (!content.trim() || selectedPlatforms.length === 0) {
      alert('Veuillez remplir le contenu et sélectionner au moins une plateforme');
      return;
    }

    const scheduledDateTime = new Date(`${scheduledDate}T${scheduledTime}`);
    if (scheduledDateTime < new Date()) {
      alert('La date doit être dans le futur');
      return;
    }

    setSavingDraft(true);
    try {
      const scheduledPost = {
        content,
        platforms: selectedPlatforms,
        media_type: mediaType,
        image_previews: imagePreviews,
        video_preview: videoPreview,
        scheduled_at: scheduledDateTime.toISOString(),
        status: 'scheduled',
        created_at: new Date().toISOString(),
      };

      // Save to Supabase scheduled_posts table
      const { error } = await supabase
        .from('scheduled_posts')
        .insert(scheduledPost);

      if (error) {
        console.error('Error scheduling post:', error);
        // Fallback to local storage
        const scheduled = JSON.parse(localStorage.getItem('scheduled_posts') || '[]');
        scheduled.push(scheduledPost);
        localStorage.setItem('scheduled_posts', JSON.stringify(scheduled));
      }

      alert(`Publication planifiée pour le ${scheduledDateTime.toLocaleString('fr-FR')}`);
      setIsScheduled(true);
    } catch (err) {
      console.error('Error in handleSchedule:', err);
      alert('Erreur lors de la planification');
    } finally {
      setSavingDraft(false);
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

    // Prepare media URLs (in production, upload to cloud storage first)
    let imageUrl = imagePreviews.length > 0 ? imagePreviews[0] : "";
    let videoUrl = videoPreview;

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
          // Instagram publishing will be implemented with InstagramPublisher
          results[platformId] = {
            success: false,
            message: 'Publication Instagram en cours d\'implémentation'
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

      {/* Project Selector */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-6"
      >
        <Card className="p-4 card-luxury">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-gold">Publier sur un projet</h3>
            <p className="text-xs text-muted-foreground">
              {selectedProjectId ? 'Publication ciblée' : 'Tous les comptes'}
            </p>
          </div>
          <ProjectSelector
            selectedProjectId={selectedProjectId}
            onSelectProject={(projectId) => {
              setSelectedProjectId(projectId);
              setSelectedPlatforms([]); // Reset selection when project changes
            }}
            showAllOption={true}
            allOptionLabel="Tous mes comptes"
          />
          {selectedProjectId && (
            <p className="text-xs text-muted-foreground mt-2">
              Seuls les comptes de ce projet sont disponibles pour la publication
            </p>
          )}
        </Card>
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

              {/* Single Image Preview */}
              {mediaType === 'image' && imagePreviews.length > 0 && (
                <div className="relative mb-4 rounded-lg overflow-hidden border border-border">
                  <img src={imagePreviews[0]} alt="Preview" className="w-full h-auto" />
                  <button
                    onClick={removeMedia}
                    className="absolute top-2 right-2 p-2 bg-black/50 hover:bg-black/70 rounded-full transition-colors"
                  >
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>
              )}

              {/* Video Preview */}
              {mediaType === 'video' && videoPreview && (
                <div className="relative mb-4 rounded-lg overflow-hidden border border-border">
                  <video src={videoPreview} controls className="w-full h-auto max-h-80" />
                  <button
                    onClick={removeMedia}
                    className="absolute top-2 right-2 p-2 bg-black/50 hover:bg-black/70 rounded-full transition-colors"
                  >
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>
              )}

              {/* Carousel Preview */}
              {mediaType === 'carousel' && imagePreviews.length > 0 && (
                <div className="mb-4 grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="relative rounded-lg overflow-hidden border border-border">
                      <img src={preview} alt={`Image ${index + 1}`} className="w-full h-40 object-cover" />
                      <button
                        onClick={() => removeCarouselImage(index)}
                        className="absolute top-1 right-1 p-1 bg-black/50 hover:bg-black/70 rounded-full transition-colors"
                      >
                        <X className="w-3 h-3 text-white" />
                      </button>
                      <div className="absolute bottom-1 left-1 bg-black/50 px-2 py-0.5 rounded text-xs text-white">
                        {index + 1}/{imagePreviews.length}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Hidden File Inputs */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="hidden"
              />
              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                onChange={handleVideoSelect}
                className="hidden"
              />
              <input
                ref={carouselInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleCarouselSelect}
                className="hidden"
              />

              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Upload depuis votre ordinateur :</p>
                <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                  <Button
                    variant="outline"
                    className="border-gold/30 hover:bg-gold/10 text-sm"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={mediaType !== 'none' && mediaType !== 'image'}
                  >
                    <Image className="w-4 h-4 sm:mr-2" />
                    <span className="hidden sm:inline">Image</span>
                  </Button>
                  <Button
                    variant="outline"
                    className="border-gold/30 hover:bg-gold/10 text-sm"
                    size="sm"
                    onClick={() => videoInputRef.current?.click()}
                    disabled={mediaType !== 'none' && mediaType !== 'video'}
                  >
                    <Video className="w-4 h-4 sm:mr-2" />
                    <span className="hidden sm:inline">Vidéo</span>
                  </Button>
                  <Button
                    variant="outline"
                    className="border-gold/30 hover:bg-gold/10 text-sm"
                    size="sm"
                    onClick={() => carouselInputRef.current?.click()}
                    disabled={mediaType !== 'none' && mediaType !== 'carousel'}
                  >
                    <Upload className="w-4 h-4 sm:mr-2" />
                    <span className="hidden sm:inline">Carrousel</span>
                  </Button>
                </div>

                <p className="text-sm text-muted-foreground">Ou choisir depuis la bibliothèque :</p>
                <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                  <Button
                    variant="outline"
                    className="border-gold/30 hover:bg-gold/10 text-sm"
                    size="sm"
                    onClick={() => {
                      setMediaSelectorType('single');
                      setShowMediaSelector(true);
                    }}
                    disabled={mediaType !== 'none'}
                  >
                    <Image className="w-4 h-4 sm:mr-2" />
                    <span className="hidden sm:inline">Image/Vidéo</span>
                  </Button>
                  <Button
                    variant="outline"
                    className="border-gold/30 hover:bg-gold/10 text-sm"
                    size="sm"
                    onClick={() => {
                      setMediaSelectorType('carousel');
                      setShowMediaSelector(true);
                    }}
                    disabled={mediaType !== 'none'}
                  >
                    <Upload className="w-4 h-4 sm:mr-2" />
                    <span className="hidden sm:inline">Carrousel</span>
                  </Button>
                  <Button
                    variant="outline"
                    className="border-gold/30 hover:bg-gold/10 text-sm"
                    size="sm"
                    onClick={() => setShowAIDialog(true)}
                  >
                    <Sparkles className="w-4 h-4 sm:mr-2" />
                    <span className="hidden sm:inline">IA Assistant</span>
                  </Button>
                </div>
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

                  // Use project accounts if project selected, otherwise use all connected accounts
                  const accountsToCheck = selectedProjectId ? projectAccounts : connectedAccounts;
                  const isConnected = accountsToCheck.some(
                    acc => acc.platform.toLowerCase() === platform.id.toLowerCase()
                  );
                  const account = accountsToCheck.find(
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

          {/* Draft Save */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="p-4 sm:p-6 card-luxury">
              <h3 className="mb-4 text-gold">Sauvegarder en Brouillon</h3>
              <div className="space-y-3">
                <Input
                  type="text"
                  placeholder="Nom du brouillon"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  className="bg-secondary/50 border-border"
                />
                <Button
                  variant="outline"
                  className="w-full border-gold/30 hover:bg-gold/10"
                  onClick={saveDraft}
                  disabled={savingDraft || !draftName.trim() || !content.trim()}
                >
                  {savingDraft ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Sauvegarde...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Sauvegarder
                    </>
                  )}
                </Button>
              </div>
            </Card>
          </motion.div>

          {/* Scheduling */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="p-4 sm:p-6 card-luxury">
              <h3 className="mb-4 text-gold">Planification</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">Date</label>
                  <Input
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="bg-secondary/50 border-border"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">Heure</label>
                  <Input
                    type="time"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="bg-secondary/50 border-border"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3 mt-4">
                <Button
                  variant="outline"
                  className="flex-1 border-gold/30 hover:bg-gold/10"
                  onClick={handleSchedule}
                  disabled={!scheduledDate || !scheduledTime || savingDraft || !content.trim() || selectedPlatforms.length === 0}
                >
                  {savingDraft ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Planification...
                    </>
                  ) : (
                    <>
                      <Calendar className="w-4 h-4 mr-2" />
                      Planifier
                    </>
                  )}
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
                        {imagePreviews.length > 0 ? (
                          <img src={imagePreviews[0]} alt="Preview" className="w-full h-full object-cover" />
                        ) : videoPreview ? (
                          <video src={videoPreview} className="w-full h-full object-cover" />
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

      {/* AI Assistant Dialog */}
      {showAIDialog && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowAIDialog(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", duration: 0.3 }}
            onClick={(e) => e.stopPropagation()}
          >
            <Card className="p-6 max-w-md w-full card-luxury">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-gold-gradient text-xl">Assistant IA</h3>
                <button
                  onClick={() => setShowAIDialog(false)}
                  className="p-2 hover:bg-secondary/50 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>
              <p className="text-muted-foreground mb-6">
                Générer une caption automatiquement pour votre publication en utilisant l'intelligence artificielle.
              </p>
              <Button
                className="w-full gold-gradient hover:gold-glow"
                onClick={generateAICaption}
                disabled={generatingAI}
              >
                {generatingAI ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Génération en cours...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Générer Caption
                  </>
                )}
              </Button>
            </Card>
          </motion.div>
        </motion.div>
      )}

      {/* Media Selector Modal */}
      {showMediaSelector && (
        <MediaSelector
          onSelect={handleMediaFromLibrary}
          onClose={() => setShowMediaSelector(false)}
          multiSelect={mediaSelectorType === 'carousel'}
        />
      )}
    </div>
  );
}

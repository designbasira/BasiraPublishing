import { motion } from "motion/react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Input } from "./ui/input";
import { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { Image, Video, Calendar, Clock, Instagram, Youtube, Twitter, Send, Sparkles, Upload, Facebook, MessageCircle, Pin, Camera, Phone, AtSign, MessageSquare, CheckCircle2, AlertCircle, Loader2, X, Hash } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { supabase } from "../lib/supabase";
import { FacebookPublisher } from "../services/publishers/FacebookPublisher";
import { MediaSelector } from "./MediaSelector";
import { MediaFile } from "../services/MediaService";
import { ProjectSelector } from "./ProjectSelector";
import { getProjectWithAccounts } from "../api/projectsApi";
import { useTranslation } from "react-i18next";
import { useTheme } from "../contexts/ThemeContext";
import { toast } from "sonner";
import { NotificationService } from "../services/NotificationService";
import { getSupabaseClient } from "../api/supabaseClient";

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
  id: string;
  platform: string;
  username: string;
  access_token: string;
  connected: boolean;
}

export function CreatePostPage() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const location = useLocation();
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  // Stocke les IDs des comptes sélectionnés (pas les plateformes)
  const [selectedAccountIds, setSelectedAccountIds] = useState<string[]>([]);
  const [content, setContent] = useState("");

  // Hashtags reçus depuis la page de recherche de mots-clés
  const [receivedKeywords, setReceivedKeywords] = useState<string[]>([]);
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

  // Recevoir les hashtags depuis la page Mots-Clés
  useEffect(() => {
    if (location.state?.hashtags) {
      const hashtagsText = location.state.hashtags as string;
      const keywords = location.state.keywords as string[] || [];

      setReceivedKeywords(keywords);

      // Ajouter les hashtags au contenu s'il est vide, sinon les ajouter à la fin
      if (!content.trim()) {
        setContent(hashtagsText);
      }

      toast.success(`${keywords.length} hashtag(s) reçu(s) depuis la recherche`);

      // Nettoyer le state pour éviter de ré-appliquer si l'utilisateur navigue
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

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
        .select('id, platform, username, access_token, connected')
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
        // Map to ConnectedAccount format avec l'ID
        const accounts: ConnectedAccount[] = result.data.accounts.map(acc => ({
          id: acc.id,
          platform: acc.platform,
          username: acc.username,
          access_token: acc.access_token || '',
          connected: acc.connected,
        }));
        setProjectAccounts(accounts);
        console.log('[CreatePostPage] Loaded project accounts:', accounts);
      }
    } catch (err) {
      console.error('Error loading project accounts:', err);
    }
  };

  // Toggle un compte individuel (par son ID)
  const toggleAccount = (accountId: string) => {
    if (selectedAccountIds.includes(accountId)) {
      setSelectedAccountIds(selectedAccountIds.filter(id => id !== accountId));
    } else {
      setSelectedAccountIds([...selectedAccountIds, accountId]);
    }
  };

  // Récupérer les comptes à afficher selon le contexte
  const getAccountsToDisplay = (): ConnectedAccount[] => {
    const accounts = selectedProjectId ? projectAccounts : connectedAccounts;
    return accounts.filter(acc => acc.connected);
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
        alert(t('dashboard.pages.create_post.alerts.video_size_limit'));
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
      alert(t('dashboard.pages.create_post.alerts.carousel_max_images'));
      return;
    }
    if (files.length < 2) {
      alert(t('dashboard.pages.create_post.alerts.carousel_min_images'));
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
        alert(t('dashboard.pages.create_post.alerts.carousel_min_images'));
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
      alert(t('dashboard.pages.create_post.alerts.caption_generated'));
    } catch (err) {
      alert(t('dashboard.pages.create_post.alerts.generation_error'));
    } finally {
      setGeneratingAI(false);
    }
  };

  // Save as draft
  const saveDraft = async () => {
    if (!draftName.trim()) {
      alert(t('dashboard.pages.create_post.alerts.enter_draft_name'));
      return;
    }

    setSavingDraft(true);
    try {
      const draft = {
        name: draftName,
        content,
        account_ids: selectedAccountIds,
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

      alert(t('dashboard.pages.create_post.alerts.draft_saved'));
      setDraftName("");
    } catch (err) {
      console.error('Error in saveDraft:', err);
      alert(t('dashboard.pages.create_post.alerts.save_error'));
    } finally {
      setSavingDraft(false);
    }
  };

  // Schedule publication
  const handleSchedule = async () => {
    if (!scheduledDate || !scheduledTime) {
      alert(t('dashboard.pages.create_post.alerts.select_date_time'));
      return;
    }

    if (!content.trim() || selectedAccountIds.length === 0) {
      alert(t('dashboard.pages.create_post.alerts.fill_content_and_platform'));
      return;
    }

    const scheduledDateTime = new Date(`${scheduledDate}T${scheduledTime}`);
    if (scheduledDateTime < new Date()) {
      alert(t('dashboard.pages.create_post.alerts.date_must_be_future'));
      return;
    }

    setSavingDraft(true);
    try {
      const scheduledPost = {
        content,
        account_ids: selectedAccountIds,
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

      // Envoyer une notification pour la publication programmée
      try {
        const supabaseClient = getSupabaseClient();
        const { data: { user } } = await supabaseClient.auth.getUser();
        if (user) {
          const accountsToUse = selectedProjectId ? projectAccounts : connectedAccounts;
          const platformNames = selectedAccountIds
            .map(id => accountsToUse.find(acc => acc.id === id)?.platform)
            .filter(Boolean) as string[];

          const postTitle = content.substring(0, 50) + (content.length > 50 ? '...' : '');
          await NotificationService.notifyScheduledPost(
            user.id,
            postTitle,
            scheduledDateTime,
            platformNames
          );
        }
      } catch (notifError) {
        console.error('[CreatePostPage] Error sending notification:', notifError);
      }

      alert(`${t('dashboard.pages.create_post.alerts.publish_scheduled')} ${scheduledDateTime.toLocaleString()}`);
      setIsScheduled(true);
    } catch (err) {
      console.error('Error in handleSchedule:', err);
      alert(t('dashboard.pages.create_post.alerts.schedule_error'));
    } finally {
      setSavingDraft(false);
    }
  };

  const handlePublish = async () => {
    if (!content.trim()) {
      alert(t('dashboard.pages.create_post.alerts.enter_content'));
      return;
    }

    if (selectedAccountIds.length === 0) {
      alert(t('dashboard.pages.create_post.alerts.select_platform'));
      return;
    }

    setPublishing(true);
    setPublishResults({});

    const results: Record<string, { success: boolean; message: string }> = {};
    const accountsToUse = selectedProjectId ? projectAccounts : connectedAccounts;

    // Prepare media URLs (in production, upload to cloud storage first)
    let imageUrl = imagePreviews.length > 0 ? imagePreviews[0] : "";
    let videoUrl = videoPreview;

    for (const accountId of selectedAccountIds) {
      try {
        const account = accountsToUse.find(acc => acc.id === accountId);

        if (!account) {
          results[accountId] = {
            success: false,
            message: t('dashboard.pages.create_post.alerts.account_not_found')
          };
          continue;
        }

        const platformId = account.platform.toLowerCase();
        const resultKey = `${account.platform}-${account.username}`;
        console.log(`[CreatePostPage] Publishing to ${platformId} (${account.username})...`);

        if (platformId === 'facebook') {
          const publisher = new FacebookPublisher();
          // Note: For Facebook, we need a Page token, not user token
          // This is a simplified version - full implementation requires page selection
          results[resultKey] = {
            success: false,
            message: t('dashboard.pages.create_post.alerts.facebook_needs_page')
          };
        } else if (platformId === 'instagram') {
          // Instagram publishing will be implemented with InstagramPublisher
          results[resultKey] = {
            success: false,
            message: t('dashboard.pages.create_post.alerts.instagram_coming_soon')
          };
        } else {
          results[resultKey] = {
            success: false,
            message: t('dashboard.pages.create_post.alerts.platform_not_implemented')
          };
        }
      } catch (err: any) {
        console.error(`Error publishing to account ${accountId}:`, err);
        results[accountId] = {
          success: false,
          message: err.message || t('dashboard.pages.create_post.alerts.general_error')
        };
      }
    }

    setPublishResults(results);
    setPublishing(false);

    // Envoyer des notifications pour les résultats de publication
    try {
      const supabaseClient = getSupabaseClient();
      const { data: { user } } = await supabaseClient.auth.getUser();
      if (user) {
        const postTitle = content.substring(0, 50) + (content.length > 50 ? '...' : '');
        const successfulPlatforms: string[] = [];
        const failedEntries: { platform: string; error: string }[] = [];

        Object.entries(results).forEach(([key, result]) => {
          const platform = key.split('-')[0];
          if (result.success) {
            successfulPlatforms.push(platform);
          } else {
            failedEntries.push({ platform, error: result.message });
          }
        });

        // Notification pour les publications réussies
        if (successfulPlatforms.length > 0) {
          await NotificationService.notifyPostPublished(user.id, postTitle, successfulPlatforms);
        }

        // Notifications pour les échecs
        for (const failed of failedEntries) {
          await NotificationService.notifyPostFailed(user.id, postTitle, failed.platform, failed.error);
        }
      }
    } catch (notifError) {
      console.error('[CreatePostPage] Error sending publish notifications:', notifError);
    }

    // Show summary
    const successful = Object.values(results).filter(r => r.success).length;
    const total = Object.keys(results).length;
    alert(t('dashboard.pages.create_post.alerts.publish_complete', { successful, total }));
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto pb-20 lg:pb-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 sm:mb-8"
      >
        <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-heading)' }}>
          {t('dashboard.pages.create_post.title')}
        </h1>
        <p className="text-sm sm:text-base" style={{ color: 'var(--text-secondary)' }}>
          {t('dashboard.pages.create_post.subtitle')}
        </p>
      </motion.div>

      {/* Project Selector */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-6 relative"
        style={{ zIndex: 100 }}
      >
        <Card
          className="p-4"
          style={{
            backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
            borderColor: 'var(--border-primary)',
            backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
          }}
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold" style={{ color: 'var(--text-heading)' }}>
              {t('dashboard.pages.create_post.project.title')}
            </h3>
            <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
              {selectedProjectId ? t('dashboard.pages.create_post.project.targeted') : t('dashboard.pages.create_post.project.all_accounts')}
            </p>
          </div>
          <ProjectSelector
            selectedProjectId={selectedProjectId}
            onSelectProject={(projectId) => {
              setSelectedProjectId(projectId);
              setSelectedAccountIds([]); // Reset selection when project changes
            }}
            showAllOption={true}
            allOptionLabel={t('dashboard.pages.create_post.project.all_my_accounts')}
          />
          {selectedProjectId && (
            <p className="text-xs mt-2" style={{ color: 'var(--text-tertiary)' }}>
              {t('dashboard.pages.create_post.project.only_project_accounts')}
            </p>
          )}
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6 relative" style={{ zIndex: 1 }}>
        {/* Main Editor */}
        <div className="xl:col-span-2 space-y-4 sm:space-y-6">
          {/* Content Editor */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <Card
              className="p-4 sm:p-6"
              style={{
                backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                borderColor: 'var(--border-primary)',
                backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
              }}
            >
              <h3 className="mb-4 text-lg font-semibold" style={{ color: 'var(--text-heading)' }}>
                {t('dashboard.pages.create_post.content.title')}
              </h3>
              <Textarea
                placeholder={t('dashboard.pages.create_post.content.placeholder')}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[150px] sm:min-h-[200px] resize-none mb-4"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-primary)',
                  color: 'var(--text-primary)',
                }}
              />

              {/* Hashtags reçus depuis la page de recherche */}
              {receivedKeywords.length > 0 && (
                <div className="mb-4 p-3 rounded-lg border border-gold/30 bg-gold/5">
                  <div className="flex items-center gap-2 mb-2">
                    <Hash className="w-4 h-4 text-gold" />
                    <span className="text-sm font-medium text-gold">
                      {t('dashboard.pages.create_post.keywords.title', 'Hashtags suggérés')}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      ({receivedKeywords.length})
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {receivedKeywords.map((keyword, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          // Ajouter le hashtag au contenu avec un espace
                          const separator = content.trim() && !content.endsWith(' ') ? ' ' : '';
                          setContent(content + separator + keyword);
                          // Retirer de la liste des suggestions
                          setReceivedKeywords(prev => prev.filter((_, i) => i !== index));
                          toast.success(`${keyword} ajouté`);
                        }}
                        className="px-2 py-1 rounded-full text-xs bg-gold/20 text-gold hover:bg-gold/30 transition-colors flex items-center gap-1"
                      >
                        <span>{keyword}</span>
                        <span className="text-gold/60">+</span>
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2 mt-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        // Ajouter tous les hashtags au contenu
                        const separator = content.trim() && !content.endsWith(' ') ? ' ' : '';
                        setContent(content + separator + receivedKeywords.join(' '));
                        setReceivedKeywords([]);
                        toast.success('Tous les hashtags ajoutés');
                      }}
                      className="text-xs text-gold hover:bg-gold/10"
                    >
                      {t('dashboard.pages.create_post.keywords.add_all', 'Tout ajouter')}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setReceivedKeywords([])}
                      className="text-xs text-muted-foreground hover:text-foreground"
                    >
                      {t('dashboard.pages.create_post.keywords.clear', 'Effacer')}
                    </Button>
                  </div>
                </div>
              )}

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
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {t('dashboard.pages.create_post.content.upload_from_computer')}
                </p>
                <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                  <Button
                    variant="outline"
                    className="border-gold/30 hover:bg-gold/10 text-sm"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={mediaType !== 'none' && mediaType !== 'image'}
                  >
                    <Image className="w-4 h-4 sm:mr-2" />
                    <span className="hidden sm:inline">{t('dashboard.pages.create_post.content.image')}</span>
                  </Button>
                  <Button
                    variant="outline"
                    className="border-gold/30 hover:bg-gold/10 text-sm"
                    size="sm"
                    onClick={() => videoInputRef.current?.click()}
                    disabled={mediaType !== 'none' && mediaType !== 'video'}
                  >
                    <Video className="w-4 h-4 sm:mr-2" />
                    <span className="hidden sm:inline">{t('dashboard.pages.create_post.content.video')}</span>
                  </Button>
                  <Button
                    variant="outline"
                    className="border-gold/30 hover:bg-gold/10 text-sm"
                    size="sm"
                    onClick={() => carouselInputRef.current?.click()}
                    disabled={mediaType !== 'none' && mediaType !== 'carousel'}
                  >
                    <Upload className="w-4 h-4 sm:mr-2" />
                    <span className="hidden sm:inline">{t('dashboard.pages.create_post.content.carousel')}</span>
                  </Button>
                </div>

                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {t('dashboard.pages.create_post.content.or_choose_from_library')}
                </p>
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
                    <span className="hidden sm:inline">{t('dashboard.pages.create_post.content.image_video')}</span>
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
                    <span className="hidden sm:inline">{t('dashboard.pages.create_post.content.carousel')}</span>
                  </Button>
                  <Button
                    variant="outline"
                    className="border-gold/30 hover:bg-gold/10 text-sm"
                    size="sm"
                    onClick={() => setShowAIDialog(true)}
                  >
                    <Sparkles className="w-4 h-4 sm:mr-2" />
                    <span className="hidden sm:inline">{t('dashboard.pages.create_post.content.ai_assistant')}</span>
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Platform Selection - Affiche tous les comptes connectés individuellement */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card
              className="p-4 sm:p-6"
              style={{
                backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                borderColor: 'var(--border-primary)',
                backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
              }}
            >
              <h3 className="mb-4 text-lg font-semibold" style={{ color: 'var(--text-heading)' }}>
                {t('dashboard.pages.create_post.platforms.title')}
              </h3>
              <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
                {t('dashboard.pages.create_post.platforms.only_connected')}
              </p>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
                {/* Afficher chaque compte connecté individuellement */}
                {getAccountsToDisplay().map((account) => {
                  const platform = socialPlatforms.find(
                    p => p.id.toLowerCase() === account.platform.toLowerCase()
                  );
                  if (!platform) return null;

                  const Icon = platform.icon;
                  const isSelected = selectedAccountIds.includes(account.id);

                  return (
                    <button
                      key={account.id}
                      onClick={() => toggleAccount(account.id)}
                      className={`p-3 sm:p-4 rounded-lg border-2 transition-all duration-300 relative ${
                        isSelected
                          ? "border-gold bg-gold/10 gold-glow"
                          : "border-border bg-secondary/50 hover:border-gold/50"
                      }`}
                    >
                      {/* Connected Badge */}
                      <div className="absolute top-1 right-1">
                        <CheckCircle2 className="w-3 h-3 text-green-500" />
                      </div>

                      <div className="flex items-center gap-2 sm:gap-3">
                        <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${isSelected ? "text-gold" : "text-gold"}`} />
                        <div className="text-left">
                          <div className={`text-sm sm:text-base ${isSelected ? "text-gold" : "text-foreground"}`}>
                            {platform.name}
                          </div>
                          <div
                            className="text-xs truncate max-w-[100px]"
                            style={{ color: theme === 'light' ? '#FFFFFF' : 'var(--text-secondary)' }}
                          >
                            {account.username}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}

                {/* Afficher les plateformes non connectées (désactivées) */}
                {socialPlatforms
                  .filter(platform => !getAccountsToDisplay().some(
                    acc => acc.platform.toLowerCase() === platform.id.toLowerCase()
                  ))
                  .map((platform) => {
                    const Icon = platform.icon;
                    return (
                      <button
                        key={platform.id}
                        disabled
                        className="p-3 sm:p-4 rounded-lg border-2 border-border bg-secondary/20 opacity-50 cursor-not-allowed"
                      >
                        <div className="flex items-center gap-2 sm:gap-3">
                          <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground" />
                          <div className="text-left">
                            <div className="text-sm sm:text-base text-foreground">
                              {platform.name}
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })
                }
              </div>
            </Card>
          </motion.div>

          {/* Draft Save */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card
              className="p-4 sm:p-6"
              style={{
                backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                borderColor: 'var(--border-primary)',
                backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
              }}
            >
              <h3 className="mb-4 text-lg font-semibold" style={{ color: 'var(--text-heading)' }}>
                {t('dashboard.pages.create_post.draft.title')}
              </h3>
              <div className="space-y-3">
                <Input
                  type="text"
                  placeholder={t('dashboard.pages.create_post.draft.name_placeholder')}
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-primary)',
                    color: 'var(--text-primary)',
                  }}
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
                      {t('dashboard.pages.create_post.draft.saving')}
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      {t('dashboard.pages.create_post.draft.save_button')}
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
            <Card
              className="p-4 sm:p-6"
              style={{
                backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                borderColor: 'var(--border-primary)',
                backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
              }}
            >
              <h3 className="mb-4 text-lg font-semibold" style={{ color: 'var(--text-heading)' }}>
                {t('dashboard.pages.create_post.scheduling.title')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm mb-2 block" style={{ color: 'var(--text-secondary)' }}>
                    {t('dashboard.pages.create_post.scheduling.date_label')}
                  </label>
                  <Input
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-primary)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
                <div>
                  <label className="text-sm mb-2 block" style={{ color: 'var(--text-secondary)' }}>
                    {t('dashboard.pages.create_post.scheduling.time_label')}
                  </label>
                  <Input
                    type="time"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-primary)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch gap-3 mt-4">
                <Button
                  variant="outline"
                  className="flex-1 border-gold/30 hover:bg-gold/10 whitespace-nowrap overflow-hidden"
                  onClick={handleSchedule}
                  disabled={!scheduledDate || !scheduledTime || savingDraft || !content.trim() || selectedAccountIds.length === 0}
                >
                  {savingDraft ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin flex-shrink-0" />
                      <span className="truncate">{t('dashboard.pages.create_post.scheduling.scheduling')}</span>
                    </>
                  ) : (
                    <>
                      <Calendar className="w-4 h-4 mr-2 flex-shrink-0" />
                      <span className="truncate">{t('dashboard.pages.create_post.scheduling.schedule_button')}</span>
                    </>
                  )}
                </Button>
                <Button
                  className="flex-1 gold-gradient hover:gold-glow whitespace-nowrap overflow-hidden"
                  onClick={handlePublish}
                  disabled={publishing || selectedAccountIds.length === 0 || !content.trim()}
                >
                  {publishing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin flex-shrink-0" />
                      <span className="truncate">{t('dashboard.pages.create_post.scheduling.publishing')}</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2 flex-shrink-0" />
                      <span className="truncate">{t('dashboard.pages.create_post.scheduling.publish_now')}</span>
                    </>
                  )}
                </Button>
              </div>

              {/* Publish Results */}
              {Object.keys(publishResults).length > 0 && (
                <div className="mt-4 space-y-2">
                  <h4 className="text-sm font-semibold" style={{ color: 'var(--text-heading)' }}>
                    {t('dashboard.pages.create_post.scheduling.results')}
                  </h4>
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
            <Card
              className="p-4 sm:p-6 xl:sticky xl:top-6"
              style={{
                backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                borderColor: 'var(--border-primary)',
                backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
              }}
            >
              <h3 className="mb-4 text-lg font-semibold" style={{ color: 'var(--text-heading)' }}>
                {t('dashboard.pages.create_post.preview.title')}
              </h3>

              {selectedAccountIds.map((accountId, index) => {
                const accountsToUse = selectedProjectId ? projectAccounts : connectedAccounts;
                const account = accountsToUse.find(acc => acc.id === accountId);
                if (!account) return null;

                const platform = socialPlatforms.find(p => p.id.toLowerCase() === account.platform.toLowerCase());
                if (!platform) return null;
                const Icon = platform.icon;

                return (
                  <motion.div
                    key={accountId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="mb-4 p-4 rounded-lg bg-secondary/50 border border-border"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <Icon className="w-4 h-4 text-gold" />
                      <span className="text-sm">{platform.name}</span>
                      <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        @{account.username}
                      </span>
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
                        {content || t('dashboard.pages.create_post.preview.content_placeholder')}
                      </p>
                    </div>
                  </motion.div>
                );
              })}

              {selectedAccountIds.length === 0 && (
                <div className="text-center py-8" style={{ color: 'var(--text-secondary)' }}>
                  <p>{t('dashboard.pages.create_post.preview.select_platform')}</p>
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            backgroundColor: theme === 'light' ? 'rgba(60, 42, 24, 0.6)' : 'rgba(0, 0, 0, 0.6)',
            backdropFilter: 'blur(8px)',
          }}
          onClick={() => setShowAIDialog(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", duration: 0.3 }}
            onClick={(e) => e.stopPropagation()}
          >
            <Card
              className="p-6 max-w-md w-full"
              style={{
                backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                borderColor: 'var(--border-primary)',
                backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold" style={{ color: 'var(--text-heading)' }}>
                  {t('dashboard.pages.create_post.ai.title')}
                </h3>
                <button
                  onClick={() => setShowAIDialog(false)}
                  className="p-2 rounded-full transition-colors"
                  style={{ color: 'var(--text-secondary)' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--bg-elevated)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="mb-6" style={{ color: 'var(--text-secondary)' }}>
                {t('dashboard.pages.create_post.ai.description')}
              </p>
              <Button
                className="w-full gold-gradient hover:gold-glow"
                onClick={generateAICaption}
                disabled={generatingAI}
              >
                {generatingAI ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {t('dashboard.pages.create_post.ai.generating')}
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    {t('dashboard.pages.create_post.ai.generate_button')}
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

import { motion } from "motion/react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";
import { Input } from "./ui/input";
import { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { Image, Video, Calendar, Clock, Instagram, Youtube, Twitter, Send, Sparkles, Upload, Facebook, MessageCircle, Pin, Camera, Phone, AtSign, MessageSquare, CheckCircle2, AlertCircle, Loader2, X, Hash, FileText, Trash2, Users } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { supabase } from "../lib/supabase";
import { FacebookPublisher } from "../services/publishers/FacebookPublisher";
import { MediaSelector } from "./MediaSelector";
import { MediaFile, MediaService } from "../services/MediaService";
import { ProjectSelector } from "./ProjectSelector";
import { getProjectWithAccounts } from "../api/projectsApi";
import { useTranslation } from "react-i18next";
import { useTheme } from "../contexts/ThemeContext";
import { toast } from "sonner";
import { NotificationService } from "../services/NotificationService";
import { getSupabaseClient } from "../api/supabaseClient";
import { PostService, Draft, ScheduledPost } from "../services/PostService";
import { PlatformFormatSelector } from "./PlatformFormatSelector";
import { publishWithProgress, registerTemporaryFile, cleanupTemporaryFiles, PlatformProgressUpdate } from "../services/PublishService";
import { RecurrenceSelector } from "./calendar/RecurrenceSelector";
import { TimezoneSelector } from "./calendar/TimezoneSelector";
import { RecurrenceRule, CalendarService } from "../services/calendar/CalendarService";
import { PublishProgressBars } from "./PublishProgressBars";
import { TokenStatusAlert } from "./TokenStatusAlert";
import { useTokenRefresh } from "../hooks/useTokenRefresh";
import { SnapchatShareButton } from "./SnapchatShareButton";
import WhatsAppContactManager from "./whatsapp/WhatsAppContactManager";
import { getWhatsAppContacts, getBroadcastLists, getBroadcastListContacts, type WhatsAppContact, type WhatsAppBroadcastList } from "../api/whatsappApi";
import { createModuleLogger } from "../utils/logger";
import { AssistedPublishModal, type AssistedPublishResult } from "./AssistedPublishModal";

const log = createModuleLogger('CreatePostPage');

// Import centralized platform definitions
import { SOCIAL_PLATFORMS } from "../constants/socialPlatforms";

const socialPlatforms = SOCIAL_PLATFORMS.map(p => ({
  id: p.id,
  name: p.displayName,
  icon: p.icon,
  color: p.brandColor,
}));

// Platforms that don't support automatic publishing via API
// snapchat: uses Creative Kit (requires user interaction via share button)
const NON_AUTO_PUBLISHABLE_PLATFORMS: string[] = [];

// Platforms that use Creative Kit (share button instead of auto-publish)
const CREATIVE_KIT_PLATFORMS = ['snapchat'];

// All platforms use assisted publishing (popup window + copy/paste) until API authorization is obtained
const ASSISTED_PLATFORMS = SOCIAL_PLATFORMS.map(p => p.id);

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

  // Token refresh hook for automatic token management
  const { expiredCount, isRefreshing: isRefreshingTokens } = useTokenRefresh({
    autoRefresh: true,
    onRefresh: (result) => {
      if (result.refreshed > 0) {
        toast.success(`${result.refreshed} token(s) rafraîchi(s) automatiquement`);
      }
    },
    onError: (error) => {
      log.error('Token refresh error:', error);
    },
  });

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
  const [platformProgress, setPlatformProgress] = useState<PlatformProgressUpdate[]>([]);

  // Scheduling
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [isScheduled, setIsScheduled] = useState(false);
  const [recurrenceRule, setRecurrenceRule] = useState<RecurrenceRule | undefined>();
  const [customTimezone, setCustomTimezone] = useState<string | undefined>();

  // AI Assistant
  const [generatingAI, setGeneratingAI] = useState(false);
  const [showAIDialog, setShowAIDialog] = useState(false);

  // Draft
  const [draftName, setDraftName] = useState("");
  const [savingDraft, setSavingDraft] = useState(false);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [showDraftsPanel, setShowDraftsPanel] = useState(false);
  const [loadingDrafts, setLoadingDrafts] = useState(false);

  // Scheduled Posts
  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPost[]>([]);
  const [showScheduledPanel, setShowScheduledPanel] = useState(false);
  const [loadingScheduled, setLoadingScheduled] = useState(false);

  // Platform Formats (accountId -> formatId)
  const [platformFormats, setPlatformFormats] = useState<Record<string, string>>({});

  // Media Selector
  const [showMediaSelector, setShowMediaSelector] = useState(false);
  const [mediaSelectorType, setMediaSelectorType] = useState<'single' | 'carousel'>('single');

  // WhatsApp Recipients
  const [whatsappRecipients, setWhatsappRecipients] = useState<string[]>([]);
  const [showWhatsAppContactManager, setShowWhatsAppContactManager] = useState(false);
  const [whatsappContacts, setWhatsappContacts] = useState<WhatsAppContact[]>([]);
  const [whatsappLists, setWhatsappLists] = useState<WhatsAppBroadcastList[]>([]);
  const [selectedWhatsAppListId, setSelectedWhatsAppListId] = useState<string | null>(null);

  // Assisted Publishing (Meta platforms)
  const [showAssistedModal, setShowAssistedModal] = useState(false);
  const [assistedPlatforms, setAssistedPlatforms] = useState<{ id: string; platform: string; username: string }[]>([]);
  const [assistedContent, setAssistedContent] = useState<{
    text: string;
    mediaUrls?: string[];
    mediaType?: 'image' | 'video' | 'carousel';
    platformFormats?: Record<string, string>;
  }>({ text: '' });

  // User ID for saving
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const carouselInputRef = useRef<HTMLInputElement>(null);

  // Load connected accounts and user on mount
  useEffect(() => {
    loadConnectedAccounts();
    loadCurrentUser();
  }, []);

  // Load current user
  const loadCurrentUser = async () => {
    try {
      const supabaseClient = getSupabaseClient();
      const { data: { user } } = await supabaseClient.auth.getUser();
      if (user) {
        setCurrentUserId(user.id);
      }
    } catch (err) {
      log.error('Error loading current user:', err);
    }
  };

  // Load drafts when user is available
  useEffect(() => {
    if (currentUserId) {
      loadDrafts();
      loadScheduledPosts();
    }
  }, [currentUserId]);

  // Load drafts
  const loadDrafts = async () => {
    if (!currentUserId) return;
    setLoadingDrafts(true);
    try {
      const data = await PostService.getDrafts(currentUserId);
      setDrafts(data);
    } catch (err) {
      log.error('Error loading drafts:', err);
    } finally {
      setLoadingDrafts(false);
    }
  };

  // Load scheduled posts
  const loadScheduledPosts = async () => {
    if (!currentUserId) return;
    setLoadingScheduled(true);
    try {
      const data = await PostService.getScheduledPosts(currentUserId, 'scheduled');
      setScheduledPosts(data);
    } catch (err) {
      log.error('Error loading scheduled posts:', err);
    } finally {
      setLoadingScheduled(false);
    }
  };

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

  // Load WhatsApp contacts and lists when user or project changes
  useEffect(() => {
    if (currentUserId) {
      loadWhatsAppData();
    }
  }, [currentUserId, selectedProjectId]);

  const loadWhatsAppData = async () => {
    try {
      const [contacts, lists] = await Promise.all([
        getWhatsAppContacts(selectedProjectId || undefined),
        getBroadcastLists(selectedProjectId || undefined),
      ]);
      setWhatsappContacts(contacts);
      setWhatsappLists(lists);
    } catch (error) {
      log.error('Error loading WhatsApp data:', error);
    }
  };

  const loadConnectedAccounts = async () => {
    try {
      // IMPORTANT: Récupérer l'utilisateur connecté pour filtrer ses comptes uniquement
      const { data: { user }, error: userError } = await supabase.auth.getUser();

      if (userError || !user) {
        log.error('User not authenticated', userError);
        return;
      }

      const { data, error } = await supabase
        .from('social_connections')
        .select('id, platform, username, access_token, connected')
        .eq('user_id', user.id) // FILTRER PAR USER_ID
        .eq('connected', true);

      if (error) {
        log.error('Error loading connected accounts:', error);
        return;
      }

      setConnectedAccounts(data || []);
      log.debug('Loaded connected accounts:', data);
    } catch (err) {
      log.error('Error in loadConnectedAccounts:', err);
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
        log.debug('Loaded project accounts:', accounts);
      }
    } catch (err) {
      log.error('Error loading project accounts:', err);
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
  // Filtre les plateformes qui ne supportent pas la publication automatique
  const getAccountsToDisplay = (): ConnectedAccount[] => {
    const accounts = selectedProjectId ? projectAccounts : connectedAccounts;
    return accounts.filter(acc =>
      acc.connected &&
      !NON_AUTO_PUBLISHABLE_PLATFORMS.includes(acc.platform.toLowerCase())
    );
  };

  // Check if any selected account uses Creative Kit (Snapchat)
  const hasCreativeKitAccount = (): boolean => {
    const accounts = getAccountsToDisplay();
    return selectedAccountIds.some(id => {
      const account = accounts.find(acc => acc.id === id);
      return account && CREATIVE_KIT_PLATFORMS.includes(account.platform.toLowerCase());
    });
  };

  // Get Snapchat accounts for Creative Kit
  const getSnapchatAccounts = (): ConnectedAccount[] => {
    return getAccountsToDisplay().filter(acc =>
      CREATIVE_KIT_PLATFORMS.includes(acc.platform.toLowerCase()) &&
      selectedAccountIds.includes(acc.id)
    );
  };

  // Check if WhatsApp is selected
  const isWhatsAppSelected = (): boolean => {
    const accounts = selectedProjectId ? projectAccounts : connectedAccounts;
    return selectedAccountIds.some(id => {
      const account = accounts.find(acc => acc.id === id);
      return account && account.platform.toLowerCase() === 'whatsapp';
    });
  };

  // Get selected accounts split by publishing mode (direct vs assisted)
  const getSelectedAccountsByMode = () => {
    const accounts = selectedProjectId ? projectAccounts : connectedAccounts;
    const direct: { id: string; platform: string; username: string }[] = [];
    const assisted: { id: string; platform: string; username: string }[] = [];

    for (const id of selectedAccountIds) {
      const account = accounts.find(acc => acc.id === id);
      if (!account) continue;
      const info = { id: account.id, platform: account.platform, username: account.username };
      if (ASSISTED_PLATFORMS.includes(account.platform.toLowerCase())) {
        assisted.push(info);
      } else {
        direct.push(info);
      }
    }

    return { direct, assisted };
  };

  // Handle WhatsApp broadcast list selection
  const handleWhatsAppListChange = async (listId: string) => {
    setSelectedWhatsAppListId(listId);
    if (listId) {
      try {
        const listContacts = await getBroadcastListContacts(listId);
        const phoneNumbers = listContacts
          .filter(c => c.opt_in) // Only include opted-in contacts
          .map(c => c.phone_number);
        setWhatsappRecipients(phoneNumbers);
      } catch (error) {
        log.error('Error loading list contacts:', error);
        toast.error('Failed to load broadcast list contacts');
      }
    } else {
      setWhatsappRecipients([]);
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
      toast.error(t('dashboard.pages.create_post.alerts.enter_draft_name'));
      return;
    }

    if (!currentUserId) {
      toast.error(t('dashboard.pages.create_post.alerts.login_required', 'Vous devez être connecté'));
      return;
    }

    setSavingDraft(true);
    try {
      const draft: Omit<Draft, 'id' | 'created_at' | 'updated_at'> = {
        user_id: currentUserId,
        name: draftName,
        content,
        account_ids: selectedAccountIds,
        platform_formats: platformFormats,
        media_type: mediaType,
        image_urls: imagePreviews,
        video_url: videoPreview || undefined,
        scheduled_date: scheduledDate || undefined,
        scheduled_time: scheduledTime || undefined,
      };

      const savedDraft = await PostService.createDraft(draft);

      if (savedDraft) {
        toast.success(t('dashboard.pages.create_post.alerts.draft_saved'));
        setDraftName("");
        // Recharger les brouillons
        loadDrafts();
      } else {
        toast.error(t('dashboard.pages.create_post.alerts.save_error'));
      }
    } catch (err) {
      log.error('Error in saveDraft:', err);
      toast.error(t('dashboard.pages.create_post.alerts.save_error'));
    } finally {
      setSavingDraft(false);
    }
  };

  // Load a draft into the editor
  const loadDraftIntoEditor = (draft: Draft) => {
    setContent(draft.content || '');
    setSelectedAccountIds(draft.account_ids || []);
    setPlatformFormats(draft.platform_formats || {});
    setMediaType(draft.media_type || 'none');
    setImagePreviews(draft.image_urls || []);
    setVideoPreview(draft.video_url || '');
    setScheduledDate(draft.scheduled_date || '');
    setScheduledTime(draft.scheduled_time || '');
    setShowDraftsPanel(false);
    toast.success(`Brouillon "${draft.name}" chargé`);
  };

  // Delete a draft
  const deleteDraft = async (draftId: string) => {
    const success = await PostService.deleteDraft(draftId);
    if (success) {
      toast.success('Brouillon supprimé');
      loadDrafts();
    } else {
      toast.error('Erreur lors de la suppression');
    }
  };

  // Cancel a scheduled post
  const cancelScheduledPost = async (postId: string) => {
    const success = await PostService.cancelScheduledPost(postId);
    if (success) {
      toast.success('Publication annulée');
      loadScheduledPosts();
    } else {
      toast.error('Erreur lors de l\'annulation');
    }
  };

  // Schedule publication
  const handleSchedule = async () => {
    if (!scheduledDate || !scheduledTime) {
      toast.error(t('dashboard.pages.create_post.alerts.select_date_time'));
      return;
    }

    if (!content.trim() || selectedAccountIds.length === 0) {
      toast.error(t('dashboard.pages.create_post.alerts.fill_content_and_platform'));
      return;
    }

    if (!currentUserId) {
      toast.error(t('dashboard.pages.create_post.alerts.login_required', 'Vous devez être connecté'));
      return;
    }

    const scheduledDateTime = new Date(`${scheduledDate}T${scheduledTime}`);
    if (scheduledDateTime < new Date()) {
      toast.error(t('dashboard.pages.create_post.alerts.date_must_be_future'));
      return;
    }

    setSavingDraft(true);
    try {
      // Si récurrence activée, créer plusieurs posts
      if (recurrenceRule) {
        const dates = CalendarService.generateRecurrenceDates(
          scheduledDateTime,
          recurrenceRule,
          Math.min(recurrenceRule.count || 52, 100) // Limiter à 100 posts max
        );

        const parentId = crypto.randomUUID();
        let createdCount = 0;

        const selectedTimezone = customTimezone || Intl.DateTimeFormat().resolvedOptions().timeZone;

        for (const date of dates) {
          const scheduledPost: Omit<ScheduledPost, 'id' | 'created_at' | 'updated_at'> = {
            user_id: currentUserId,
            content,
            account_ids: selectedAccountIds,
            platform_formats: platformFormats,
            media_type: mediaType,
            image_urls: imagePreviews,
            video_url: videoPreview || undefined,
            scheduled_at: date.toISOString(),
            status: 'scheduled',
            recurrence_rule: recurrenceRule,
            parent_post_id: parentId,
            timezone: selectedTimezone,
          };

          await PostService.createScheduledPost(scheduledPost);
          createdCount++;
        }

        toast.success(
          t(
            'dashboard.pages.create_post.alerts.recurring_scheduled',
            `${createdCount} publications récurrentes planifiées`
          )
        );
        setIsScheduled(true);
        loadScheduledPosts();
        return;
      }

      // Sinon, créer un seul post
      const selectedTimezone = customTimezone || Intl.DateTimeFormat().resolvedOptions().timeZone;

      const scheduledPost: Omit<ScheduledPost, 'id' | 'created_at' | 'updated_at'> = {
        user_id: currentUserId,
        content,
        account_ids: selectedAccountIds,
        platform_formats: platformFormats,
        media_type: mediaType,
        image_urls: imagePreviews,
        video_url: videoPreview || undefined,
        scheduled_at: scheduledDateTime.toISOString(),
        status: 'scheduled',
        timezone: selectedTimezone,
      };

      const savedPost = await PostService.createScheduledPost(scheduledPost);

      if (savedPost) {
        // Envoyer une notification pour la publication programmée
        try {
          const accountsToUse = selectedProjectId ? projectAccounts : connectedAccounts;
          const platformNames = selectedAccountIds
            .map(id => accountsToUse.find(acc => acc.id === id)?.platform)
            .filter(Boolean) as string[];

          const postTitle = content.substring(0, 50) + (content.length > 50 ? '...' : '');
          await NotificationService.notifyScheduledPost(
            currentUserId,
            postTitle,
            scheduledDateTime,
            platformNames
          );
        } catch (notifError) {
          log.error('Error sending notification:', notifError);
        }

        toast.success(`${t('dashboard.pages.create_post.alerts.publish_scheduled')} ${scheduledDateTime.toLocaleString()}`);
        setIsScheduled(true);
        // Recharger les posts programmés
        loadScheduledPosts();
        // Réinitialiser le formulaire
        resetForm();
      } else {
        toast.error(t('dashboard.pages.create_post.alerts.schedule_error'));
      }
    } catch (err) {
      log.error('Error in handleSchedule:', err);
      toast.error(t('dashboard.pages.create_post.alerts.schedule_error'));
    } finally {
      setSavingDraft(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setContent('');
    setSelectedAccountIds([]);
    setPlatformFormats({});
    setMediaType('none');
    setImagePreviews([]);
    setImageFiles([]);
    setVideoPreview('');
    setVideoFile(null);
    setScheduledDate('');
    setScheduledTime('');
    setIsScheduled(false);
    setDraftName('');
    setReceivedKeywords([]);
    setWhatsappRecipients([]);
    setSelectedWhatsAppListId(null);
  };

  // Handle assisted publish modal completion
  const handleAssistedPublishComplete = (results: AssistedPublishResult[]) => {
    const publishedCount = results.filter(r => r.success).length;
    if (publishedCount > 0) {
      const newResults: Record<string, { success: boolean; message: string }> = {};
      results.forEach(r => {
        newResults[`${r.platform}-${r.username}`] = {
          success: r.success,
          message: r.success ? 'Publié manuellement' : 'Non publié',
        };
      });
      setPublishResults(prev => ({ ...prev, ...newResults }));
    }
  };

  const handlePublish = async () => {
    if (!content.trim()) {
      toast.error(t('dashboard.pages.create_post.alerts.enter_content'));
      return;
    }

    if (selectedAccountIds.length === 0) {
      toast.error(t('dashboard.pages.create_post.alerts.select_platform'));
      return;
    }

    // Split accounts by publishing mode
    const { direct, assisted } = getSelectedAccountsByMode();

    // If there are assisted platforms, prepare and show the modal
    if (assisted.length > 0) {
      setAssistedPlatforms(assisted);
      setAssistedContent({
        text: content,
        mediaUrls: imagePreviews.length > 0 ? imagePreviews : undefined,
        mediaType: mediaType === 'none' ? undefined : mediaType,
        platformFormats,
      });
      setShowAssistedModal(true);
    }

    // If no direct accounts, skip the API publishing entirely
    if (direct.length === 0) {
      return;
    }

    // Continue with direct API publishing for non-assisted platforms
    const directAccountIds = direct.map(d => d.id);

    // Check for expired tokens
    if (expiredCount > 0) {
      toast.warning(t('dashboard.pages.create_post.alerts.tokens_expired',
        `${expiredCount} token(s) expiré(s). Rafraîchissement en cours...`));
    }

    setPublishing(true);
    setPublishResults({});

    // Initialize progress for direct accounts only
    const accountsToUse = selectedProjectId ? projectAccounts : connectedAccounts;
    const initialProgress: PlatformProgressUpdate[] = directAccountIds.map(id => {
      const account = accountsToUse.find(acc => acc.id === id);
      return {
        connectionId: id,
        platform: account?.platform || 'unknown',
        username: account?.username || 'unknown',
        status: 'waiting' as const,
        progress: 0,
        message: 'Préparation...',
      };
    });
    setPlatformProgress(initialProgress);

    try {
      log.debug('Publishing via secure Edge Function...');

      // Update progress to show upload starting
      setPlatformProgress(prev => prev.map(p => ({
        ...p,
        status: 'uploading' as const,
        progress: 5,
        message: 'Upload des médias...',
      })));

      // Check if publishing ONLY to Telegram (for fast direct upload)
      const accountsToUseForCheck = selectedProjectId ? projectAccounts : connectedAccounts;
      const selectedPlatforms = directAccountIds
        .map(id => accountsToUseForCheck.find(acc => acc.id === id)?.platform)
        .filter(Boolean);
      const isTelegramOnly = selectedPlatforms.length > 0 &&
        selectedPlatforms.every(p => p === 'telegram');

      // Convert Data URLs to public URLs if needed
      let finalMediaUrls: string[] | undefined = undefined;
      let finalMediaBase64: string[] | undefined = undefined;

      if (imagePreviews.length > 0) {
        // FAST PATH: For Telegram-only, send base64 directly (no Supabase upload needed)
        if (isTelegramOnly && imagePreviews[0]?.startsWith('data:')) {
          log.debug('FAST PATH: Using direct base64 upload for Telegram');

          // Update progress quickly
          setPlatformProgress(prev => prev.map(p => ({
            ...p,
            status: 'uploading' as const,
            progress: 25,
            message: 'Préparation de l\'image...',
          })));

          // Send base64 directly - no upload needed!
          finalMediaBase64 = imagePreviews.filter(p => p.startsWith('data:'));

          log.debug('Prepared ${finalMediaBase64.length} images for direct upload');
        } else {
          // STANDARD PATH: Upload to Supabase Storage first (for other platforms)
          finalMediaUrls = [];
          const mediaService = new MediaService();

          for (let i = 0; i < imagePreviews.length; i++) {
            const preview = imagePreviews[i];

            // Check if it's a Data URL (base64) - needs to be uploaded first
            if (preview.startsWith('data:')) {
              log.debug('Uploading image ${i + 1}/${imagePreviews.length} to storage...');

              try {
                // Convert Data URL to File
                const response = await fetch(preview);
                const blob = await response.blob();
                const file = new File([blob], `publish_${Date.now()}_${i}.jpg`, { type: blob.type || 'image/jpeg' });

                // Upload to Supabase Storage with real-time progress
                const uploadedMedia = await mediaService.uploadFile(
                  file,
                  (progress) => {
                    // Update progress during upload (5% to 25% range for upload phase)
                    const baseProgress = 5;
                    const uploadProgress = baseProgress + Math.round(progress.percentage * 0.20);
                    setPlatformProgress(prev => prev.map(p => ({
                      ...p,
                      status: 'uploading' as const,
                      progress: uploadProgress,
                      message: `Upload ${i + 1}/${imagePreviews.length}: ${progress.percentage}%`,
                    })));
                  },
                  selectedProjectId
                );

                if (uploadedMedia?.url) {
                  finalMediaUrls.push(uploadedMedia.url);
                  // Register for cleanup after publishing (to save storage space)
                  registerTemporaryFile(uploadedMedia.url);
                  log.debug('Image uploaded: ${uploadedMedia.url}');

                  // Update progress
                  const uploadProgress = Math.round((i + 1) / imagePreviews.length * 20) + 5;
                  setPlatformProgress(prev => prev.map(p => ({
                    ...p,
                    progress: uploadProgress,
                    message: `Image ${i + 1}/${imagePreviews.length} uploadée`,
                  })));
                } else {
                  log.error('Failed to upload image ${i + 1}');
                  toast.error(`Échec de l'upload de l'image ${i + 1}`);
                }
              } catch (uploadError) {
                log.error(`Error uploading image ${i + 1}`, uploadError);
                const errorMsg = uploadError instanceof Error ? uploadError.message : 'Erreur inconnue';
                toast.error(`Erreur upload image ${i + 1}: ${errorMsg}`);

                // Update progress to show upload error
                setPlatformProgress(prev => prev.map(p => ({
                  ...p,
                  message: `Erreur upload: ${errorMsg.substring(0, 50)}...`,
                })));

                // Continue without image - will publish text only
                log.debug('Continuing without image due to upload error');
              }
            } else {
              // Already a public URL (from Media Library)
              finalMediaUrls.push(preview);
            }
          }
        }
      } else if (videoPreview) {
        // Handle video upload if it's a Data URL
        if (videoPreview.startsWith('data:') || videoPreview.startsWith('blob:')) {
          log.debug('Uploading video to storage...');
          const mediaService = new MediaService();

          if (videoFile) {
            try {
              const uploadedMedia = await mediaService.uploadFile(
                videoFile,
                (progress) => {
                  // Update progress during video upload (5% to 25% range)
                  const uploadProgress = 5 + Math.round(progress.percentage * 0.20);
                  setPlatformProgress(prev => prev.map(p => ({
                    ...p,
                    status: 'uploading' as const,
                    progress: uploadProgress,
                    message: `Upload vidéo: ${progress.percentage}%`,
                  })));
                },
                selectedProjectId
              );
              if (uploadedMedia?.url) {
                finalMediaUrls = [uploadedMedia.url];
                // Register for cleanup after publishing (to save storage space)
                registerTemporaryFile(uploadedMedia.url);
                log.debug('Video uploaded: ${uploadedMedia.url}');
              }
            } catch (uploadError) {
              log.error('Error uploading video:', uploadError);
              toast.error(`Erreur upload vidéo: ${uploadError instanceof Error ? uploadError.message : 'Erreur inconnue'}`);
            }
          }
        } else {
          finalMediaUrls = [videoPreview];
        }
      }

      // Update progress to show publishing starting
      setPlatformProgress(prev => prev.map(p => ({
        ...p,
        status: 'publishing' as const,
        progress: 30,
        message: 'Publication en cours...',
      })));

      // Use the new secure PublishService with progress tracking (direct accounts only)
      const response = await publishWithProgress(
        directAccountIds,
        {
          text: content,
          mediaUrls: finalMediaUrls,
          mediaBase64: finalMediaBase64, // For direct Telegram upload (faster)
          mediaType: mediaType === 'none' ? undefined : mediaType,
          platformFormats,
          whatsappRecipients: isWhatsAppSelected() ? whatsappRecipients : undefined,
        },
        (progress) => {
          setPlatformProgress(progress);
        }
      );

      // Convert response to the expected format
      const results: Record<string, { success: boolean; message: string }> = {};

      response.results.forEach((result) => {
        const key = `${result.platform}-${result.username}`;
        results[key] = {
          success: result.success,
          message: result.error || (result.success ? 'Publié avec succès' : 'Erreur inconnue'),
        };

        // Show individual toasts for each result
        if (result.success) {
          toast.success(`${result.platform}: Publié sur @${result.username}`);
        } else {
          toast.error(`${result.platform}: ${result.error}`);
        }
      });

      setPublishResults(results);

      // Send notifications for publish results
      try {
        const supabaseClient = getSupabaseClient();
        const { data: { user } } = await supabaseClient.auth.getUser();
        if (user) {
          const postTitle = content.substring(0, 50) + (content.length > 50 ? '...' : '');
          const successfulPlatforms: string[] = [];
          const failedEntries: { platform: string; error: string }[] = [];

          response.results.forEach((result) => {
            if (result.success) {
              successfulPlatforms.push(result.platform);
            } else {
              failedEntries.push({ platform: result.platform, error: result.error || 'Erreur inconnue' });
            }
          });

          // Notification for successful publications
          if (successfulPlatforms.length > 0) {
            await NotificationService.notifyPostPublished(user.id, postTitle, successfulPlatforms);
          }

          // Notifications for failures
          for (const failed of failedEntries) {
            await NotificationService.notifyPostFailed(user.id, postTitle, failed.platform, failed.error);
          }
        }
      } catch (notifError) {
        log.error('Error sending publish notifications:', notifError);
      }

      // Show summary
      const successful = response.results.filter(r => r.success).length;
      const total = response.results.length;

      if (successful === total && total > 0) {
        toast.success(t('dashboard.pages.create_post.alerts.publish_complete_success',
          `Publication réussie sur ${successful} plateforme(s)!`));
        // Reset form on complete success
        resetForm();
      } else if (successful > 0) {
        toast.warning(t('dashboard.pages.create_post.alerts.publish_partial',
          `${successful}/${total} publication(s) réussie(s)`));
      } else if (total > 0) {
        toast.error(t('dashboard.pages.create_post.alerts.publish_failed',
          'Échec de la publication sur toutes les plateformes'));
      }

      // Cleanup temporary files after publishing to save storage space
      // We wait a bit to ensure platforms have downloaded the images
      if (successful > 0) {
        setTimeout(async () => {
          try {
            const cleanup = await cleanupTemporaryFiles();
            if (cleanup.deleted > 0) {
              log.debug('Cleaned up ${cleanup.deleted} temporary files to save storage');
            }
          } catch (cleanupError) {
            log.error('Cleanup error:', cleanupError);
          }
        }, 5000); // Wait 5 seconds before cleanup
      }

    } catch (error) {
      log.error('Publish error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erreur lors de la publication';
      toast.error(errorMessage);

      // Update progress bars to show error state
      setPlatformProgress(prev => prev.map(p => ({
        ...p,
        status: 'error' as const,
        progress: 100,
        message: errorMessage,
      })));
    } finally {
      setPublishing(false);
    }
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

      {/* Token Status Alert */}
      {expiredCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <TokenStatusAlert showDetails={true} />
        </motion.div>
      )}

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
                  if (!Icon || typeof Icon !== 'function') return null;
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
                      <div className="absolute top-1 right-1 flex items-center gap-0.5">
                        <CheckCircle2 className="w-3 h-3 text-green-500" />
                      </div>

                      {/* Assisted Publishing Badge */}
                      {ASSISTED_PLATFORMS.includes(account.platform.toLowerCase()) && (
                        <div className="absolute bottom-1 right-1">
                          <span className="text-[9px] px-1 py-0.5 rounded bg-amber-500/20 text-amber-600 dark:text-amber-400 font-medium">
                            Manuel
                          </span>
                        </div>
                      )}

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
                    if (!Icon || typeof Icon !== 'function') return null;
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

          {/* Platform Format Selector */}
          {selectedAccountIds.length > 0 && mediaType !== 'none' && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
            >
              <Card
                className="p-4 sm:p-6"
                style={{
                  backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                  borderColor: 'var(--border-primary)',
                  backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
                }}
              >
                <PlatformFormatSelector
                  selectedAccountIds={selectedAccountIds}
                  accounts={getAccountsToDisplay()}
                  platformFormats={platformFormats}
                  onFormatChange={(accountId, formatId) => {
                    setPlatformFormats(prev => ({
                      ...prev,
                      [accountId]: formatId
                    }));
                  }}
                  mediaType={mediaType}
                />
              </Card>
            </motion.div>
          )}

          {/* WhatsApp Recipients Selector */}
          {isWhatsAppSelected() && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.17 }}
            >
              <Card
                className="p-4 sm:p-6"
                style={{
                  backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                  borderColor: 'var(--border-primary)',
                  backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
                }}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold flex items-center gap-2" style={{ color: 'var(--text-heading)' }}>
                      <Phone className="w-5 h-5" style={{ color: '#25D366' }} />
                      WhatsApp Recipients
                    </h3>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowWhatsAppContactManager(true)}
                      className="flex items-center gap-2"
                    >
                      <Users className="w-4 h-4" />
                      Manage Contacts
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                      Select Broadcast List
                    </label>
                    <select
                      value={selectedWhatsAppListId || ''}
                      onChange={(e) => handleWhatsAppListChange(e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg"
                      style={{
                        backgroundColor: 'var(--bg-primary)',
                        borderColor: 'var(--border-primary)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <option value="">-- Select a broadcast list --</option>
                      {whatsappLists.filter(list => list.is_active).map((list) => (
                        <option key={list.id} value={list.id}>
                          {list.name} ({list.contact_ids.length} contacts)
                        </option>
                      ))}
                    </select>
                  </div>

                  {whatsappRecipients.length > 0 && (
                    <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                      <p className="text-sm font-medium text-green-800 dark:text-green-200">
                        ✓ {whatsappRecipients.length} recipient(s) selected
                      </p>
                      <p className="text-xs text-green-600 dark:text-green-300 mt-1">
                        Your message will be sent to all contacts in this broadcast list
                      </p>
                    </div>
                  )}

                  {!selectedWhatsAppListId && (
                    <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                      <p className="text-sm text-yellow-800 dark:text-yellow-200">
                        ⚠️ Please select a broadcast list or manage your contacts first
                      </p>
                    </div>
                  )}
                </div>
              </Card>
            </motion.div>
          )}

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
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold" style={{ color: 'var(--text-heading)' }}>
                  {t('dashboard.pages.create_post.draft.title')}
                </h3>
                {drafts.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowDraftsPanel(!showDraftsPanel)}
                    className="text-gold hover:text-gold/80"
                  >
                    <FileText className="w-4 h-4 mr-1" />
                    {drafts.length} brouillon{drafts.length > 1 ? 's' : ''}
                  </Button>
                )}
              </div>

              {/* Liste des brouillons existants */}
              {showDraftsPanel && drafts.length > 0 && (
                <div className="mb-4 space-y-2 max-h-48 overflow-y-auto">
                  {loadingDrafts ? (
                    <div className="flex items-center justify-center py-4">
                      <Loader2 className="w-5 h-5 animate-spin text-gold" />
                    </div>
                  ) : (
                    drafts.map((draft) => (
                      <div
                        key={draft.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 border border-border hover:border-gold/30 transition-colors"
                      >
                        <div
                          className="flex-1 cursor-pointer"
                          onClick={() => loadDraftIntoEditor(draft)}
                        >
                          <div className="font-medium text-sm" style={{ color: 'var(--text-heading)' }}>
                            {draft.name}
                          </div>
                          <div className="text-xs truncate max-w-[200px]" style={{ color: 'var(--text-secondary)' }}>
                            {draft.content?.substring(0, 50)}...
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-8 h-8 text-red-500 hover:text-red-600 hover:bg-red-500/10"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (draft.id) deleteDraft(draft.id);
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              )}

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

              {/* Récurrence */}
              {scheduledDate && scheduledTime && (
                <div className="mt-4 space-y-3">
                  <RecurrenceSelector
                    value={recurrenceRule}
                    onChange={setRecurrenceRule}
                    startDate={new Date(`${scheduledDate}T${scheduledTime}`)}
                    className="w-full"
                  />

                  {/* Timezone */}
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                      {t('dashboard.pages.create_post.fields.timezone', 'Fuseau horaire')}
                    </label>
                    <TimezoneSelector
                      value={customTimezone}
                      onChange={setCustomTimezone}
                      className="w-full"
                    />
                  </div>
                </div>
              )}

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

              {/* Snapchat Creative Kit - Share Button */}
              {hasCreativeKitAccount() && (
                <div className="mt-4 p-4 rounded-lg border border-yellow-500/30 bg-yellow-500/10">
                  <div className="flex items-start gap-3">
                    <Camera className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm text-yellow-300 font-medium mb-2">
                        Snapchat utilise Creative Kit
                      </p>
                      <p className="text-xs text-muted-foreground mb-3">
                        Cliquez ci-dessous pour ouvrir Snapchat avec votre contenu. Vous devrez confirmer le partage dans l'app.
                      </p>
                      <SnapchatShareButton
                        shareUrl={window.location.href}
                        stickerUrl={imagePreviews[0] || undefined}
                        caption={content}
                        onShareStart={() => log.debug('Snapchat share started')}
                        onShareComplete={() => {
                          toast.success('Contenu envoyé vers Snapchat !');
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Publishing Progress Bars */}
              <PublishProgressBars
                platforms={platformProgress}
                isVisible={publishing || platformProgress.length > 0}
              />

              {/* Publish Results - shown after progress completes */}
              {!publishing && Object.keys(publishResults).length > 0 && platformProgress.every(p => p.status === 'success' || p.status === 'error') && (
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

              {/* Publications programmées */}
              {scheduledPosts.length > 0 && (
                <div className="mt-6 pt-4" style={{ borderTop: `1px solid var(--border-primary)` }}>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--text-heading)' }}>
                      <Clock className="w-4 h-4 text-gold" />
                      Publications programmées ({scheduledPosts.length})
                    </h4>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowScheduledPanel(!showScheduledPanel)}
                      className="text-xs text-gold"
                    >
                      {showScheduledPanel ? 'Masquer' : 'Voir'}
                    </Button>
                  </div>

                  {showScheduledPanel && (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {loadingScheduled ? (
                        <div className="flex items-center justify-center py-4">
                          <Loader2 className="w-5 h-5 animate-spin text-gold" />
                        </div>
                      ) : (
                        scheduledPosts.map((post) => (
                          <div
                            key={post.id}
                            className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 border border-border"
                          >
                            <div className="flex-1">
                              <div className="text-xs font-medium text-gold">
                                {new Date(post.scheduled_at).toLocaleString('fr-FR', {
                                  dateStyle: 'short',
                                  timeStyle: 'short'
                                })}
                              </div>
                              <div className="text-xs truncate max-w-[180px]" style={{ color: 'var(--text-secondary)' }}>
                                {post.content?.substring(0, 40)}...
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-xs text-red-500 hover:text-red-600"
                              onClick={() => post.id && cancelScheduledPost(post.id)}
                            >
                              <X className="w-3 h-3 mr-1" />
                              Annuler
                            </Button>
                          </div>
                        ))
                      )}
                    </div>
                  )}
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

      {/* WhatsApp Contact Manager Modal */}
      {showWhatsAppContactManager && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-6xl">
            <WhatsAppContactManager
              projectId={selectedProjectId || undefined}
              onClose={() => {
                setShowWhatsAppContactManager(false);
                loadWhatsAppData(); // Reload data after closing
              }}
            />
          </div>
        </div>
      )}

      {/* Assisted Publish Modal (Meta platforms) */}
      <AssistedPublishModal
        open={showAssistedModal}
        onOpenChange={setShowAssistedModal}
        platforms={assistedPlatforms}
        content={assistedContent}
        onComplete={handleAssistedPublishComplete}
      />
    </div>
  );
}

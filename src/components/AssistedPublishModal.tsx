/**
 * AssistedPublishModal - Modal de publication assistée
 *
 * Guide l'utilisateur pour publier manuellement via une fenêtre popup
 * côte à côte avec l'application. Supporte Facebook, Instagram,
 * WhatsApp, Threads, Twitter/X et LinkedIn.
 *
 * 3 étapes:
 * 1. Préparer le contenu (copier texte, télécharger médias)
 * 2. Ouvrir la plateforme (popup côte à côte)
 * 3. Confirmer la publication
 */

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  Copy,
  Check,
  Download,
  ExternalLink,
  Share2,
  CheckCircle2,
  Clock,
  Image,
  Hash,
  ChevronRight,
  ChevronLeft,
  Facebook,
  Instagram,
  Phone,
  AtSign,
  Twitter,
  MessageSquare,
  PanelRightOpen,
  X,
  Music,
  Youtube,
  Send,
  Pin,
  Globe,
  Camera,
  MessageCircle,
  Gamepad2,
  Tv,
  FileText,
  MapPin,
  Star,
  Mic,
  Radio,
  Video,
  Users,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  copyToClipboard,
  downloadAllMedia,
  openPlatformPopup,
  closePlatformPopup,
  closeAllPopups,
  isPlatformPopupOpen,
  shareViaNativeAPI,
  isNativeShareAvailable,
  urlsToFiles,
  getPlatformLink,
  markAsManuallyPublished,
} from '../services/AssistedPublishService';

interface AssistedPlatform {
  id: string;
  platform: string;
  username: string;
}

interface AssistedPublishContent {
  text: string;
  mediaUrls?: string[];
  mediaType?: 'image' | 'video' | 'carousel';
  platformFormats?: Record<string, string>;
}

interface AssistedPublishModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  platforms: AssistedPlatform[];
  content: AssistedPublishContent;
  scheduledPostId?: string;
  onComplete?: (results: AssistedPublishResult[]) => void;
}

export interface AssistedPublishResult {
  connectionId: string;
  platform: string;
  username: string;
  success: boolean;
  postUrl?: string;
}

const PLATFORM_ICONS: Record<string, React.ElementType> = {
  facebook: Facebook,
  instagram: Instagram,
  whatsapp: Phone,
  threads: AtSign,
  twitter: Twitter,
  linkedin: MessageSquare,
  tiktok: Music,
  youtube: Youtube,
  telegram: Send,
  pinterest: Pin,
  reddit: Globe,
  snapchat: Camera,
  'facebook-messenger': MessageCircle,
  viber: Phone,
  imo: MessageCircle,
  ayoba: MessageCircle,
  eskimi: Globe,
  nairaland: Globe,
  'tiktok-lite': Music,
  discord: Gamepad2,
  twitch: Tv,
  tumblr: FileText,
  bereal: Camera,
  nextdoor: MapPin,
  quora: FileText,
  patreon: Star,
  substack: FileText,
  bluesky: Globe,
  mastodon: Globe,
  'truth-social': Globe,
  clubhouse: Mic,
  kwai: Video,
  likee: Video,
  vkontakte: Globe,
  odnoklassniki: Globe,
  tenten: Radio,
  jodel: MapPin,
  wechat: MessageCircle,
  qq: MessageCircle,
  qzone: Globe,
  'sina-weibo': Globe,
  douyin: Music,
  xiaohongshu: Camera,
  bilibili: Tv,
  line: MessageCircle,
  kakaotalk: MessageCircle,
  kakaostory: Globe,
  zalo: MessageCircle,
  'naver-band': Users,
  sharechat: Globe,
  moj: Video,
  chingari: Video,
};

const PLATFORM_COLORS: Record<string, string> = {
  facebook: '#1877F2',
  instagram: '#E1306C',
  whatsapp: '#25D366',
  threads: '#000000',
  twitter: '#1DA1F2',
  linkedin: '#0A66C2',
  tiktok: '#000000',
  youtube: '#FF0000',
  telegram: '#0088CC',
  pinterest: '#E60023',
  reddit: '#FF4500',
  snapchat: '#FFFC00',
  'facebook-messenger': '#0084FF',
  viber: '#7360F2',
  imo: '#00BCD4',
  ayoba: '#00A651',
  eskimi: '#FF6600',
  nairaland: '#006633',
  'tiktok-lite': '#000000',
  discord: '#5865F2',
  twitch: '#9146FF',
  tumblr: '#36465D',
  bereal: '#000000',
  nextdoor: '#00B246',
  quora: '#B92B27',
  patreon: '#FF424D',
  substack: '#FF6719',
  bluesky: '#0085FF',
  mastodon: '#6364FF',
  'truth-social': '#5448EE',
  clubhouse: '#F2E6CE',
  kwai: '#FF6100',
  likee: '#E8275F',
  vkontakte: '#0077FF',
  odnoklassniki: '#EE8208',
  tenten: '#FF3B5C',
  jodel: '#FF9908',
  wechat: '#07C160',
  qq: '#12B7F5',
  qzone: '#FECE00',
  'sina-weibo': '#E6162D',
  douyin: '#000000',
  xiaohongshu: '#FF2442',
  bilibili: '#00A1D6',
  line: '#06C755',
  kakaotalk: '#FEE500',
  kakaostory: '#FEE500',
  zalo: '#0068FF',
  'naver-band': '#1EC800',
  sharechat: '#FF1D53',
  moj: '#E91E63',
  chingari: '#FF6347',
};

export function AssistedPublishModal({
  open,
  onOpenChange,
  platforms,
  content,
  scheduledPostId,
  onComplete,
}: AssistedPublishModalProps) {
  const { t } = useTranslation();
  const [currentStep, setCurrentStep] = useState(0);
  const [copiedText, setCopiedText] = useState(false);
  const [copiedHashtags, setCopiedHashtags] = useState(false);
  const [downloadingMedia, setDownloadingMedia] = useState(false);
  const [mediaDownloaded, setMediaDownloaded] = useState(false);
  const [openedPlatforms, setOpenedPlatforms] = useState<Set<string>>(new Set());
  const [publishedPlatforms, setPublishedPlatforms] = useState<Set<string>>(new Set());
  const [postUrls, setPostUrls] = useState<Record<string, string>>({});

  const hasMedia = content.mediaUrls && content.mediaUrls.length > 0;
  const hashtags = extractHashtags(content.text);
  const textWithoutHashtags = content.text.replace(/#\S+/g, '').trim();

  const resetState = useCallback(() => {
    setCurrentStep(0);
    setCopiedText(false);
    setCopiedHashtags(false);
    setDownloadingMedia(false);
    setMediaDownloaded(false);
    setOpenedPlatforms(new Set());
    setPublishedPlatforms(new Set());
    setPostUrls({});
  }, []);

  const handleClose = useCallback(() => {
    closeAllPopups();
    resetState();
    onOpenChange(false);
  }, [resetState, onOpenChange]);

  // --- Étape 1: Préparer le contenu ---

  const handleCopyText = async () => {
    const textToCopy = content.text;
    const success = await copyToClipboard(textToCopy);
    if (success) {
      setCopiedText(true);
      toast.success(t('assistedPublish.textCopied', 'Texte copié !'));
      setTimeout(() => setCopiedText(false), 3000);
    } else {
      toast.error(t('assistedPublish.copyFailed', 'Échec de la copie'));
    }
  };

  const handleCopyHashtags = async () => {
    if (hashtags.length === 0) return;
    const success = await copyToClipboard(hashtags.join(' '));
    if (success) {
      setCopiedHashtags(true);
      toast.success(t('assistedPublish.hashtagsCopied', 'Hashtags copiés !'));
      setTimeout(() => setCopiedHashtags(false), 3000);
    }
  };

  const handleDownloadMedia = async () => {
    if (!content.mediaUrls || content.mediaUrls.length === 0) return;
    setDownloadingMedia(true);
    const result = await downloadAllMedia(content.mediaUrls);
    setDownloadingMedia(false);
    if (result.downloaded > 0) {
      setMediaDownloaded(true);
      toast.success(
        t('assistedPublish.mediaDownloaded', '{{count}} média(s) téléchargé(s)', {
          count: result.downloaded,
        })
      );
    }
    if (result.failed > 0) {
      toast.error(
        t('assistedPublish.mediaFailed', '{{count}} média(s) ont échoué', {
          count: result.failed,
        })
      );
    }
  };

  // --- Étape 2: Ouvrir les plateformes (popup côte à côte) ---

  const handleOpenPlatform = (platform: string) => {
    // Copier le texte automatiquement avant d'ouvrir la plateforme
    copyToClipboard(content.platformFormats?.[platform] || content.text);
    openPlatformPopup(platform);
    setOpenedPlatforms(prev => new Set(prev).add(platform));
    toast.success(t('assistedPublish.textAutoCopied', 'Texte copié ! Collez-le dans la fenêtre à droite.'));
  };

  const handleNativeShare = async (platform: string) => {
    const files = hasMedia ? await urlsToFiles(content.mediaUrls!) : undefined;
    const platformText = content.platformFormats?.[platform] || content.text;
    const success = await shareViaNativeAPI({
      text: platformText,
      title: t('assistedPublish.shareTitle', 'Nouveau post'),
      files,
    });
    if (success) {
      setOpenedPlatforms(prev => new Set(prev).add(platform));
      toast.success(t('assistedPublish.shared', 'Contenu partagé !'));
    }
  };

  // --- Étape 3: Confirmer ---

  const handleMarkPublished = (platformId: string) => {
    setPublishedPlatforms(prev => new Set(prev).add(platformId));
  };

  const handlePostUrlChange = (platformId: string, url: string) => {
    setPostUrls(prev => ({ ...prev, [platformId]: url }));
  };

  const handleFinish = async () => {
    const results: AssistedPublishResult[] = platforms.map(p => ({
      connectionId: p.id,
      platform: p.platform,
      username: p.username,
      success: publishedPlatforms.has(p.id),
      postUrl: postUrls[p.id],
    }));

    // Si c'est un post programmé, mettre à jour le statut
    if (scheduledPostId && publishedPlatforms.size > 0) {
      const firstUrl = Object.values(postUrls)[0];
      await markAsManuallyPublished(scheduledPostId, firstUrl);
    }

    onComplete?.(results);
    handleClose();

    const publishedCount = publishedPlatforms.size;
    if (publishedCount > 0) {
      toast.success(
        t('assistedPublish.publishComplete', '{{count}} plateforme(s) publiée(s)', {
          count: publishedCount,
        })
      );
    }
  };

  const handleLater = () => {
    toast.info(
      t(
        'assistedPublish.savedForLater',
        'Vous pourrez retrouver ce post dans vos notifications'
      )
    );
    handleClose();
  };

  // --- Rendu ---

  const steps = [
    { label: t('assistedPublish.step1', 'Préparer'), icon: Copy },
    { label: t('assistedPublish.step2', 'Ouvrir'), icon: ExternalLink },
    { label: t('assistedPublish.step3', 'Confirmer'), icon: CheckCircle2 },
  ];

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            {t('assistedPublish.title', 'Publication assistée')}
          </DialogTitle>
          <DialogDescription>
            {t(
              'assistedPublish.description',
              'Suivez les étapes pour publier sur les plateformes Meta'
            )}
          </DialogDescription>
        </DialogHeader>

        {/* Stepper */}
        <div className="flex items-center justify-center gap-2 my-4">
          {steps.map((step, index) => {
            const StepIcon = step.icon;
            const isActive = index === currentStep;
            const isDone = index < currentStep;
            return (
              <div key={index} className="flex items-center gap-2">
                {index > 0 && (
                  <div
                    className={`h-px w-8 ${
                      isDone ? 'bg-primary' : 'bg-muted'
                    }`}
                  />
                )}
                <button
                  onClick={() => setCurrentStep(index)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : isDone
                      ? 'bg-primary/20 text-primary'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  <StepIcon className="h-4 w-4" />
                  <span className="hidden sm:inline">{step.label}</span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Contenu des étapes */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="min-h-[200px]"
          >
            {currentStep === 0 && (
              <StepPrepare
                text={content.text}
                textWithoutHashtags={textWithoutHashtags}
                hashtags={hashtags}
                hasMedia={!!hasMedia}
                mediaCount={content.mediaUrls?.length || 0}
                mediaType={content.mediaType}
                copiedText={copiedText}
                copiedHashtags={copiedHashtags}
                downloadingMedia={downloadingMedia}
                mediaDownloaded={mediaDownloaded}
                onCopyText={handleCopyText}
                onCopyHashtags={handleCopyHashtags}
                onDownloadMedia={handleDownloadMedia}
                t={t}
              />
            )}

            {currentStep === 1 && (
              <StepOpen
                platforms={platforms}
                openedPlatforms={openedPlatforms}
                nativeShareAvailable={isNativeShareAvailable()}
                onOpenPlatform={handleOpenPlatform}
                onNativeShare={handleNativeShare}
                t={t}
              />
            )}

            {currentStep === 2 && (
              <StepConfirm
                platforms={platforms}
                publishedPlatforms={publishedPlatforms}
                postUrls={postUrls}
                onMarkPublished={handleMarkPublished}
                onPostUrlChange={handlePostUrlChange}
                t={t}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex justify-between items-center pt-4 border-t">
          <div>
            {currentStep > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentStep(currentStep - 1)}
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                {t('assistedPublish.back', 'Retour')}
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            {currentStep < 2 ? (
              <Button size="sm" onClick={() => setCurrentStep(currentStep + 1)}>
                {t('assistedPublish.next', 'Suivant')}
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            ) : (
              <>
                <Button variant="outline" size="sm" onClick={handleLater}>
                  <Clock className="h-4 w-4 mr-1" />
                  {t('assistedPublish.later', 'Plus tard')}
                </Button>
                <Button size="sm" onClick={handleFinish}>
                  <CheckCircle2 className="h-4 w-4 mr-1" />
                  {t('assistedPublish.finish', 'Terminer')}
                </Button>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// --- Sous-composants d'étape ---

function StepPrepare({
  text,
  textWithoutHashtags,
  hashtags,
  hasMedia,
  mediaCount,
  mediaType,
  copiedText,
  copiedHashtags,
  downloadingMedia,
  mediaDownloaded,
  onCopyText,
  onCopyHashtags,
  onDownloadMedia,
  t,
}: {
  text: string;
  textWithoutHashtags: string;
  hashtags: string[];
  hasMedia: boolean;
  mediaCount: number;
  mediaType?: string;
  copiedText: boolean;
  copiedHashtags: boolean;
  downloadingMedia: boolean;
  mediaDownloaded: boolean;
  onCopyText: () => void;
  onCopyHashtags: () => void;
  onDownloadMedia: () => void;
  t: (key: string, fallback?: string, options?: Record<string, unknown>) => string;
}) {
  return (
    <div className="space-y-4">
      {/* Aperçu du texte */}
      <div className="rounded-lg border p-3 bg-muted/50">
        <p className="text-sm whitespace-pre-wrap break-words max-h-32 overflow-y-auto">
          {text}
        </p>
      </div>

      {/* Bouton copier le texte */}
      <Button
        onClick={onCopyText}
        variant={copiedText ? 'default' : 'outline'}
        className="w-full justify-center"
      >
        {copiedText ? (
          <>
            <Check className="h-4 w-4 mr-2 text-green-500" />
            {t('assistedPublish.copied', 'Copié !')}
          </>
        ) : (
          <>
            <Copy className="h-4 w-4 mr-2" />
            {t('assistedPublish.copyText', 'Copier le texte complet')}
          </>
        )}
      </Button>

      {/* Bouton copier les hashtags */}
      {hashtags.length > 0 && (
        <Button
          onClick={onCopyHashtags}
          variant={copiedHashtags ? 'default' : 'outline'}
          size="sm"
          className="w-full justify-center"
        >
          {copiedHashtags ? (
            <>
              <Check className="h-4 w-4 mr-2 text-green-500" />
              {t('assistedPublish.hashtagsCopiedBtn', 'Hashtags copiés !')}
            </>
          ) : (
            <>
              <Hash className="h-4 w-4 mr-2" />
              {t('assistedPublish.copyHashtags', 'Copier les hashtags ({{count}})', {
                count: hashtags.length,
              })}
            </>
          )}
        </Button>
      )}

      {/* Bouton télécharger les médias */}
      {hasMedia && (
        <Button
          onClick={onDownloadMedia}
          variant={mediaDownloaded ? 'default' : 'outline'}
          size="sm"
          className="w-full justify-center"
          disabled={downloadingMedia}
        >
          {downloadingMedia ? (
            <>
              <Download className="h-4 w-4 mr-2 animate-bounce" />
              {t('assistedPublish.downloading', 'Téléchargement...')}
            </>
          ) : mediaDownloaded ? (
            <>
              <Check className="h-4 w-4 mr-2 text-green-500" />
              {t('assistedPublish.mediaReady', 'Médias téléchargés !')}
            </>
          ) : (
            <>
              <Image className="h-4 w-4 mr-2" />
              {t('assistedPublish.downloadMedia', 'Télécharger {{count}} {{type}}(s)', {
                count: mediaCount,
                type: mediaType === 'video' ? 'vidéo' : 'image',
              })}
            </>
          )}
        </Button>
      )}
    </div>
  );
}

function StepOpen({
  platforms,
  openedPlatforms,
  nativeShareAvailable,
  onOpenPlatform,
  onNativeShare,
  t,
}: {
  platforms: AssistedPlatform[];
  openedPlatforms: Set<string>;
  nativeShareAvailable: boolean;
  onOpenPlatform: (platform: string) => void;
  onNativeShare: (platform: string) => void;
  t: (key: string, fallback?: string) => string;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 p-2 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800">
        <PanelRightOpen className="h-4 w-4 text-blue-500 shrink-0" />
        <p className="text-xs text-blue-700 dark:text-blue-300">
          {t(
            'assistedPublish.popupHint',
            'La plateforme s\'ouvrira dans une fenêtre à côté. Le texte est copié automatiquement — il suffit de coller !'
          )}
        </p>
      </div>

      {platforms.map(platform => {
        const Icon = PLATFORM_ICONS[platform.platform] || ExternalLink;
        const color = PLATFORM_COLORS[platform.platform] || '#666';
        const link = getPlatformLink(platform.platform);
        const isOpened = openedPlatforms.has(platform.platform);

        return (
          <div
            key={platform.id}
            className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
              isOpened ? 'border-green-500/50 bg-green-50 dark:bg-green-950/20' : ''
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ backgroundColor: `${color}20` }}
              >
                <Icon className="h-5 w-5" style={{ color }} />
              </div>
              <div>
                <p className="font-medium text-sm">{link?.label || platform.platform}</p>
                <p className="text-xs text-muted-foreground">@{platform.username}</p>
                {link?.instructions && (
                  <p className="text-xs text-muted-foreground mt-0.5 italic">
                    {link.instructions}
                  </p>
                )}
              </div>
            </div>

            <div className="flex gap-2">
              {nativeShareAvailable && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onNativeShare(platform.platform)}
                  title={t('assistedPublish.nativeShare', 'Partage natif')}
                >
                  <Share2 className="h-4 w-4" />
                </Button>
              )}
              <Button
                size="sm"
                variant={isOpened ? 'default' : 'outline'}
                onClick={() => onOpenPlatform(platform.platform)}
              >
                {isOpened ? (
                  <Check className="h-4 w-4 mr-1" />
                ) : (
                  <PanelRightOpen className="h-4 w-4 mr-1" />
                )}
                {isOpened
                  ? t('assistedPublish.opened', 'Ouvert')
                  : t('assistedPublish.openSide', 'Ouvrir à côté')
                }
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function StepConfirm({
  platforms,
  publishedPlatforms,
  postUrls,
  onMarkPublished,
  onPostUrlChange,
  t,
}: {
  platforms: AssistedPlatform[];
  publishedPlatforms: Set<string>;
  postUrls: Record<string, string>;
  onMarkPublished: (platformId: string) => void;
  onPostUrlChange: (platformId: string, url: string) => void;
  t: (key: string, fallback?: string) => string;
}) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        {t(
          'assistedPublish.confirmInstructions',
          'Cochez les plateformes sur lesquelles vous avez publié :'
        )}
      </p>

      {platforms.map(platform => {
        const Icon = PLATFORM_ICONS[platform.platform] || ExternalLink;
        const color = PLATFORM_COLORS[platform.platform] || '#666';
        const isPublished = publishedPlatforms.has(platform.id);

        return (
          <div key={platform.id} className="space-y-2">
            <button
              onClick={() => onMarkPublished(platform.id)}
              className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-colors text-left ${
                isPublished
                  ? 'border-green-500 bg-green-50 dark:bg-green-950/20'
                  : 'hover:bg-muted/50'
              }`}
            >
              <div
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                  isPublished ? 'border-green-500 bg-green-500' : 'border-muted-foreground/30'
                }`}
              >
                {isPublished && <Check className="h-4 w-4 text-white" />}
              </div>
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{ backgroundColor: `${color}20` }}
              >
                <Icon className="h-4 w-4" style={{ color }} />
              </div>
              <div>
                <p className="font-medium text-sm">
                  {platform.platform.charAt(0).toUpperCase() + platform.platform.slice(1)}
                </p>
                <p className="text-xs text-muted-foreground">@{platform.username}</p>
              </div>
              {isPublished && (
                <CheckCircle2 className="h-5 w-5 text-green-500 ml-auto" />
              )}
            </button>

            {/* Champ URL optionnel */}
            {isPublished && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                className="pl-12"
              >
                <Input
                  placeholder={t(
                    'assistedPublish.postUrlPlaceholder',
                    "URL du post (optionnel)"
                  )}
                  value={postUrls[platform.id] || ''}
                  onChange={e => onPostUrlChange(platform.id, e.target.value)}
                  className="text-xs h-8"
                />
              </motion.div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// --- Utilitaires ---

function extractHashtags(text: string): string[] {
  const matches = text.match(/#\S+/g);
  return matches || [];
}

export default AssistedPublishModal;

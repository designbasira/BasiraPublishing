/**
 * PublishProgressBars - Shows individual progress bars for each platform during publishing
 */

import { motion, AnimatePresence } from "motion/react";
import { CheckCircle2, XCircle, Loader2, Instagram, Youtube, Twitter, Facebook, MessageCircle, MessageSquare, Pin, Camera, Phone, AtSign, Send } from "lucide-react";

// Platform icons mapping
const platformIcons: Record<string, React.ElementType> = {
  instagram: Instagram,
  youtube: Youtube,
  twitter: Twitter,
  facebook: Facebook,
  tiktok: MessageCircle,
  linkedin: MessageSquare,
  pinterest: Pin,
  snapchat: Camera,
  whatsapp: Phone,
  threads: AtSign,
  reddit: MessageSquare,
  telegram: Send,
};

// Platform colors
const platformColors: Record<string, string> = {
  instagram: "#E1306C",
  youtube: "#FF0000",
  twitter: "#1DA1F2",
  facebook: "#1877F2",
  tiktok: "#000000",
  linkedin: "#0A66C2",
  pinterest: "#E60023",
  snapchat: "#FFFC00",
  whatsapp: "#25D366",
  threads: "#000000",
  reddit: "#FF4500",
  telegram: "#0088cc",
};

export interface PlatformProgress {
  connectionId: string;
  platform: string;
  username: string;
  status: 'waiting' | 'uploading' | 'publishing' | 'success' | 'error';
  progress: number; // 0-100
  message?: string;
}

interface PublishProgressBarsProps {
  platforms: PlatformProgress[];
  isVisible: boolean;
}

export function PublishProgressBars({ platforms, isVisible }: PublishProgressBarsProps) {
  if (!isVisible || platforms.length === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        exit={{ opacity: 0, height: 0 }}
        className="space-y-3 mt-4"
      >
        {platforms.map((platform) => (
          <PlatformProgressBar key={platform.connectionId} platform={platform} />
        ))}
      </motion.div>
    </AnimatePresence>
  );
}

function PlatformProgressBar({ platform }: { platform: PlatformProgress }) {
  const Icon = platformIcons[platform.platform] || MessageCircle;
  const color = platformColors[platform.platform] || "#666666";

  const getStatusIcon = () => {
    switch (platform.status) {
      case 'success':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'waiting':
      case 'uploading':
      case 'publishing':
        return <Loader2 className="w-5 h-5 animate-spin" style={{ color }} />;
      default:
        return null;
    }
  };

  const getStatusText = () => {
    switch (platform.status) {
      case 'waiting':
        return 'En attente...';
      case 'uploading':
        return 'Upload en cours...';
      case 'publishing':
        return 'Publication...';
      case 'success':
        return platform.message || 'Publié avec succès';
      case 'error':
        return platform.message || 'Échec de la publication';
      default:
        return '';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="rounded-lg p-3"
      style={{
        backgroundColor: 'var(--bg-secondary)',
        border: '1px solid var(--border-color)'
      }}
    >
      <div className="flex items-center gap-3">
        {/* Platform icon */}
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center"
          style={{ backgroundColor: `${color}20` }}
        >
          <Icon className="w-5 h-5" style={{ color }} />
        </div>

        {/* Platform info and progress */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>
                {platform.platform.charAt(0).toUpperCase() + platform.platform.slice(1)}
              </span>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                @{platform.username}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {platform.progress}%
              </span>
              {getStatusIcon()}
            </div>
          </div>

          {/* Progress bar */}
          <div
            className="h-2 rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--bg-tertiary)' }}
          >
            <motion.div
              className="h-full rounded-full"
              style={{
                backgroundColor: platform.status === 'error' ? '#ef4444' :
                                 platform.status === 'success' ? '#22c55e' : color
              }}
              initial={{ width: 0 }}
              animate={{ width: `${platform.progress}%` }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            />
          </div>

          {/* Status text */}
          <p className="text-xs mt-1" style={{
            color: platform.status === 'error' ? '#ef4444' :
                   platform.status === 'success' ? '#22c55e' : 'var(--text-secondary)'
          }}>
            {getStatusText()}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export default PublishProgressBars;

/**
 * Snapchat Creative Kit Share Button
 *
 * Uses Snapchat Creative Kit Web SDK to share content to Snapchat
 * Documentation: https://developers.snap.com/snap-kit/creative-kit/web
 *
 * NOTE: This opens Snapchat app with pre-filled content - user must confirm manually
 */

import { useEffect, useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import { Button } from './ui/button';

import { createModuleLogger } from '../utils/logger';

const log = createModuleLogger('SnapchatShareButton');

interface SnapchatShareButtonProps {
  shareUrl?: string;
  stickerUrl?: string;
  caption?: string;
  theme?: 'light' | 'dark';
  size?: 'small' | 'large';
  showText?: boolean;
  onShareStart?: () => void;
  onShareComplete?: () => void;
  className?: string;
  disabled?: boolean;
  customButton?: boolean;
}

// Snapchat App ID from environment
const SNAPCHAT_APP_ID = import.meta.env.VITE_SNAPCHAT_CLIENT_ID || 'a6ac5898-9f81-4f76-b90e-a920271ba7f4';

// Load Snapchat Creative Kit SDK
function loadSnapKitSDK(): Promise<void> {
  return new Promise((resolve, reject) => {
    // Check if already loaded
    if (document.getElementById('snapkit-creative-kit-sdk')) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.id = 'snapkit-creative-kit-sdk';
    script.src = 'https://sdk.snapkit.com/js/v1/create.js';
    script.async = true;

    script.onload = () => {
      log.debug('Creative Kit SDK loaded');
      resolve();
    };

    script.onerror = () => {
      log.error('Failed to load Creative Kit SDK');
      reject(new Error('Failed to load Snapchat SDK'));
    };

    const firstScript = document.getElementsByTagName('script')[0];
    if (firstScript?.parentNode) {
      firstScript.parentNode.insertBefore(script, firstScript);
    } else {
      document.head.appendChild(script);
    }
  });
}

// Set meta tags for Snapchat sharing
function setSnapchatMetaTags(options: {
  appId: string;
  stickerUrl?: string;
  title?: string;
  siteName?: string;
}) {
  const { appId, stickerUrl, title, siteName } = options;

  // Helper to set or create meta tag
  const setMeta = (property: string, content: string) => {
    let meta = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement;
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('property', property);
      document.head.appendChild(meta);
    }
    meta.content = content;
  };

  setMeta('snapchat:app_id', appId);
  if (stickerUrl) setMeta('snapchat:sticker', stickerUrl);
  if (title) setMeta('og:title', title);
  if (siteName) setMeta('og:site_name', siteName || 'BasiraPublishing');
}

export function SnapchatShareButton({
  shareUrl,
  stickerUrl,
  caption,
  theme = 'dark',
  size = 'large',
  showText = true,
  onShareStart,
  onShareComplete,
  className = '',
  disabled = false,
  customButton = true,
}: SnapchatShareButtonProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [sdkLoaded, setSdkLoaded] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  // Load SDK on mount
  useEffect(() => {
    loadSnapKitSDK()
      .then(() => {
        setSdkLoaded(true);

        // Set meta tags
        setSnapchatMetaTags({
          appId: SNAPCHAT_APP_ID,
          stickerUrl,
          title: caption || 'Shared from BasiraPublishing',
          siteName: 'BasiraPublishing',
        });

        // Initialize custom buttons if using custom button
        if (customButton && (window as any).snap?.creativekit) {
          const buttons = document.getElementsByClassName('snapchat-share-button');
          (window as any).snap.creativekit.initalizeShareButtons(buttons);
        }
      })
      .catch((err) => {
        log.error('SDK load error:', err);
      });
  }, [stickerUrl, caption, customButton]);

  // Update meta tags when props change
  useEffect(() => {
    if (sdkLoaded) {
      setSnapchatMetaTags({
        appId: SNAPCHAT_APP_ID,
        stickerUrl,
        title: caption || 'Shared from BasiraPublishing',
        siteName: 'BasiraPublishing',
      });
    }
  }, [stickerUrl, caption, sdkLoaded]);

  const handleCustomShare = () => {
    if (disabled || isSharing) return;

    setIsSharing(true);
    onShareStart?.();

    // The SDK handles the actual sharing
    // We just need to trigger the share button
    const shareButton = containerRef.current?.querySelector('.snapchat-share-button');
    if (shareButton) {
      (shareButton as HTMLElement).click();
    }

    // Simulate completion after a delay (actual completion is hard to track)
    setTimeout(() => {
      setIsSharing(false);
      onShareComplete?.();
    }, 2000);
  };

  // Custom styled button
  if (customButton) {
    return (
      <div ref={containerRef} className={className}>
        {/* Hidden native Snapchat button for SDK functionality */}
        <div
          className="snapchat-share-button hidden"
          data-share-url={shareUrl || window.location.href}
          data-theme={theme}
          data-size={size}
          data-text={showText ? undefined : 'false'}
        />

        {/* Our custom styled button */}
        <Button
          onClick={handleCustomShare}
          disabled={disabled || isSharing || !sdkLoaded}
          className="bg-[#FFFC00] hover:bg-[#FFE500] text-black font-medium"
          style={{ backgroundColor: '#FFFC00' }}
        >
          <Camera className="w-4 h-4 mr-2" />
          {isSharing ? 'Ouverture de Snapchat...' : 'Partager sur Snapchat'}
        </Button>
      </div>
    );
  }

  // Native Snapchat button
  return (
    <div ref={containerRef} className={className}>
      <div
        className="snapchat-creative-kit-share"
        data-share-url={shareUrl || window.location.href}
        data-theme={theme}
        data-size={size}
        data-text={showText ? undefined : 'false'}
      />
    </div>
  );
}

// Utility function to share programmatically (opens Snapchat)
export async function shareToSnapchat(options: {
  url?: string;
  imageUrl?: string;
  caption?: string;
}): Promise<{ success: boolean; message: string }> {
  const { url, imageUrl, caption } = options;

  try {
    // Load SDK if not loaded
    await loadSnapKitSDK();

    // Set meta tags
    setSnapchatMetaTags({
      appId: SNAPCHAT_APP_ID,
      stickerUrl: imageUrl,
      title: caption || 'Shared from BasiraPublishing',
      siteName: 'BasiraPublishing',
    });

    // Create a temporary share button and click it
    const tempDiv = document.createElement('div');
    tempDiv.className = 'snapchat-creative-kit-share';
    tempDiv.setAttribute('data-share-url', url || window.location.href);
    tempDiv.style.display = 'none';
    document.body.appendChild(tempDiv);

    // Wait for SDK to initialize the button
    await new Promise(resolve => setTimeout(resolve, 500));

    // Find and click the share button
    const shareButton = tempDiv.querySelector('button, a, [role="button"]');
    if (shareButton) {
      (shareButton as HTMLElement).click();
    }

    // Cleanup
    setTimeout(() => {
      document.body.removeChild(tempDiv);
    }, 1000);

    return {
      success: true,
      message: 'Ouverture de Snapchat pour partager...',
    };
  } catch (error) {
    log.error('Share error:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Erreur de partage Snapchat',
    };
  }
}

export default SnapchatShareButton;

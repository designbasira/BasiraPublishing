import { useEffect, useRef, useCallback } from 'react';
import { supabase } from '../lib/supabase';

interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
}

interface TelegramLoginButtonProps {
  botName: string;
  onAuth: (user: TelegramUser) => void;
  onError?: (error: string) => void;
  buttonSize?: 'large' | 'medium' | 'small';
  cornerRadius?: number;
  requestAccess?: 'write';
  showUserPic?: boolean;
  lang?: string;
  projectId?: string | null;
}

declare global {
  interface Window {
    TelegramLoginWidget: {
      dataOnauth: (user: TelegramUser) => void;
    };
  }
}

export function TelegramLoginButton({
  botName,
  onAuth,
  onError,
  buttonSize = 'large',
  cornerRadius = 8,
  requestAccess = 'write',
  showUserPic = true,
  lang = 'fr',
  projectId,
}: TelegramLoginButtonProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const handleTelegramAuth = useCallback(async (user: TelegramUser) => {
    console.log('[TelegramLoginButton] Auth received:', user);
    
    try {
      // Get current user
      const { data: { user: supabaseUser } } = await supabase.auth.getUser();
      
      if (!supabaseUser) {
        onError?.('Utilisateur non connecté');
        return;
      }

      const lastName = user.last_name || '';
      const username = user.username || 
        (user.first_name + ' ' + lastName).trim() || 
        'User ' + user.id;

      // Save to Supabase
      const { data: newAccount, error: insertError } = await supabase
        .from('social_connections')
        .insert({
          user_id: supabaseUser.id,
          platform: 'telegram',
          username: username,
          external_account_id: user.id.toString(),
          access_token: user.hash,
          connected: true,
          project_id: projectId || null,
          profile_data: {
            id: user.id,
            first_name: user.first_name,
            last_name: user.last_name,
            username: user.username,
            photo_url: user.photo_url,
            auth_date: user.auth_date
          },
          last_sync_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (insertError) {
        console.error('[TelegramLoginButton] Failed to save connection:', insertError);
        onError?.('Échec de la sauvegarde de la connexion');
        return;
      }

      console.log('[TelegramLoginButton] Connection saved:', newAccount?.id);
      onAuth(user);
    } catch (err: any) {
      console.error('[TelegramLoginButton] Error:', err);
      onError?.(err.message || 'Erreur lors de la connexion');
    }
  }, [onAuth, onError, projectId]);

  useEffect(() => {
    // Set up the callback function
    window.TelegramLoginWidget = {
      dataOnauth: handleTelegramAuth
    };

    // Create and inject the Telegram script
    const script = document.createElement('script');
    script.src = 'https://telegram.org/js/telegram-widget.js?22';
    script.setAttribute('data-telegram-login', botName);
    script.setAttribute('data-size', buttonSize);
    script.setAttribute('data-radius', cornerRadius.toString());
    script.setAttribute('data-request-access', requestAccess);
    script.setAttribute('data-userpic', showUserPic.toString());
    script.setAttribute('data-lang', lang);
    script.setAttribute('data-onauth', 'TelegramLoginWidget.dataOnauth(user)');
    script.async = true;

    if (containerRef.current) {
      containerRef.current.innerHTML = '';
      containerRef.current.appendChild(script);
    }

    return () => {
      // Cleanup
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
      }
    };
  }, [botName, buttonSize, cornerRadius, requestAccess, showUserPic, lang, handleTelegramAuth]);

  return <div ref={containerRef} className="telegram-login-container" />;
}

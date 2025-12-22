import { useEffect, useRef, useCallback, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Loader2, CheckCircle, AlertCircle, HelpCircle } from 'lucide-react';

import { createModuleLogger } from '../utils/logger';

const log = createModuleLogger('TelegramLoginButton');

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

type Step = 'login' | 'chat_id' | 'verifying' | 'success' | 'error';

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
  const [step, setStep] = useState<Step>('login');
  const [telegramUser, setTelegramUser] = useState<TelegramUser | null>(null);
  const [chatId, setChatId] = useState('');
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  // Step 1: Handle Telegram widget auth
  const handleTelegramAuth = useCallback(async (user: TelegramUser) => {
    log.debug('Auth received:', user);
    setTelegramUser(user);
    setStep('chat_id');
  }, []);

  // Step 2: Verify bot has admin rights and save connection
  const handleVerifyChatId = async () => {
    if (!chatId.trim()) {
      setVerifyError('Veuillez entrer un Chat ID ou @username');
      return;
    }

    if (!telegramUser) {
      setVerifyError('Erreur: données Telegram manquantes');
      return;
    }

    setIsVerifying(true);
    setVerifyError(null);
    setStep('verifying');

    try {
      // Call Edge Function to verify bot admin rights
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/telegram-verify-admin`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({
            chat_id: chatId.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        setVerifyError(result.error || 'Impossible de vérifier les droits du bot');
        setStep('chat_id');
        setIsVerifying(false);
        return;
      }

      // Bot is admin, save the connection
      const { data: { user: supabaseUser } } = await supabase.auth.getUser();

      if (!supabaseUser) {
        onError?.('Utilisateur non connecté');
        setStep('error');
        setIsVerifying(false);
        return;
      }

      const lastName = telegramUser.last_name || '';
      const username = telegramUser.username ||
        (telegramUser.first_name + ' ' + lastName).trim() ||
        'User ' + telegramUser.id;

      // Save to Supabase with chat_id in profile_data
      const { data: newAccount, error: insertError } = await supabase
        .from('social_connections')
        .insert({
          user_id: supabaseUser.id,
          platform: 'telegram',
          username: username,
          external_account_id: telegramUser.id.toString(),
          access_token: telegramUser.hash,
          connected: true,
          project_id: projectId || null,
          profile_data: {
            id: telegramUser.id,
            first_name: telegramUser.first_name,
            last_name: telegramUser.last_name,
            username: telegramUser.username,
            photo_url: telegramUser.photo_url,
            auth_date: telegramUser.auth_date,
            // Store chat_id and chat info for publishing
            chat_id: result.chat_id,
            chat_title: result.chat_title,
            chat_type: result.chat_type,
          },
          last_sync_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (insertError) {
        log.error('Failed to save connection:', insertError);
        setVerifyError('Échec de la sauvegarde de la connexion');
        setStep('error');
        setIsVerifying(false);
        return;
      }

      log.debug('Connection saved:', newAccount?.id);
      setStep('success');
      setIsVerifying(false);

      // Notify parent after short delay to show success state
      setTimeout(() => {
        onAuth(telegramUser);
      }, 1500);

    } catch (err: any) {
      log.error('Error:', err);
      setVerifyError(err.message || 'Erreur lors de la vérification');
      setStep('chat_id');
      setIsVerifying(false);
    }
  };

  useEffect(() => {
    if (step !== 'login') return;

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
  }, [botName, buttonSize, cornerRadius, requestAccess, showUserPic, lang, handleTelegramAuth, step]);

  // Step 1: Show Telegram Login Widget
  if (step === 'login') {
    return <div ref={containerRef} className="telegram-login-container" />;
  }

  // Step 2: Ask for Chat ID
  if (step === 'chat_id') {
    return (
      <div className="w-full space-y-4">
        <div className="flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: 'var(--bg-elevated)' }}>
          {telegramUser?.photo_url && (
            <img
              src={telegramUser.photo_url}
              alt={telegramUser.first_name}
              className="w-10 h-10 rounded-full"
            />
          )}
          <div>
            <p className="font-medium" style={{ color: 'var(--text-heading)' }}>
              {telegramUser?.first_name} {telegramUser?.last_name || ''}
            </p>
            {telegramUser?.username && (
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                @{telegramUser.username}
              </p>
            )}
          </div>
          <CheckCircle className="w-5 h-5 ml-auto text-green-500" />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium" style={{ color: 'var(--text-heading)' }}>
            Canal ou Groupe Telegram
          </label>
          <input
            type="text"
            value={chatId}
            onChange={(e) => setChatId(e.target.value)}
            placeholder="@moncanal ou -1001234567890"
            className="w-full px-4 py-3 rounded-lg text-sm"
            style={{
              backgroundColor: 'var(--bg-primary)',
              border: '1px solid var(--border-primary)',
              color: 'var(--text-primary)',
            }}
          />
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Entrez le @username du canal ou l'ID du groupe/canal
          </p>
        </div>

        {verifyError && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30">
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-500">{verifyError}</p>
          </div>
        )}

        <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--bg-elevated)', border: '1px solid var(--border-primary)' }}>
          <div className="flex items-start gap-2">
            <HelpCircle className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: 'var(--accent-primary)' }} />
            <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              <p className="font-medium mb-1" style={{ color: 'var(--text-heading)' }}>Comment configurer :</p>
              <ol className="list-decimal list-inside space-y-1">
                <li>Ajoutez <strong>@{botName}</strong> à votre canal/groupe</li>
                <li>Donnez-lui les droits <strong>Administrateur</strong> (publier des messages)</li>
                <li>Entrez le @username ou l'ID du canal ci-dessus</li>
              </ol>
            </div>
          </div>
        </div>

        <button
          onClick={handleVerifyChatId}
          disabled={!chatId.trim() || isVerifying}
          className="w-full py-3 px-4 rounded-lg font-medium transition-all disabled:opacity-50"
          style={{
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--bg-primary)',
          }}
        >
          {isVerifying ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Vérification...
            </span>
          ) : (
            'Vérifier et Connecter'
          )}
        </button>
      </div>
    );
  }

  // Step 3: Verifying
  if (step === 'verifying') {
    return (
      <div className="flex flex-col items-center justify-center py-8">
        <Loader2 className="w-8 h-8 animate-spin mb-4" style={{ color: 'var(--accent-primary)' }} />
        <p style={{ color: 'var(--text-secondary)' }}>Vérification des droits du bot...</p>
      </div>
    );
  }

  // Step 4: Success
  if (step === 'success') {
    return (
      <div className="flex flex-col items-center justify-center py-8">
        <CheckCircle className="w-12 h-12 text-green-500 mb-4" />
        <p className="font-medium" style={{ color: 'var(--text-heading)' }}>Connexion réussie!</p>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Le bot peut publier sur votre canal</p>
      </div>
    );
  }

  // Error state
  return (
    <div className="flex flex-col items-center justify-center py-8">
      <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
      <p className="font-medium" style={{ color: 'var(--text-heading)' }}>Erreur de connexion</p>
      <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>{verifyError}</p>
      <button
        onClick={() => {
          setStep('login');
          setTelegramUser(null);
          setChatId('');
          setVerifyError(null);
        }}
        className="px-4 py-2 rounded-lg text-sm"
        style={{
          backgroundColor: 'var(--accent-primary)',
          color: 'var(--bg-primary)',
        }}
      >
        Réessayer
      </button>
    </div>
  );
}

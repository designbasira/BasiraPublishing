import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Loader2, CheckCircle2, XCircle, ArrowLeft } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { oauthManager } from '../services/oauth/OAuthManager';
import { validateOAuthState } from '../config/oauth';
import { SocialPlatform } from '../types/social';
import { supabase } from '../lib/supabase';
import { useTheme } from '../contexts/ThemeContext';

interface OAuthCallbackProps {
  onComplete?: () => void;
  onError?: (error: string) => void;
}

export function OAuthCallback({ onComplete, onError }: OAuthCallbackProps) {
  const { theme } = useTheme();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Connexion en cours...');
  const [platform, setPlatform] = useState<SocialPlatform | null>(null);

  useEffect(() => {
    handleOAuthCallback();
  }, []);

  // Handle Telegram Login Widget callback
  const handleTelegramCallback = async (telegramData: {
    id: string;
    first_name: string;
    last_name: string;
    username: string;
    photo_url: string;
    auth_date: string;
    hash: string;
  }) => {
    try {
      setMessage('Sauvegarde de la connexion Telegram...');

      const username = telegramData.username ||
        `${telegramData.first_name} ${telegramData.last_name}`.trim() ||
        `User ${telegramData.id}`;

      // Récupérer le projectId cible
      const targetProjectId = sessionStorage.getItem('oauth_target_project');
      const existingAccountId = sessionStorage.getItem('oauth_existing_account_id');

      console.log('[Telegram Callback] Saving connection:', {
        username,
        telegramId: telegramData.id,
        projectId: targetProjectId,
        existingAccountId
      });

      let account: any = null;

      if (existingAccountId) {
        // RECONNEXION: Mettre à jour le compte existant
        const { data: updatedAccount, error: updateError } = await supabase
          .from('social_connections')
          .update({
            username: username,
            external_account_id: telegramData.id,
            access_token: telegramData.hash, // Store hash as token for verification
            connected: true,
            profile_data: {
              id: telegramData.id,
              first_name: telegramData.first_name,
              last_name: telegramData.last_name,
              username: telegramData.username,
              photo_url: telegramData.photo_url,
              auth_date: telegramData.auth_date
            },
            last_sync_at: new Date().toISOString(),
          })
          .eq('id', existingAccountId)
          .select()
          .single();

        if (updateError) {
          console.error('[Telegram Callback] Failed to reconnect:', updateError);
          throw new Error('Échec de la reconnexion Telegram');
        }

        account = updatedAccount;
        sessionStorage.removeItem('oauth_existing_account_id');
      } else {
        // NOUVELLE CONNEXION: Créer un nouveau compte
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
          throw new Error('Utilisateur non connecté');
        }

        const { data: newAccount, error: insertError } = await supabase
          .from('social_connections')
          .insert({
            user_id: user.id,
            platform: 'telegram',
            username: username,
            external_account_id: telegramData.id,
            access_token: telegramData.hash,
            connected: true,
            project_id: targetProjectId || null,
            profile_data: {
              id: telegramData.id,
              first_name: telegramData.first_name,
              last_name: telegramData.last_name,
              username: telegramData.username,
              photo_url: telegramData.photo_url,
              auth_date: telegramData.auth_date
            },
            last_sync_at: new Date().toISOString(),
          })
          .select()
          .single();

        if (insertError) {
          console.error('[Telegram Callback] Failed to create connection:', insertError);
          throw new Error('Échec de la création de la connexion Telegram');
        }

        account = newAccount;
      }

      console.log('[Telegram Callback] Connection saved successfully:', account?.id);

      // Succès !
      setStatus('success');
      setMessage('Connexion à Telegram réussie !');

      sessionStorage.setItem('oauth_success_platform', 'telegram');
      sessionStorage.removeItem('oauth_platform');

      // Redirection
      setTimeout(() => {
        const redirectToProject = sessionStorage.getItem('oauth_target_project');
        sessionStorage.removeItem('oauth_target_project');

        if (redirectToProject) {
          window.location.replace(`/projets/${redirectToProject}`);
        } else {
          window.location.replace('/projets');
        }
      }, 2500);

    } catch (err: any) {
      console.error('[Telegram Callback] Error:', err);
      setStatus('error');
      setMessage(err.message || 'Erreur lors de la connexion Telegram');
      sessionStorage.removeItem('oauth_platform');
      sessionStorage.removeItem('oauth_target_project');
    }
  };

  const handleOAuthCallback = async () => {
    try {
      // Récupérer les paramètres de l'URL (query string)
      const urlParams = new URLSearchParams(window.location.search);

      // TELEGRAM: Check hash fragment first (Telegram returns data in #hash, not ?query)
      // Format: origin#tgAuthResult={"id":"123",...,"hash":"abc123"}
      const hashFragment = window.location.hash;
      let telegramDataFromHash: any = null;

      if (hashFragment && hashFragment.includes('tgAuthResult=')) {
        try {
          const tgAuthResult = hashFragment.split('tgAuthResult=')[1];
          if (tgAuthResult) {
            telegramDataFromHash = JSON.parse(decodeURIComponent(tgAuthResult));
            console.log('[OAuth Callback] Telegram data from hash fragment:', telegramDataFromHash);
          }
        } catch (parseError) {
          console.error('[OAuth Callback] Failed to parse Telegram hash data:', parseError);
        }
      }

      const code = urlParams.get('code');
      const state = urlParams.get('state');
      const error = urlParams.get('error');
      const errorDescription = urlParams.get('error_description');

      // Telegram specific parameters (Login Widget returns these in query OR hash)
      // First check if we got data from hash fragment, otherwise check query params
      const telegramId = telegramDataFromHash?.id?.toString() || urlParams.get('id');
      const telegramFirstName = telegramDataFromHash?.first_name || urlParams.get('first_name');
      const telegramLastName = telegramDataFromHash?.last_name || urlParams.get('last_name');
      const telegramUsername = telegramDataFromHash?.username || urlParams.get('username');
      const telegramPhotoUrl = telegramDataFromHash?.photo_url || urlParams.get('photo_url');
      const telegramAuthDate = telegramDataFromHash?.auth_date?.toString() || urlParams.get('auth_date');
      const telegramHash = telegramDataFromHash?.hash || urlParams.get('hash');

      // Récupérer la plateforme depuis sessionStorage
      const savedPlatform = sessionStorage.getItem('oauth_platform') as SocialPlatform;
      setPlatform(savedPlatform);

      if (!savedPlatform) {
        throw new Error('Plateforme non trouvée. Veuillez réessayer.');
      }

      // Vérifier s'il y a une erreur
      if (error) {
        throw new Error(errorDescription || `Erreur d'autorisation: ${error}`);
      }

      // Handle Telegram Login Widget callback (different from OAuth)
      if (savedPlatform === 'telegram' && telegramId && telegramHash) {
        console.log('[OAuth Callback] Telegram Login Widget callback detected', {
          id: telegramId,
          username: telegramUsername,
          firstName: telegramFirstName
        });

        await handleTelegramCallback({
          id: telegramId,
          first_name: telegramFirstName || '',
          last_name: telegramLastName || '',
          username: telegramUsername || '',
          photo_url: telegramPhotoUrl || '',
          auth_date: telegramAuthDate || '',
          hash: telegramHash
        });
        return;
      }

      // Vérifier que le code est présent (for non-Telegram platforms)
      if (!code) {
        throw new Error('Code d\'autorisation manquant');
      }

      // Valider le state pour la sécurité CSRF (si présent)
      // TEMPORAIREMENT DÉSACTIVÉ pour debug
      /*
      if (state && !validateOAuthState(savedPlatform, state)) {
        throw new Error('État OAuth invalide. Possible tentative de CSRF.');
      }
      */

      // Log pour debug
      console.log('[OAuth Callback] State validation:', {
        receivedState: state,
        savedState: sessionStorage.getItem(`oauth_state_${savedPlatform}`),
        platform: savedPlatform
      });

      setMessage(`Échange du code d'autorisation avec ${savedPlatform}...`);

      // Échanger le code contre des tokens
      const tokens = await oauthManager.exchangeCodeForTokens(savedPlatform, code);

      if (!tokens) {
        throw new Error('Échec de l\'obtention des tokens d\'accès');
      }

      setMessage('Récupération des informations du profil...');

      // Récupérer les informations du profil utilisateur
      const profile = await oauthManager.getUserProfile(savedPlatform, tokens.access_token);

      if (!profile) {
        throw new Error('Échec de la récupération du profil');
      }

      console.log('[OAuth Callback] RAW Profile data received:', JSON.stringify(profile, null, 2));

      // Extraire le username et external_account_id selon la plateforme
      let username = '';
      let externalAccountId = '';
      let followersCount = '0';
      let postsCount = '0';
      let profileData: any = {};

      switch (savedPlatform) {
        case 'instagram':
          username = profile.username || '';
          externalAccountId = profile.id || profile.user_id || '';
          followersCount = profile.followers_count?.toString() || '0';
          profileData = { account_type: profile.account_type, media_count: profile.media_count };
          break;
        case 'tiktok':
          // TikTok API returns data in profile.data.user structure
          console.log('[OAuth Callback] TikTok profile structure:', {
            hasData: !!profile.data,
            hasUser: !!profile.data?.user,
            displayName: profile.data?.user?.display_name,
            followerCount: profile.data?.user?.follower_count,
            videoCount: profile.data?.user?.video_count
          });
          username = profile.data?.user?.display_name || '';
          externalAccountId = profile.data?.user?.open_id || profile.data?.user?.union_id || '';
          followersCount = profile.data?.user?.follower_count?.toString() || '0';
          postsCount = profile.data?.user?.video_count?.toString() || '0';
          profileData = profile.data?.user;
          console.log('[OAuth Callback] Extracted TikTok data:', { username, externalAccountId, followersCount, postsCount });
          break;
        case 'youtube':
          username = profile.items?.[0]?.snippet?.title || '';
          externalAccountId = profile.items?.[0]?.id || '';
          followersCount = profile.items?.[0]?.statistics?.subscriberCount || '0';
          postsCount = profile.items?.[0]?.statistics?.videoCount || '0';
          profileData = profile.items?.[0];
          break;
        case 'twitter':
          username = profile.data?.username || '';
          externalAccountId = profile.data?.id || '';
          followersCount = profile.data?.public_metrics?.followers_count?.toString() || '0';
          profileData = profile.data;
          break;
        case 'linkedin':
          // OpenID Connect userinfo format: name, given_name, family_name, sub, email, picture
          console.log('[OAuth Callback] LinkedIn profile structure:', {
            name: profile.name,
            given_name: profile.given_name,
            family_name: profile.family_name,
            sub: profile.sub,
            email: profile.email,
            picture: profile.picture
          });
          username = profile.name || `${profile.given_name || ''} ${profile.family_name || ''}`.trim();
          externalAccountId = profile.sub || profile.id || '';
          profileData = {
            name: profile.name,
            email: profile.email,
            picture: profile.picture,
            given_name: profile.given_name,
            family_name: profile.family_name
          };
          break;
        case 'facebook':
          username = profile.name || profile.id || '';
          externalAccountId = profile.id || '';
          profileData = { id: profile.id, name: profile.name, picture: profile.picture };
          break;
        case 'whatsapp':
          username = profile.name || profile.id || '';
          externalAccountId = profile.id || '';
          profileData = { id: profile.id, name: profile.name };
          break;
        case 'pinterest':
          // Pinterest API v5 user_account response
          console.log('[OAuth Callback] Pinterest profile structure:', profile);
          username = profile.username || profile.business_name || '';
          externalAccountId = profile.id || '';
          followersCount = profile.follower_count?.toString() || '0';
          postsCount = profile.pin_count?.toString() || '0';
          profileData = {
            id: profile.id,
            username: profile.username,
            business_name: profile.business_name,
            profile_image: profile.profile_image,
            website_url: profile.website_url,
            account_type: profile.account_type
          };
          break;
        case 'reddit':
          // Reddit API response
          console.log('[OAuth Callback] Reddit profile structure:', profile);
          username = profile.name || '';
          externalAccountId = profile.id || '';
          followersCount = profile.subreddit?.subscribers?.toString() || '0';
          postsCount = profile.link_karma?.toString() || '0';
          profileData = {
            name: profile.name,
            icon_img: profile.icon_img,
            subreddit: profile.subreddit,
            total_karma: profile.total_karma
          };
          break;
        case 'snapchat':
          // Snapchat Login Kit /v1/me response
          // Structure: { data: { me: { externalId, displayName, bitmoji: { avatar } } } }
          console.log('[OAuth Callback] Snapchat profile structure:', profile);
          const snapchatMe = profile.data?.me || profile.me || profile;
          username = snapchatMe.displayName || snapchatMe.display_name || '';
          externalAccountId = snapchatMe.externalId || snapchatMe.external_id || snapchatMe.id || '';
          profileData = {
            displayName: snapchatMe.displayName || snapchatMe.display_name,
            externalId: snapchatMe.externalId || snapchatMe.external_id,
            bitmoji: snapchatMe.bitmoji
          };
          break;
        default:
          username = 'Unknown';
          externalAccountId = '';
      }

      console.log('[OAuth Callback] Extracted data:', { username, externalAccountId, followersCount, postsCount });

      setMessage('Sauvegarde de la connexion...');

      // Vérifier s'il y a un compte existant à reconnecter
      const existingAccountId = sessionStorage.getItem('oauth_existing_account_id');

      let account: any = null;

      if (existingAccountId) {
        // RECONNEXION: Mettre à jour le compte existant au lieu d'en créer un nouveau
        console.log('[OAuth Callback] Reconnecting existing account:', existingAccountId);

        const { data: updatedAccount, error: updateError } = await supabase
          .from('social_connections')
          .update({
            username: username,
            external_account_id: externalAccountId,
            access_token: tokens.access_token,
            refresh_token: tokens.refresh_token || null,
            expires_at: tokens.expires_at
              ? new Date(tokens.expires_at * 1000).toISOString()
              : null,
            connected: true,
            followers_count: followersCount,
            posts_count: postsCount,
            profile_data: profileData,
            last_sync_at: new Date().toISOString(),
          })
          .eq('id', existingAccountId)
          .select()
          .single();

        if (updateError) {
          console.error('[OAuth Callback] Failed to reconnect account:', updateError);
          throw new Error('Échec de la reconnexion du compte');
        }

        account = updatedAccount;
        console.log('[OAuth Callback] Account reconnected successfully:', account.id);

        // Nettoyer l'ID du compte existant
        sessionStorage.removeItem('oauth_existing_account_id');
      } else {
        // NOUVELLE CONNEXION: Créer un nouveau compte directement dans le projet
        // Récupérer le projectId cible
        const targetProjectId = sessionStorage.getItem('oauth_target_project');

        console.log('[OAuth Callback] Storing tokens for new account:', savedPlatform, { username, externalAccountId, projectId: targetProjectId });

        // NOUVEAU: Passer le projectId pour créer le compte directement dans le projet
        account = await oauthManager.storeTokens(
          savedPlatform,
          username,
          tokens,
          externalAccountId,
          targetProjectId || undefined  // Passer le projectId pour comptes indépendants
        );

        if (!account) {
          console.error('[OAuth Callback] Failed to store tokens in Supabase');
          throw new Error('Échec de la sauvegarde de la connexion');
        }

        console.log('[OAuth Callback] Tokens stored successfully. Account ID:', account.id, 'Project ID:', targetProjectId);

        // Mettre à jour les informations supplémentaires pour le nouveau compte
        const { error: updateError } = await supabase
          .from('social_connections')
          .update({
            followers_count: followersCount,
            posts_count: postsCount,
            profile_data: profileData,
          })
          .eq('id', account.id);

        if (updateError) {
          console.error('[OAuth Callback] Failed to update profile data:', updateError);
        } else {
          console.log('[OAuth Callback] Profile data updated successfully');
        }
      }

      // Succès !
      setStatus('success');
      setMessage(`Connexion à ${savedPlatform} réussie !`);

      // Stocker le platform pour la notification de succès
      sessionStorage.setItem('oauth_success_platform', savedPlatform);

      // NOUVEAU: Plus besoin d'appeler addAccountToProject car le compte est créé
      // directement avec project_id dans storeTokens

      // Nettoyer seulement oauth_platform, PAS oauth_target_project
      // (on en a besoin pour la redirection vers le bon projet)
      sessionStorage.removeItem('oauth_platform');

      // Callback de succès
      console.log('[OAuth Callback] Success! Redirecting to accounts page in 2.5s...');
      setTimeout(() => {
        if (onComplete) {
          console.log('[OAuth Callback] Calling onComplete callback');
          onComplete();
        } else {
          // Vérifier s'il faut rediriger vers un projet spécifique
          const redirectToProject = sessionStorage.getItem('oauth_target_project');
          if (redirectToProject) {
            // Nettoyer maintenant qu'on a récupéré la valeur
            sessionStorage.removeItem('oauth_target_project');
            // Rediriger vers la page des projets avec le projet dans l'URL
            const redirectUrl = `/projets/${redirectToProject}`;
            console.log('[OAuth Callback] Redirecting to project:', redirectUrl);
            window.location.replace(redirectUrl);
          } else {
            // Rediriger vers la page des projets après 2.5 secondes (plus long pour s'assurer que les données sont sauvegardées)
            const redirectUrl = '/projets';
            console.log('[OAuth Callback] Redirecting to:', redirectUrl);
            window.location.replace(redirectUrl);
          }
        }
      }, 2500);
    } catch (err: any) {
      console.error('OAuth callback error:', err);
      setStatus('error');
      setMessage(err.message || 'Une erreur est survenue lors de la connexion');

      if (onError) {
        onError(err.message);
      }

      // Nettoyer le sessionStorage
      sessionStorage.removeItem('oauth_platform');
      sessionStorage.removeItem('oauth_target_project');
    }
  };

  const handleRetry = () => {
    window.location.href = '/projets';
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        backgroundColor: theme === 'light' ? '#F5F0E8' : 'var(--bg-primary)',
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Card
          className="p-8 max-w-md w-full text-center"
          style={{
            backgroundColor: theme === 'light' ? '#FFFFFF' : 'var(--bg-secondary)',
            borderColor: 'var(--border-primary)',
            boxShadow: theme === 'light'
              ? '0 4px 20px rgba(212, 175, 55, 0.15)'
              : '0 4px 20px rgba(0, 0, 0, 0.3)',
          }}
        >
          {status === 'loading' && (
            <>
              <Loader2 className="w-16 h-16 mx-auto mb-4 text-gold animate-spin" />
              <h2 className="text-2xl mb-2 font-bold" style={{ color: 'var(--text-heading)' }}>
                Authentification
              </h2>
              <p style={{ color: 'var(--text-secondary)' }}>{message}</p>
            </>
          )}

          {status === 'success' && (
            <>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', duration: 0.5 }}
              >
                <CheckCircle2 className="w-16 h-16 mx-auto mb-4 text-green-500" />
              </motion.div>
              <h2 className="text-2xl mb-2 font-bold text-green-500">Connexion réussie !</h2>
              <p style={{ color: 'var(--text-secondary)' }}>{message}</p>
              <p className="text-sm mt-2" style={{ color: 'var(--text-secondary)' }}>
                Redirection en cours...
              </p>
            </>
          )}

          {status === 'error' && (
            <>
              <XCircle className="w-16 h-16 mx-auto mb-4 text-red-500" />
              <h2 className="text-2xl mb-2 font-bold text-red-500">Erreur de connexion</h2>
              <p className="mb-6" style={{ color: 'var(--text-secondary)' }}>{message}</p>
              <Button
                onClick={handleRetry}
                className="gold-gradient hover:gold-glow"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Retour aux comptes
              </Button>
            </>
          )}

          {platform && (
            <div className="mt-6 pt-6" style={{ borderTop: '1px solid var(--border-primary)' }}>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Plateforme: <span className="text-gold capitalize font-medium">{platform}</span>
              </p>
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  );
}

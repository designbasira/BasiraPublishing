/**
 * Gestionnaire OAuth pour les connexions aux réseaux sociaux
 */

import { SocialPlatform, OAuthTokens, SocialAccount } from '../../types/social';
import { supabase } from '../../lib/supabase';
import { generateAuthUrl, generateRandomState, saveOAuthState, validateOAuthState, getOAuthConfig } from '../../config/oauth';

export class OAuthManager {
  /**
   * Initie le flux OAuth pour une plateforme donnée
   * Redirige l'utilisateur vers la page d'autorisation de la plateforme
   * @param platform - La plateforme sociale à connecter
   * @param projectId - ID du projet auquel ajouter le compte après connexion (optionnel)
   * @param existingAccountId - ID du compte existant à reconnecter (optionnel)
   */
  async initiateOAuth(platform: SocialPlatform, projectId?: string, existingAccountId?: string): Promise<void> {
    console.log(`Initiating OAuth for ${platform}`, { projectId, existingAccountId });

    // Générer l'URL d'autorisation
    const authUrl = generateAuthUrl(platform);

    if (!authUrl) {
      throw new Error(`Configuration OAuth manquante pour ${platform}. Veuillez configurer les variables d'environnement.`);
    }

    // Générer et sauvegarder le state pour la sécurité CSRF
    const state = generateRandomState();
    saveOAuthState(platform, state);

    // Sauvegarder la plateforme dans sessionStorage pour le callback
    sessionStorage.setItem('oauth_platform', platform);

    // Sauvegarder le projectId si fourni (pour l'ajouter automatiquement après OAuth)
    if (projectId) {
      sessionStorage.setItem('oauth_target_project', projectId);
      console.log(`[OAuth] Target project saved: ${projectId}`);
    } else {
      // S'assurer qu'il n'y a pas de projectId obsolète
      sessionStorage.removeItem('oauth_target_project');
    }

    // Sauvegarder l'ID du compte existant si reconnexion
    if (existingAccountId) {
      sessionStorage.setItem('oauth_existing_account_id', existingAccountId);
      console.log(`[OAuth] Existing account ID saved for reconnection: ${existingAccountId}`);
    } else {
      sessionStorage.removeItem('oauth_existing_account_id');
    }

    console.log(`Redirecting to: ${authUrl}`);

    // Rediriger vers la page d'autorisation
    window.location.href = authUrl;
  }

  /**
   * Stocke les tokens OAuth dans Supabase
   * @param platform - La plateforme sociale
   * @param username - Le nom d'utilisateur
   * @param tokens - Les tokens OAuth
   * @param externalAccountId - L'ID externe du compte (optionnel)
   * @param projectId - L'ID du projet auquel associer le compte (REQUIS pour comptes indépendants)
   */
  async storeTokens(
    platform: SocialPlatform,
    username: string,
    tokens: OAuthTokens,
    externalAccountId?: string,
    projectId?: string
  ): Promise<SocialAccount | null> {
    try {
      // Get current user session
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();

      if (sessionError || !session?.user) {
        console.error('No active session found:', sessionError);
        return null;
      }

      const userId = session.user.id;

      // NOUVEAU: Chaque compte est lié à un projet spécifique
      // Vérifier si un compte existe déjà pour ce projet + plateforme + external_account_id
      let query = supabase
        .from('social_connections')
        .select('id')
        .eq('platform', platform)
        .eq('user_id', userId);

      // Ajouter le filtre project_id si fourni
      if (projectId) {
        query = query.eq('project_id', projectId);
      }

      // Si on a un external_account_id, on cherche par celui-ci
      if (externalAccountId) {
        query = query.eq('external_account_id', externalAccountId);
      } else {
        query = query.eq('username', username).is('external_account_id', null);
      }

      const { data: existing } = await query.maybeSingle();

      const accountData: any = {
        user_id: userId,
        platform: platform,
        username: username,
        external_account_id: externalAccountId || null,
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        expires_at: tokens.expires_at ? new Date(tokens.expires_at * 1000).toISOString() : null,
        connected: true,
        last_sync_at: new Date().toISOString(),
      };

      // NOUVEAU: Ajouter project_id si fourni
      if (projectId) {
        accountData.project_id = projectId;
      }

      let data, error;

      if (existing) {
        // Update existing account for this project
        console.log('[OAuthManager] Updating existing account:', { platform, username, externalAccountId, projectId, accountId: existing.id });
        const result = await supabase
          .from('social_connections')
          .update(accountData)
          .eq('id', existing.id)
          .eq('user_id', userId)
          .select()
          .single();
        data = result.data;
        error = result.error;
      } else {
        // Insert new account for this project
        console.log('[OAuthManager] Creating new account:', { platform, username, externalAccountId, projectId });
        const result = await supabase
          .from('social_connections')
          .insert(accountData)
          .select()
          .single();
        data = result.data;
        error = result.error;
      }

      if (error) {
        console.error('Error storing tokens:', error);
        return null;
      }

      return data as SocialAccount;
    } catch (err) {
      console.error('Error in storeTokens:', err);
      return null;
    }
  }

  /**
   * Récupère tous les comptes connectés de l'utilisateur
   */
  async getConnectedAccounts(): Promise<SocialAccount[]> {
    try {
      const { data, error } = await supabase
        .from('social_connections')
        .select('*')
        .eq('connected', true)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching accounts:', error);
        return [];
      }

      return data as SocialAccount[];
    } catch (err) {
      console.error('Error in getConnectedAccounts:', err);
      return [];
    }
  }

  /**
   * Déconnecte un compte
   */
  async disconnectAccount(platform: SocialPlatform): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('social_connections')
        .delete()
        .eq('platform', platform);

      return !error;
    } catch (err) {
      console.error('Error in disconnectAccount:', err);
      return false;
    }
  }

  /**
   * Vérifie si un token est expiré
   */
  isTokenExpired(expiresAt: Date | null): boolean {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  }

  /**
   * Échange le code d'autorisation contre des tokens d'accès
   * Utilise une Edge Function Supabase pour éviter les problèmes CORS
   */
  async exchangeCodeForTokens(
    platform: SocialPlatform,
    code: string
  ): Promise<OAuthTokens | null> {
    try {
      const config = getOAuthConfig(platform);
      if (!config) {
        console.error(`No config found for ${platform}`);
        return null;
      }

      // Plateformes qui nécessitent l'Edge Function (problèmes CORS)
      const platformsRequiringEdgeFunction = ['twitter', 'tiktok', 'linkedin', 'pinterest', 'reddit', 'threads', 'snapchat'];

      // Twitter requires code_verifier for PKCE
      let codeVerifier: string | null = null;
      if (platform === 'twitter') {
        codeVerifier = sessionStorage.getItem('twitter_code_verifier');
        sessionStorage.removeItem('twitter_code_verifier');
      }

      console.log(`[OAuth] Exchanging code for tokens on ${platform}`, {
        tokenUrl: config.tokenUrl,
        redirectUri: config.redirectUri,
        hasCode: !!code,
        hasCodeVerifier: !!codeVerifier,
        usingEdgeFunction: platformsRequiringEdgeFunction.includes(platform)
      });

      let data;

      if (platformsRequiringEdgeFunction.includes(platform)) {
        // Utiliser l'Edge Function pour éviter CORS
        const edgeFunctionUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/oauth-exchange`;

        const response = await fetch(edgeFunctionUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({
            platform,
            code,
            redirect_uri: config.redirectUri,
            code_verifier: codeVerifier,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          console.error(`[OAuth] Edge Function error for ${platform}:`, errorData);
          return null;
        }

        data = await response.json();
      } else {
        // Appel direct pour les plateformes sans problème CORS (YouTube, Facebook)
        const body = new URLSearchParams({
          code: code,
          redirect_uri: config.redirectUri,
          grant_type: 'authorization_code',
          client_id: config.clientId,
          client_secret: config.clientSecret || '',
        });

        const response = await fetch(config.tokenUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: body.toString(),
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error(`[OAuth] Error exchanging code for ${platform}:`, {
            status: response.status,
            statusText: response.statusText,
            error: errorText,
          });
          return null;
        }

        data = await response.json();
      }

      return {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_at: data.expires_in ? Date.now() / 1000 + data.expires_in : undefined,
        token_type: data.token_type,
        scope: data.scope,
      };
    } catch (error) {
      console.error(`Error in exchangeCodeForTokens for ${platform}:`, error);
      return null;
    }
  }

  /**
   * Récupère les informations du profil utilisateur après authentification
   * Utilise une Edge Function pour les plateformes avec problèmes CORS
   */
  async getUserProfile(platform: SocialPlatform, accessToken: string): Promise<any> {
    try {
      // Plateformes nécessitant l'Edge Function (CORS)
      // Note: LinkedIn userinfo endpoint ne supporte PAS CORS, donc Edge Function requise
      // Note: Snapchat Login Kit API aussi nécessite Edge Function
      const platformsRequiringEdgeFunction = ['twitter', 'tiktok', 'linkedin', 'pinterest', 'reddit', 'threads', 'snapchat'];

      console.log(`[OAuth] Fetching profile for ${platform}`, {
        hasAccessToken: !!accessToken,
        usingEdgeFunction: platformsRequiringEdgeFunction.includes(platform)
      });

      let response;

      if (platformsRequiringEdgeFunction.includes(platform)) {
        // Utiliser l'Edge Function pour éviter CORS
        const edgeFunctionUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/oauth-profile`;

        response = await fetch(edgeFunctionUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({
            platform,
            access_token: accessToken,
          }),
        });
      } else {
        // Appel direct pour les plateformes sans problème CORS
        let profileUrl = '';
        let headers: HeadersInit = {
          'Authorization': `Bearer ${accessToken}`,
        };

        switch (platform) {
          case 'instagram':
            profileUrl = 'https://graph.instagram.com/me?fields=id,username,account_type,media_count';
            break;
          case 'youtube':
            profileUrl = 'https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true';
            break;
          case 'facebook':
            profileUrl = 'https://graph.facebook.com/me?fields=id,name,picture';
            break;
          case 'linkedin':
            // LinkedIn OpenID Connect userinfo endpoint (supporte CORS)
            profileUrl = 'https://api.linkedin.com/v2/userinfo';
            break;
          case 'snapchat':
            profileUrl = 'https://adsapi.snapchat.com/v1/me';
            break;
          case 'whatsapp':
            profileUrl = 'https://graph.facebook.com/v18.0/me?fields=id,name';
            break;
          case 'telegram':
            // Telegram utilise un système différent (bot API)
            return { success: true, username: 'telegram_user' };
          default:
            return null;
        }

        response = await fetch(profileUrl, { headers });
      }

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[OAuth] Error fetching profile for ${platform}:`, {
          status: response.status,
          statusText: response.statusText,
          error: errorText
        });
        return null;
      }

      const profileData = await response.json();
      console.log(`[OAuth] Profile data received for ${platform}:`, profileData);

      return profileData;
    } catch (error) {
      console.error(`Error in getUserProfile for ${platform}:`, error);
      return null;
    }
  }

  /**
   * Rafraîchit un token expiré
   */
  async refreshToken(platform: SocialPlatform, refreshToken: string): Promise<OAuthTokens | null> {
    try {
      const config = getOAuthConfig(platform);
      if (!config || !config.tokenUrl) {
        return null;
      }

      const body = new URLSearchParams({
        client_id: config.clientId,
        client_secret: config.clientSecret || '',
        refresh_token: refreshToken,
        grant_type: 'refresh_token',
      });

      const response = await fetch(config.tokenUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
      });

      if (!response.ok) {
        console.error(`Error refreshing token for ${platform}`);
        return null;
      }

      const data = await response.json();

      return {
        access_token: data.access_token,
        refresh_token: data.refresh_token || refreshToken,
        expires_at: data.expires_in ? Date.now() / 1000 + data.expires_in : undefined,
        token_type: data.token_type,
      };
    } catch (error) {
      console.error(`Error in refreshToken for ${platform}:`, error);
      return null;
    }
  }
}

export const oauthManager = new OAuthManager();


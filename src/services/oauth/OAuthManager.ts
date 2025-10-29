/**
 * Gestionnaire OAuth pour les connexions aux réseaux sociaux
 */

import { SocialPlatform, OAuthTokens, SocialAccount } from '../../types/social';
import { supabase } from '../../lib/supabase';

export class OAuthManager {
  /**
   * Initie le flux OAuth pour une plateforme donnée
   */
  async initiateOAuth(platform: SocialPlatform): Promise<string> {
    // TODO: Implémenter selon la plateforme
    // Pour Instagram par exemple: redirect vers Instagram OAuth
    // Pour l'instant, on retourne juste un message
    console.log(`Initiating OAuth for ${platform}`);
    
    // Les URLs OAuth varient selon la plateforme
    const oauthUrls = {
      instagram: 'https://api.instagram.com/oauth/authorize',
      tiktok: 'https://www.tiktok.com/auth/authorize',
      youtube: 'https://accounts.google.com/o/oauth2/auth',
      twitter: 'https://twitter.com/i/oauth2/authorize',
      linkedin: 'https://www.linkedin.com/oauth/v2/authorization',
      telegram: 'https://oauth.telegram.org/auth'
    };

    // Retourner l'URL de redirection
    return oauthUrls[platform];
  }

  /**
   * Stocke les tokens OAuth dans Supabase
   */
  async storeTokens(
    platform: SocialPlatform,
    username: string,
    tokens: OAuthTokens
  ): Promise<SocialAccount | null> {
    try {
      const { data, error } = await supabase
        .from('social_connections')
        .upsert({
          platform: platform,
          username: username,
          access_token: tokens.access_token, // TODO: Chiffrer avant stockage
          refresh_token: tokens.refresh_token,
          expires_at: tokens.expires_at ? new Date(tokens.expires_at * 1000).toISOString() : null,
          connected: true,
          last_sync_at: new Date().toISOString(),
        }, {
          onConflict: 'platform',
        })
        .select()
        .single();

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
   * Rafraîchit un token expiré (à implémenter selon la plateforme)
   */
  async refreshToken(platform: SocialPlatform, refreshToken: string): Promise<OAuthTokens | null> {
    // TODO: Implémenter la logique de refresh selon chaque API
    console.log(`Refreshing token for ${platform}`);
    return null;
  }
}

export const oauthManager = new OAuthManager();


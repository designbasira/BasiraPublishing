/**
 * Service de publication Telegram
 * Permet d'envoyer des messages via Telegram Bot API
 * NOTE: Nécessite un bot Telegram configuré
 */

import { logger } from '../../utils/logger';

export interface TelegramMessageContent {
  text: string;
  parseMode?: 'HTML' | 'Markdown' | 'MarkdownV2';
  photoUrl?: string;
  videoUrl?: string;
  documentUrl?: string;
  caption?: string;
  disableNotification?: boolean;
  protectContent?: boolean;
  replyToMessageId?: number;
  buttons?: Array<{
    text: string;
    url?: string;
    callbackData?: string;
  }>;
}

export interface PublishResult {
  success: boolean;
  messageId?: number;
  error?: string;
}

export interface TelegramChat {
  id: number;
  type: 'private' | 'group' | 'supergroup' | 'channel';
  title?: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  memberCount?: number;
}

/**
 * Service de publication Telegram
 */
export class TelegramPublisher {
  private readonly baseUrl = 'https://api.telegram.org';

  /**
   * Construit l'URL de l'API Bot
   */
  private getBotUrl(botToken: string, method: string): string {
    return `${this.baseUrl}/bot${botToken}/${method}`;
  }

  /**
   * Récupère les informations du bot
   */
  async getBotInfo(botToken: string): Promise<{
    id: number;
    username: string;
    firstName: string;
    canJoinGroups: boolean;
    canReadAllGroupMessages: boolean;
  }> {
    try {
      logger.info('Fetching Telegram bot info');

      const response = await fetch(this.getBotUrl(botToken, 'getMe'));

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.description || 'Impossible de récupérer les infos du bot');
      }

      const data = await response.json();

      if (!data.ok) {
        throw new Error(data.description || 'Erreur API Telegram');
      }

      return {
        id: data.result.id,
        username: data.result.username,
        firstName: data.result.first_name,
        canJoinGroups: data.result.can_join_groups,
        canReadAllGroupMessages: data.result.can_read_all_group_messages,
      };
    } catch (error) {
      logger.error('Error fetching bot info', error);
      throw error;
    }
  }

  /**
   * Récupère les informations d'un chat
   */
  async getChat(botToken: string, chatId: string | number): Promise<TelegramChat> {
    try {
      const response = await fetch(
        this.getBotUrl(botToken, `getChat?chat_id=${chatId}`)
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.description || 'Impossible de récupérer le chat');
      }

      const data = await response.json();

      if (!data.ok) {
        throw new Error(data.description || 'Erreur API Telegram');
      }

      return {
        id: data.result.id,
        type: data.result.type,
        title: data.result.title,
        username: data.result.username,
        firstName: data.result.first_name,
        lastName: data.result.last_name,
      };
    } catch (error) {
      logger.error('Error fetching chat info', error);
      throw error;
    }
  }

  /**
   * Envoie un message texte
   */
  async sendMessage(
    botToken: string,
    chatId: string | number,
    content: TelegramMessageContent
  ): Promise<PublishResult> {
    try {
      logger.info('Sending Telegram message', { chatId });

      // Déterminer le type de message
      if (content.photoUrl) {
        return await this.sendPhoto(botToken, chatId, content);
      } else if (content.videoUrl) {
        return await this.sendVideo(botToken, chatId, content);
      } else if (content.documentUrl) {
        return await this.sendDocument(botToken, chatId, content);
      }

      // Message texte simple
      const body: Record<string, any> = {
        chat_id: chatId,
        text: content.text,
      };

      if (content.parseMode) {
        body.parse_mode = content.parseMode;
      }

      if (content.disableNotification) {
        body.disable_notification = true;
      }

      if (content.protectContent) {
        body.protect_content = true;
      }

      if (content.replyToMessageId) {
        body.reply_to_message_id = content.replyToMessageId;
      }

      if (content.buttons && content.buttons.length > 0) {
        body.reply_markup = {
          inline_keyboard: [
            content.buttons.map((btn) => ({
              text: btn.text,
              url: btn.url,
              callback_data: btn.callbackData,
            })),
          ],
        };
      }

      const response = await fetch(this.getBotUrl(botToken, 'sendMessage'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.description || 'Échec de l\'envoi');
      }

      const data = await response.json();

      if (!data.ok) {
        throw new Error(data.description || 'Erreur API Telegram');
      }

      logger.info('Message sent successfully', { messageId: data.result.message_id });

      return {
        success: true,
        messageId: data.result.message_id,
      };
    } catch (error) {
      logger.error('Error sending Telegram message', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue',
      };
    }
  }

  /**
   * Envoie une photo
   */
  private async sendPhoto(
    botToken: string,
    chatId: string | number,
    content: TelegramMessageContent
  ): Promise<PublishResult> {
    const body: Record<string, any> = {
      chat_id: chatId,
      photo: content.photoUrl,
    };

    if (content.caption || content.text) {
      body.caption = content.caption || content.text;
    }

    if (content.parseMode) {
      body.parse_mode = content.parseMode;
    }

    if (content.disableNotification) {
      body.disable_notification = true;
    }

    if (content.protectContent) {
      body.protect_content = true;
    }

    const response = await fetch(this.getBotUrl(botToken, 'sendPhoto'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.description || 'Échec de l\'envoi de la photo');
    }

    const data = await response.json();

    return {
      success: data.ok,
      messageId: data.result?.message_id,
    };
  }

  /**
   * Envoie une vidéo
   */
  private async sendVideo(
    botToken: string,
    chatId: string | number,
    content: TelegramMessageContent
  ): Promise<PublishResult> {
    const body: Record<string, any> = {
      chat_id: chatId,
      video: content.videoUrl,
    };

    if (content.caption || content.text) {
      body.caption = content.caption || content.text;
    }

    if (content.parseMode) {
      body.parse_mode = content.parseMode;
    }

    if (content.disableNotification) {
      body.disable_notification = true;
    }

    if (content.protectContent) {
      body.protect_content = true;
    }

    const response = await fetch(this.getBotUrl(botToken, 'sendVideo'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.description || 'Échec de l\'envoi de la vidéo');
    }

    const data = await response.json();

    return {
      success: data.ok,
      messageId: data.result?.message_id,
    };
  }

  /**
   * Envoie un document
   */
  private async sendDocument(
    botToken: string,
    chatId: string | number,
    content: TelegramMessageContent
  ): Promise<PublishResult> {
    const body: Record<string, any> = {
      chat_id: chatId,
      document: content.documentUrl,
    };

    if (content.caption || content.text) {
      body.caption = content.caption || content.text;
    }

    if (content.parseMode) {
      body.parse_mode = content.parseMode;
    }

    if (content.disableNotification) {
      body.disable_notification = true;
    }

    const response = await fetch(this.getBotUrl(botToken, 'sendDocument'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.description || 'Échec de l\'envoi du document');
    }

    const data = await response.json();

    return {
      success: data.ok,
      messageId: data.result?.message_id,
    };
  }

  /**
   * Supprime un message
   */
  async deleteMessage(
    botToken: string,
    chatId: string | number,
    messageId: number
  ): Promise<boolean> {
    try {
      logger.info('Deleting Telegram message', { chatId, messageId });

      const response = await fetch(this.getBotUrl(botToken, 'deleteMessage'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          message_id: messageId,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.description || 'Échec de la suppression');
      }

      const data = await response.json();

      logger.info('Message deleted successfully');
      return data.ok;
    } catch (error) {
      logger.error('Error deleting Telegram message', error);
      return false;
    }
  }

  /**
   * Récupère le nombre de membres d'un chat
   */
  async getChatMemberCount(
    botToken: string,
    chatId: string | number
  ): Promise<number> {
    try {
      const response = await fetch(
        this.getBotUrl(botToken, `getChatMemberCount?chat_id=${chatId}`)
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.description || 'Impossible de récupérer le nombre de membres');
      }

      const data = await response.json();
      return data.result || 0;
    } catch (error) {
      logger.error('Error fetching chat member count', error);
      return 0;
    }
  }

  /**
   * Définit les commandes du bot
   */
  async setMyCommands(
    botToken: string,
    commands: Array<{ command: string; description: string }>
  ): Promise<boolean> {
    try {
      const response = await fetch(this.getBotUrl(botToken, 'setMyCommands'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commands }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.description || 'Échec de la définition des commandes');
      }

      const data = await response.json();
      return data.ok;
    } catch (error) {
      logger.error('Error setting bot commands', error);
      return false;
    }
  }

  /**
   * Publie un message via l'Edge Function (recommandé pour le client)
   * Utilise l'Edge Function pour ne pas exposer le token bot côté client
   *
   * @param chatId - ID du chat Telegram
   * @param message - Texte du message
   * @param photoUrl - URL de l'image (optionnel, pour images déjà uploadées)
   * @param photoBase64 - Image en base64 (optionnel, pour upload direct - PLUS RAPIDE)
   */
  async publishViaEdgeFunction(
    chatId: string,
    message: string,
    photoUrl?: string,
    photoBase64?: string
  ): Promise<PublishResult> {
    try {
      logger.info('Publishing to Telegram via Edge Function', {
        chatId,
        hasPhotoUrl: !!photoUrl,
        hasPhotoBase64: !!photoBase64
      });

      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      if (!supabaseUrl || !supabaseKey) {
        throw new Error('Supabase non configuré');
      }

      // Build request body - prefer base64 for faster upload
      const body: Record<string, string> = {
        chat_id: chatId,
        message: message,
      };

      if (photoBase64) {
        // Direct upload via base64 - FASTEST
        body.photo_base64 = photoBase64;
        body.photo_filename = `image_${Date.now()}.jpg`;
        logger.info('Using direct base64 upload (fast path)');
      } else if (photoUrl) {
        // URL-based upload
        body.photo_url = photoUrl;
        logger.info('Using URL-based upload');
      }

      const response = await fetch(
        `${supabaseUrl}/functions/v1/telegram-publish`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${supabaseKey}`,
          },
          body: JSON.stringify(body),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Échec de la publication');
      }

      logger.info('Message published successfully via Edge Function', { messageId: result.message_id });

      return {
        success: true,
        messageId: result.message_id,
      };
    } catch (error) {
      logger.error('Error publishing via Edge Function', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue',
      };
    }
  }
}

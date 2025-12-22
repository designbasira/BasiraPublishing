/**
 * WhatsApp Business API Publisher
 *
 * Gère la publication de messages sur WhatsApp via l'API Business
 * Documentation: https://developers.facebook.com/docs/whatsapp/cloud-api
 */

import { logger } from '../../utils/logger';

export interface WhatsAppMessage {
  to: string; // Numéro de téléphone avec code pays (ex: +33612345678)
  type: 'text' | 'image' | 'video' | 'document' | 'template';
  text?: {
    body: string;
    preview_url?: boolean;
  };
  image?: {
    link?: string;
    caption?: string;
  };
  video?: {
    link?: string;
    caption?: string;
  };
  document?: {
    link?: string;
    caption?: string;
    filename?: string;
  };
  template?: {
    name: string;
    language: {
      code: string;
    };
    components?: any[];
  };
}

export interface WhatsAppPublishResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export class WhatsAppPublisher {
  private accessToken: string;
  private phoneNumberId: string;
  private apiVersion: string = 'v18.0';
  private baseUrl: string = 'https://graph.facebook.com';

  constructor(accessToken: string, phoneNumberId: string) {
    if (!accessToken) {
      throw new Error('WhatsApp access token is required');
    }
    if (!phoneNumberId) {
      throw new Error('WhatsApp phone number ID is required');
    }

    this.accessToken = accessToken;
    this.phoneNumberId = phoneNumberId;
  }

  /**
   * Envoie un message texte
   */
  async sendTextMessage(to: string, text: string, previewUrl: boolean = false): Promise<WhatsAppPublishResult> {
    logger.info('[WhatsAppPublisher] Sending text message', { to, textLength: text.length });

    const message: WhatsAppMessage = {
      to,
      type: 'text',
      text: {
        body: text,
        preview_url: previewUrl,
      },
    };

    return this.sendMessage(message);
  }

  /**
   * Envoie une image
   */
  async sendImageMessage(
    to: string,
    imageUrl: string,
    caption?: string
  ): Promise<WhatsAppPublishResult> {
    logger.info('[WhatsAppPublisher] Sending image message', { to, imageUrl });

    const message: WhatsAppMessage = {
      to,
      type: 'image',
      image: {
        link: imageUrl,
        caption,
      },
    };

    return this.sendMessage(message);
  }

  /**
   * Envoie une vidéo
   */
  async sendVideoMessage(
    to: string,
    videoUrl: string,
    caption?: string
  ): Promise<WhatsAppPublishResult> {
    logger.info('[WhatsAppPublisher] Sending video message', { to, videoUrl });

    const message: WhatsAppMessage = {
      to,
      type: 'video',
      video: {
        link: videoUrl,
        caption,
      },
    };

    return this.sendMessage(message);
  }

  /**
   * Envoie un document
   */
  async sendDocumentMessage(
    to: string,
    documentUrl: string,
    filename?: string,
    caption?: string
  ): Promise<WhatsAppPublishResult> {
    logger.info('[WhatsAppPublisher] Sending document message', { to, documentUrl });

    const message: WhatsAppMessage = {
      to,
      type: 'document',
      document: {
        link: documentUrl,
        filename,
        caption,
      },
    };

    return this.sendMessage(message);
  }

  /**
   * Envoie un message template (requis pour les conversations initiées par l'entreprise)
   */
  async sendTemplateMessage(
    to: string,
    templateName: string,
    languageCode: string = 'en',
    components?: any[]
  ): Promise<WhatsAppPublishResult> {
    logger.info('[WhatsAppPublisher] Sending template message', { to, templateName });

    const message: WhatsAppMessage = {
      to,
      type: 'template',
      template: {
        name: templateName,
        language: {
          code: languageCode,
        },
        components,
      },
    };

    return this.sendMessage(message);
  }

  /**
   * Méthode générique pour envoyer un message
   */
  private async sendMessage(message: WhatsAppMessage): Promise<WhatsAppPublishResult> {
    const url = `${this.baseUrl}/${this.apiVersion}/${this.phoneNumberId}/messages`;

    try {
      // Validation du numéro de téléphone
      if (!this.isValidPhoneNumber(message.to)) {
        throw new Error('Invalid phone number format. Must include country code (e.g., +33612345678)');
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: message.to,
          type: message.type,
          ...(message.text && { text: message.text }),
          ...(message.image && { image: message.image }),
          ...(message.video && { video: message.video }),
          ...(message.document && { document: message.document }),
          ...(message.template && { template: message.template }),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        logger.error('[WhatsAppPublisher] Failed to send message', {
          status: response.status,
          error: data,
        });

        return {
          success: false,
          error: data.error?.message || `HTTP ${response.status}: ${JSON.stringify(data)}`,
        };
      }

      logger.info('[WhatsAppPublisher] Message sent successfully', {
        messageId: data.messages?.[0]?.id,
      });

      return {
        success: true,
        messageId: data.messages?.[0]?.id,
      };
    } catch (error) {
      logger.error('[WhatsAppPublisher] Error sending message', { error });

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Valide le format d'un numéro de téléphone
   */
  private isValidPhoneNumber(phone: string): boolean {
    // Le numéro doit commencer par + et contenir entre 10 et 15 chiffres
    const phoneRegex = /^\+[1-9]\d{9,14}$/;
    return phoneRegex.test(phone);
  }

  /**
   * Obtient les templates disponibles
   */
  async getTemplates(): Promise<any[]> {
    const waba_id = import.meta.env.VITE_WHATSAPP_BUSINESS_ACCOUNT_ID;

    if (!waba_id) {
      logger.error('[WhatsAppPublisher] WhatsApp Business Account ID not configured');
      return [];
    }

    const url = `${this.baseUrl}/${this.apiVersion}/${waba_id}/message_templates`;

    try {
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch templates: ${response.statusText}`);
      }

      const data = await response.json();
      return data.data || [];
    } catch (error) {
      logger.error('[WhatsAppPublisher] Error fetching templates', { error });
      return [];
    }
  }

  /**
   * Vérifie si un numéro WhatsApp est valide et enregistré
   */
  async checkPhoneNumber(phoneNumber: string): Promise<boolean> {
    const url = `${this.baseUrl}/${this.apiVersion}/${this.phoneNumberId}/whatsapp_business_profile`;

    try {
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
      });

      return response.ok;
    } catch (error) {
      logger.error('[WhatsAppPublisher] Error checking phone number', { error });
      return false;
    }
  }

  /**
   * Obtient les informations du profil WhatsApp Business
   */
  async getBusinessProfile(): Promise<any | null> {
    const url = `${this.baseUrl}/${this.apiVersion}/${this.phoneNumberId}/whatsapp_business_profile`;

    try {
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch profile: ${response.statusText}`);
      }

      const data = await response.json();
      return data.data?.[0] || null;
    } catch (error) {
      logger.error('[WhatsAppPublisher] Error fetching business profile', { error });
      return null;
    }
  }

  /**
   * Met à jour le profil WhatsApp Business
   */
  async updateBusinessProfile(updates: {
    about?: string;
    address?: string;
    description?: string;
    email?: string;
    profile_picture_url?: string;
    websites?: string[];
  }): Promise<boolean> {
    const url = `${this.baseUrl}/${this.apiVersion}/${this.phoneNumberId}/whatsapp_business_profile`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          ...updates,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        logger.error('[WhatsAppPublisher] Failed to update profile', { error: data });
        return false;
      }

      logger.info('[WhatsAppPublisher] Profile updated successfully');
      return true;
    } catch (error) {
      logger.error('[WhatsAppPublisher] Error updating profile', { error });
      return false;
    }
  }
}

/**
 * Factory function pour créer une instance de WhatsAppPublisher
 */
export function createWhatsAppPublisher(
  accessToken: string,
  phoneNumberId: string
): WhatsAppPublisher {
  return new WhatsAppPublisher(accessToken, phoneNumberId);
}

/**
 * Helper pour formater un numéro de téléphone
 */
export function formatPhoneNumber(phone: string, countryCode: string = '33'): string {
  // Supprime tous les caractères non numériques
  let cleaned = phone.replace(/\D/g, '');

  // Si le numéro commence par 0, on le remplace par le code pays
  if (cleaned.startsWith('0')) {
    cleaned = countryCode + cleaned.slice(1);
  }

  // Ajoute le + si absent
  if (!cleaned.startsWith('+')) {
    cleaned = '+' + cleaned;
  }

  return cleaned;
}

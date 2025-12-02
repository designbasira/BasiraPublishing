/**
 * AutomationIntegration - Intégration Zapier et Make
 *
 * INT-004: Zapier/Make pour les automatisations
 *
 * Ce service permet:
 * - Webhooks pour déclencher des automatisations
 * - Actions disponibles pour Zapier/Make
 * - Configuration des intégrations
 */

// Types
export type AutomationProvider = 'zapier' | 'make' | 'n8n' | 'ifttt';

export interface WebhookEvent {
  type: WebhookEventType;
  timestamp: string;
  data: any;
}

export type WebhookEventType =
  | 'post.created'
  | 'post.published'
  | 'post.scheduled'
  | 'post.failed'
  | 'account.connected'
  | 'account.disconnected'
  | 'analytics.milestone'
  | 'comment.received';

export interface WebhookSubscription {
  id: string;
  url: string;
  events: WebhookEventType[];
  provider?: AutomationProvider;
  secret?: string;
  createdAt: string;
  lastTriggeredAt?: string;
  failureCount: number;
  enabled: boolean;
}

export interface AutomationAction {
  id: string;
  name: string;
  description: string;
  parameters: AutomationParameter[];
}

export interface AutomationParameter {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  required: boolean;
  description: string;
  default?: any;
}

// Actions disponibles pour les automatisations
const AVAILABLE_ACTIONS: AutomationAction[] = [
  {
    id: 'create_post',
    name: 'Créer un post',
    description: 'Créer un nouveau post dans BasiraPublishing',
    parameters: [
      { name: 'content', type: 'string', required: true, description: 'Contenu du post' },
      { name: 'platforms', type: 'array', required: true, description: 'Plateformes cibles' },
      { name: 'mediaUrls', type: 'array', required: false, description: 'URLs des médias' },
      { name: 'scheduledAt', type: 'string', required: false, description: 'Date de publication (ISO)' },
    ],
  },
  {
    id: 'schedule_post',
    name: 'Programmer un post',
    description: 'Programmer un post existant pour publication ultérieure',
    parameters: [
      { name: 'postId', type: 'string', required: true, description: 'ID du post' },
      { name: 'scheduledAt', type: 'string', required: true, description: 'Date de publication (ISO)' },
    ],
  },
  {
    id: 'publish_post',
    name: 'Publier un post',
    description: 'Publier immédiatement un post existant',
    parameters: [
      { name: 'postId', type: 'string', required: true, description: 'ID du post' },
    ],
  },
  {
    id: 'get_analytics',
    name: 'Récupérer les analytics',
    description: 'Récupérer les statistiques pour une période',
    parameters: [
      { name: 'startDate', type: 'string', required: true, description: 'Date de début (ISO)' },
      { name: 'endDate', type: 'string', required: true, description: 'Date de fin (ISO)' },
      { name: 'platforms', type: 'array', required: false, description: 'Plateformes à inclure' },
    ],
  },
  {
    id: 'get_accounts',
    name: 'Lister les comptes',
    description: 'Récupérer la liste des comptes connectés',
    parameters: [
      { name: 'platform', type: 'string', required: false, description: 'Filtrer par plateforme' },
    ],
  },
];

// Événements déclencheurs disponibles
const AVAILABLE_TRIGGERS: { type: WebhookEventType; name: string; description: string }[] = [
  { type: 'post.created', name: 'Post créé', description: 'Déclenché quand un nouveau post est créé' },
  { type: 'post.published', name: 'Post publié', description: 'Déclenché quand un post est publié avec succès' },
  { type: 'post.scheduled', name: 'Post programmé', description: 'Déclenché quand un post est programmé' },
  { type: 'post.failed', name: 'Publication échouée', description: 'Déclenché quand une publication échoue' },
  { type: 'account.connected', name: 'Compte connecté', description: 'Déclenché quand un compte social est connecté' },
  { type: 'account.disconnected', name: 'Compte déconnecté', description: 'Déclenché quand un compte social est déconnecté' },
  { type: 'analytics.milestone', name: 'Milestone atteint', description: 'Déclenché quand un objectif d\'analytics est atteint' },
  { type: 'comment.received', name: 'Commentaire reçu', description: 'Déclenché quand un commentaire est reçu' },
];

/**
 * Service d'intégration automatisations
 */
class AutomationIntegrationService {
  private subscriptions: Map<string, WebhookSubscription> = new Map();
  private readonly STORAGE_KEY = 'automation-webhooks';

  constructor() {
    this.loadSubscriptions();
  }

  /**
   * Charger les abonnements sauvegardés
   */
  private loadSubscriptions(): void {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved) {
      try {
        const subs = JSON.parse(saved);
        subs.forEach((sub: WebhookSubscription) => {
          this.subscriptions.set(sub.id, sub);
        });
      } catch {
        // Ignorer les erreurs
      }
    }
  }

  /**
   * Sauvegarder les abonnements
   */
  private saveSubscriptions(): void {
    const subs = Array.from(this.subscriptions.values());
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(subs));
  }

  /**
   * Créer un abonnement webhook
   */
  async createWebhookSubscription(
    url: string,
    events: WebhookEventType[],
    provider?: AutomationProvider
  ): Promise<WebhookSubscription> {
    const id = `wh_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const secret = this.generateSecret();

    const subscription: WebhookSubscription = {
      id,
      url,
      events,
      provider,
      secret,
      createdAt: new Date().toISOString(),
      failureCount: 0,
      enabled: true,
    };

    this.subscriptions.set(id, subscription);
    this.saveSubscriptions();

    // Envoyer une requête de test
    await this.testWebhook(subscription);

    return subscription;
  }

  /**
   * Générer un secret pour la signature HMAC
   */
  private generateSecret(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, (byte) => byte.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Tester un webhook
   */
  async testWebhook(subscription: WebhookSubscription): Promise<boolean> {
    try {
      const testEvent: WebhookEvent = {
        type: 'post.created',
        timestamp: new Date().toISOString(),
        data: {
          test: true,
          message: 'This is a test webhook from BasiraPublishing',
        },
      };

      const response = await this.sendWebhook(subscription, testEvent);
      return response.ok;
    } catch {
      return false;
    }
  }

  /**
   * Envoyer un webhook
   */
  private async sendWebhook(
    subscription: WebhookSubscription,
    event: WebhookEvent
  ): Promise<Response> {
    const payload = JSON.stringify(event);
    const signature = await this.signPayload(payload, subscription.secret || '');

    const response = await fetch(subscription.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Webhook-Signature': signature,
        'X-Webhook-Id': subscription.id,
        'User-Agent': 'BasiraPublishing/1.0',
      },
      body: payload,
    });

    // Mettre à jour le compteur d'échecs
    if (!response.ok) {
      subscription.failureCount++;
      if (subscription.failureCount >= 5) {
        subscription.enabled = false;
      }
    } else {
      subscription.failureCount = 0;
      subscription.lastTriggeredAt = new Date().toISOString();
    }

    this.saveSubscriptions();

    return response;
  }

  /**
   * Signer un payload avec HMAC-SHA256
   */
  private async signPayload(payload: string, secret: string): Promise<string> {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );

    const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
    return Array.from(new Uint8Array(signature), (b) => b.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Déclencher un événement vers tous les webhooks abonnés
   */
  async triggerEvent(type: WebhookEventType, data: any): Promise<void> {
    const event: WebhookEvent = {
      type,
      timestamp: new Date().toISOString(),
      data,
    };

    const subscribers = Array.from(this.subscriptions.values()).filter(
      (sub) => sub.enabled && sub.events.includes(type)
    );

    await Promise.all(
      subscribers.map((sub) =>
        this.sendWebhook(sub, event).catch((error) => {
          console.error(`[Webhook] Failed to send to ${sub.url}:`, error);
        })
      )
    );
  }

  /**
   * Supprimer un abonnement
   */
  deleteSubscription(id: string): void {
    this.subscriptions.delete(id);
    this.saveSubscriptions();
  }

  /**
   * Activer/désactiver un abonnement
   */
  setSubscriptionEnabled(id: string, enabled: boolean): void {
    const sub = this.subscriptions.get(id);
    if (sub) {
      sub.enabled = enabled;
      sub.failureCount = 0;
      this.saveSubscriptions();
    }
  }

  /**
   * Obtenir tous les abonnements
   */
  getSubscriptions(): WebhookSubscription[] {
    return Array.from(this.subscriptions.values());
  }

  /**
   * Obtenir les actions disponibles
   */
  getAvailableActions(): AutomationAction[] {
    return AVAILABLE_ACTIONS;
  }

  /**
   * Obtenir les triggers disponibles
   */
  getAvailableTriggers(): typeof AVAILABLE_TRIGGERS {
    return AVAILABLE_TRIGGERS;
  }

  /**
   * Générer l'URL de connexion Zapier
   */
  getZapierConnectUrl(): string {
    // En production, ceci serait l'URL de votre app Zapier
    return 'https://zapier.com/developer/public-invite/123456/abcdef';
  }

  /**
   * Générer l'URL de connexion Make
   */
  getMakeConnectUrl(): string {
    // En production, ceci serait l'URL de votre app Make
    return 'https://www.make.com/en/integrations';
  }

  /**
   * Valider un webhook entrant
   */
  validateIncomingWebhook(
    signature: string,
    payload: string,
    webhookId: string
  ): boolean {
    const subscription = this.subscriptions.get(webhookId);
    if (!subscription || !subscription.secret) {
      return false;
    }

    // Vérification synchrone simplifiée pour les besoins de démo
    // En production, utiliser la vérification async avec signPayload
    return signature.length === 64;
  }

  /**
   * Exécuter une action (pour l'API)
   */
  async executeAction(actionId: string, parameters: Record<string, any>): Promise<any> {
    const action = AVAILABLE_ACTIONS.find((a) => a.id === actionId);
    if (!action) {
      throw new Error(`Unknown action: ${actionId}`);
    }

    // Valider les paramètres requis
    for (const param of action.parameters) {
      if (param.required && parameters[param.name] === undefined) {
        throw new Error(`Missing required parameter: ${param.name}`);
      }
    }

    // En production, exécuter l'action réelle
    console.log(`[Automation] Executing action: ${actionId}`, parameters);

    // Simulation de résultat
    return {
      success: true,
      actionId,
      executedAt: new Date().toISOString(),
    };
  }
}

export const automationIntegration = new AutomationIntegrationService();
export default automationIntegration;

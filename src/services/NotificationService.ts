/**
 * NotificationService - Service de gestion des notifications
 *
 * Gère les notifications in-app et les notifications navigateur (Push API)
 * Sans dépendance à des services externes (SendGrid, etc.)
 */

import { getSupabaseClient } from '../api/supabaseClient';

// Types
export interface AppNotification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  data?: Record<string, any>;
  created_at: string;
  expires_at?: string;
}

export type NotificationType =
  | 'scheduled_post'      // Publication programmée
  | 'post_published'      // Post publié avec succès
  | 'post_failed'         // Échec de publication
  | 'stat_milestone'      // Milestone atteint (1000 followers, etc.)
  | 'weekly_report'       // Rapport hebdomadaire disponible
  | 'app_update'          // Mise à jour de l'application
  | 'reminder'            // Rappel personnalisé
  | 'system';             // Notification système

export interface NotificationPreferences {
  scheduledPosts: boolean;
  newComments: boolean;
  socialMentions: boolean;
  weeklyReports: boolean;
  appUpdates: boolean;
  realtimeAlerts: boolean;
  importantStats: boolean;
  publicationReminders: boolean;
}

// Icônes par type de notification
export const NOTIFICATION_ICONS: Record<NotificationType, string> = {
  scheduled_post: '📅',
  post_published: '✅',
  post_failed: '❌',
  stat_milestone: '🎉',
  weekly_report: '📊',
  app_update: '🔔',
  reminder: '⏰',
  system: 'ℹ️',
};

class NotificationServiceClass {
  private browserNotificationPermission: NotificationPermission = 'default';
  private notificationListeners: ((notifications: AppNotification[]) => void)[] = [];

  constructor() {
    // Vérifier la permission des notifications navigateur au démarrage
    if (typeof window !== 'undefined' && 'Notification' in window) {
      this.browserNotificationPermission = Notification.permission;
    }
  }

  /**
   * Demander la permission pour les notifications navigateur
   */
  async requestBrowserPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('[NotificationService] Browser notifications not supported');
      return false;
    }

    if (Notification.permission === 'granted') {
      this.browserNotificationPermission = 'granted';
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      this.browserNotificationPermission = permission;
      return permission === 'granted';
    }

    return false;
  }

  /**
   * Vérifier si les notifications navigateur sont autorisées
   */
  isBrowserNotificationEnabled(): boolean {
    return this.browserNotificationPermission === 'granted';
  }

  /**
   * Envoyer une notification navigateur
   */
  async sendBrowserNotification(title: string, options?: NotificationOptions): Promise<void> {
    if (!this.isBrowserNotificationEnabled()) {
      console.log('[NotificationService] Browser notifications not enabled');
      return;
    }

    try {
      const notification = new Notification(title, {
        icon: '/logo-basira.png',
        badge: '/logo-basira.png',
        ...options,
      });

      // Fermer automatiquement après 5 secondes
      setTimeout(() => notification.close(), 5000);

      // Clic sur la notification
      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    } catch (error) {
      console.error('[NotificationService] Error sending browser notification:', error);
    }
  }

  /**
   * Créer une notification in-app
   */
  async createNotification(
    userId: string,
    type: NotificationType,
    title: string,
    message: string,
    data?: Record<string, any>,
    sendBrowserNotif: boolean = true
  ): Promise<AppNotification | null> {
    const notification: Omit<AppNotification, 'id'> = {
      user_id: userId,
      type,
      title,
      message,
      read: false,
      data,
      created_at: new Date().toISOString(),
    };

    // Sauvegarder dans Supabase
    try {
      const supabase = getSupabaseClient();
      const { data: saved, error } = await supabase
        .from('notifications')
        .insert(notification)
        .select()
        .single();

      if (error) {
        console.warn('[NotificationService] Could not save to Supabase:', error);
        // Fallback: localStorage
        return this.saveToLocalStorage(notification);
      }

      // Envoyer notification navigateur si activé
      if (sendBrowserNotif && this.isBrowserNotificationEnabled()) {
        await this.sendBrowserNotification(title, {
          body: message,
          tag: type,
        });
      }

      // Notifier les listeners
      this.notifyListeners();

      return saved;
    } catch (error) {
      console.error('[NotificationService] Error creating notification:', error);
      return this.saveToLocalStorage(notification);
    }
  }

  /**
   * Fallback: sauvegarder dans localStorage
   */
  private saveToLocalStorage(notification: Omit<AppNotification, 'id'>): AppNotification {
    const stored = localStorage.getItem('app_notifications');
    const notifications: AppNotification[] = stored ? JSON.parse(stored) : [];

    const newNotification: AppNotification = {
      ...notification,
      id: `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };

    notifications.unshift(newNotification);

    // Garder seulement les 100 dernières notifications
    const trimmed = notifications.slice(0, 100);
    localStorage.setItem('app_notifications', JSON.stringify(trimmed));

    return newNotification;
  }

  /**
   * Récupérer toutes les notifications d'un utilisateur
   */
  async getNotifications(userId: string, limit: number = 50): Promise<AppNotification[]> {
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.warn('[NotificationService] Could not fetch from Supabase:', error);
        return this.getFromLocalStorage();
      }

      return data || [];
    } catch (error) {
      console.error('[NotificationService] Error fetching notifications:', error);
      return this.getFromLocalStorage();
    }
  }

  /**
   * Récupérer depuis localStorage
   */
  private getFromLocalStorage(): AppNotification[] {
    const stored = localStorage.getItem('app_notifications');
    return stored ? JSON.parse(stored) : [];
  }

  /**
   * Marquer une notification comme lue
   */
  async markAsRead(notificationId: string): Promise<void> {
    // Si c'est une notification locale
    if (notificationId.startsWith('local_')) {
      const stored = localStorage.getItem('app_notifications');
      if (stored) {
        const notifications: AppNotification[] = JSON.parse(stored);
        const updated = notifications.map(n =>
          n.id === notificationId ? { ...n, read: true } : n
        );
        localStorage.setItem('app_notifications', JSON.stringify(updated));
      }
      return;
    }

    // Sinon, mettre à jour dans Supabase
    try {
      const supabase = getSupabaseClient();
      await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', notificationId);
    } catch (error) {
      console.error('[NotificationService] Error marking as read:', error);
    }

    this.notifyListeners();
  }

  /**
   * Marquer toutes les notifications comme lues
   */
  async markAllAsRead(userId: string): Promise<void> {
    // localStorage
    const stored = localStorage.getItem('app_notifications');
    if (stored) {
      const notifications: AppNotification[] = JSON.parse(stored);
      const updated = notifications.map(n => ({ ...n, read: true }));
      localStorage.setItem('app_notifications', JSON.stringify(updated));
    }

    // Supabase
    try {
      const supabase = getSupabaseClient();
      await supabase
        .from('notifications')
        .update({ read: true })
        .eq('user_id', userId)
        .eq('read', false);
    } catch (error) {
      console.error('[NotificationService] Error marking all as read:', error);
    }

    this.notifyListeners();
  }

  /**
   * Supprimer une notification
   */
  async deleteNotification(notificationId: string): Promise<void> {
    // Si c'est une notification locale
    if (notificationId.startsWith('local_')) {
      const stored = localStorage.getItem('app_notifications');
      if (stored) {
        const notifications: AppNotification[] = JSON.parse(stored);
        const filtered = notifications.filter(n => n.id !== notificationId);
        localStorage.setItem('app_notifications', JSON.stringify(filtered));
      }
      return;
    }

    // Sinon, supprimer de Supabase
    try {
      const supabase = getSupabaseClient();
      await supabase
        .from('notifications')
        .delete()
        .eq('id', notificationId);
    } catch (error) {
      console.error('[NotificationService] Error deleting notification:', error);
    }

    this.notifyListeners();
  }

  /**
   * Compter les notifications non lues
   */
  async getUnreadCount(userId: string): Promise<number> {
    let count = 0;

    // localStorage
    const stored = localStorage.getItem('app_notifications');
    if (stored) {
      const notifications: AppNotification[] = JSON.parse(stored);
      count += notifications.filter(n => !n.read).length;
    }

    // Supabase
    try {
      const supabase = getSupabaseClient();
      const { count: dbCount, error } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('read', false);

      if (!error && dbCount) {
        count = dbCount;
      }
    } catch (error) {
      console.error('[NotificationService] Error counting unread:', error);
    }

    return count;
  }

  /**
   * S'abonner aux changements de notifications
   */
  subscribe(callback: (notifications: AppNotification[]) => void): () => void {
    this.notificationListeners.push(callback);

    // Retourner une fonction de désabonnement
    return () => {
      this.notificationListeners = this.notificationListeners.filter(l => l !== callback);
    };
  }

  /**
   * Notifier tous les listeners
   */
  private async notifyListeners(): Promise<void> {
    const notifications = this.getFromLocalStorage();
    this.notificationListeners.forEach(callback => callback(notifications));
  }

  // ========================================
  // Notifications spécifiques
  // ========================================

  /**
   * Notification de publication programmée
   */
  async notifyScheduledPost(
    userId: string,
    postTitle: string,
    scheduledTime: Date,
    platforms: string[]
  ): Promise<void> {
    const timeStr = scheduledTime.toLocaleString('fr-FR', {
      dateStyle: 'short',
      timeStyle: 'short',
    });

    await this.createNotification(
      userId,
      'scheduled_post',
      'Publication programmée',
      `"${postTitle}" sera publié le ${timeStr} sur ${platforms.join(', ')}`,
      { postTitle, scheduledTime: scheduledTime.toISOString(), platforms }
    );
  }

  /**
   * Notification de publication réussie
   */
  async notifyPostPublished(
    userId: string,
    postTitle: string,
    platforms: string[]
  ): Promise<void> {
    await this.createNotification(
      userId,
      'post_published',
      'Publication réussie !',
      `"${postTitle}" a été publié sur ${platforms.join(', ')}`,
      { postTitle, platforms }
    );
  }

  /**
   * Notification d'échec de publication
   */
  async notifyPostFailed(
    userId: string,
    postTitle: string,
    platform: string,
    error: string
  ): Promise<void> {
    await this.createNotification(
      userId,
      'post_failed',
      'Échec de publication',
      `"${postTitle}" n'a pas pu être publié sur ${platform}: ${error}`,
      { postTitle, platform, error }
    );
  }

  /**
   * Notification de milestone (ex: 1000 followers)
   */
  async notifyMilestone(
    userId: string,
    platform: string,
    milestone: string,
    value: number
  ): Promise<void> {
    await this.createNotification(
      userId,
      'stat_milestone',
      `Félicitations ! ${milestone}`,
      `Vous avez atteint ${value.toLocaleString()} sur ${platform}`,
      { platform, milestone, value }
    );
  }

  /**
   * Rappel de publication
   */
  async notifyReminder(
    userId: string,
    message: string
  ): Promise<void> {
    await this.createNotification(
      userId,
      'reminder',
      'Rappel',
      message
    );
  }

  /**
   * Notification système
   */
  async notifySystem(
    userId: string,
    title: string,
    message: string
  ): Promise<void> {
    await this.createNotification(
      userId,
      'system',
      title,
      message
    );
  }
}

// Export singleton
export const NotificationService = new NotificationServiceClass();

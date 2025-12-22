/**
 * NotificationCenter - Centre de notifications in-app
 *
 * Affiche les notifications de l'utilisateur avec:
 * - Badge de compteur non-lu
 * - Liste déroulante des notifications
 * - Actions: marquer comme lu, supprimer
 */

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, Check, CheckCheck, Trash2, X, Settings } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import {
  NotificationService,
  AppNotification,
  NOTIFICATION_ICONS,
  NotificationType,
} from '../services/NotificationService';
import { useTheme } from '../contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import { getSupabaseClient } from '../api/supabaseClient';

import { createModuleLogger } from '../utils/logger';

const log = createModuleLogger('NotificationCenter');

interface NotificationCenterProps {
  className?: string;
}

export function NotificationCenter({ className = '' }: NotificationCenterProps) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [browserPermission, setBrowserPermission] = useState<NotificationPermission>('default');

  // Charger l'utilisateur et les notifications
  useEffect(() => {
    loadUser();
    checkBrowserPermission();
  }, []);

  // Recharger les notifications quand le panel s'ouvre
  useEffect(() => {
    if (isOpen && userId) {
      loadNotifications();
    }
  }, [isOpen, userId]);

  const loadUser = async () => {
    try {
      const supabase = getSupabaseClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
        // Charger le compteur
        const count = await NotificationService.getUnreadCount(user.id);
        setUnreadCount(count);
      }
    } catch (error) {
      log.error('Error loading user:', error);
    }
  };

  const loadNotifications = async () => {
    if (!userId) return;

    setLoading(true);
    try {
      const data = await NotificationService.getNotifications(userId, 20);
      setNotifications(data);
      setUnreadCount(data.filter(n => !n.read).length);
    } catch (error) {
      log.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkBrowserPermission = () => {
    if ('Notification' in window) {
      setBrowserPermission(Notification.permission);
    }
  };

  const requestBrowserPermission = async () => {
    const granted = await NotificationService.requestBrowserPermission();
    setBrowserPermission(granted ? 'granted' : 'denied');
  };

  const handleMarkAsRead = async (notificationId: string) => {
    await NotificationService.markAsRead(notificationId);
    setNotifications(prev =>
      prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const handleMarkAllAsRead = async () => {
    if (!userId) return;
    await NotificationService.markAllAsRead(userId);
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const handleDelete = async (notificationId: string) => {
    const notification = notifications.find(n => n.id === notificationId);
    await NotificationService.deleteNotification(notificationId);
    setNotifications(prev => prev.filter(n => n.id !== notificationId));
    if (notification && !notification.read) {
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'À l\'instant';
    if (diffMins < 60) return `Il y a ${diffMins} min`;
    if (diffHours < 24) return `Il y a ${diffHours}h`;
    if (diffDays < 7) return `Il y a ${diffDays}j`;
    return date.toLocaleDateString('fr-FR');
  };

  const getTypeColor = (type: NotificationType) => {
    switch (type) {
      case 'post_published':
        return 'text-green-500';
      case 'post_failed':
        return 'text-red-500';
      case 'stat_milestone':
        return 'text-gold';
      case 'scheduled_post':
        return 'text-blue-500';
      case 'reminder':
        return 'text-orange-500';
      default:
        return 'text-gray-500';
    }
  };

  return (
    <div className={`relative ${className}`}>
      {/* Bouton cloche avec badge */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsOpen(!isOpen)}
        className="relative"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.span>
        )}
      </Button>

      {/* Panel de notifications */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />

            {/* Panel */}
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute right-0 top-full mt-2 w-80 sm:w-96 z-50"
            >
              <Card
                className="overflow-hidden shadow-xl"
                style={{
                  backgroundColor: theme === 'light' ? '#FFFFFF' : '#1a1a1a',
                  border: `1px solid ${theme === 'light' ? '#E5DDD1' : 'rgba(212, 175, 55, 0.2)'}`,
                }}
              >
                {/* Header */}
                <div
                  className="flex items-center justify-between p-4 border-b"
                  style={{
                    borderColor: theme === 'light' ? '#E5DDD1' : 'rgba(255,255,255,0.1)',
                  }}
                >
                  <h3 className="font-semibold text-lg" style={{ color: 'var(--text-heading)' }}>
                    Notifications
                  </h3>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleMarkAllAsRead}
                        className="text-xs"
                      >
                        <CheckCheck className="w-4 h-4 mr-1" />
                        Tout lire
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setIsOpen(false)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Permission navigateur */}
                {browserPermission !== 'granted' && (
                  <div
                    className="p-3 border-b"
                    style={{
                      backgroundColor: theme === 'light' ? '#FFF9E6' : 'rgba(212, 175, 55, 0.1)',
                      borderColor: theme === 'light' ? '#E5DDD1' : 'rgba(255,255,255,0.1)',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                        Activer les notifications navigateur
                      </span>
                      <Button
                        size="sm"
                        onClick={requestBrowserPermission}
                        className="gold-gradient text-xs"
                      >
                        Activer
                      </Button>
                    </div>
                  </div>
                )}

                {/* Liste des notifications */}
                <div className="max-h-96 overflow-y-auto">
                  {loading ? (
                    <div className="p-8 text-center">
                      <div className="w-6 h-6 border-2 border-gold border-t-transparent rounded-full animate-spin mx-auto" />
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="p-8 text-center">
                      <Bell className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
                      <p className="text-muted-foreground">Aucune notification</p>
                    </div>
                  ) : (
                    notifications.map((notification) => (
                      <motion.div
                        key={notification.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className={`p-4 border-b cursor-pointer transition-colors group ${
                          !notification.read
                            ? (theme === 'light' ? 'bg-gold/5' : 'bg-gold/10')
                            : ''
                        }`}
                        style={{
                          borderColor: theme === 'light' ? '#E5DDD1' : 'rgba(255,255,255,0.05)',
                        }}
                        onClick={() => handleMarkAsRead(notification.id)}
                      >
                        <div className="flex items-start gap-3">
                          {/* Icône */}
                          <span className={`text-xl ${getTypeColor(notification.type)}`}>
                            {NOTIFICATION_ICONS[notification.type]}
                          </span>

                          {/* Contenu */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h4
                                className={`font-medium text-sm truncate ${
                                  !notification.read ? 'font-semibold' : ''
                                }`}
                                style={{ color: 'var(--text-heading)' }}
                              >
                                {notification.title}
                              </h4>
                              {!notification.read && (
                                <span className="w-2 h-2 bg-gold rounded-full flex-shrink-0 ml-2" />
                              )}
                            </div>
                            <p
                              className="text-sm mt-1 line-clamp-2"
                              style={{ color: 'var(--text-secondary)' }}
                            >
                              {notification.message}
                            </p>
                            <span
                              className="text-xs mt-2 block"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              {formatTime(notification.created_at)}
                            </span>
                          </div>

                          {/* Actions */}
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            {!notification.read && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="w-7 h-7"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleMarkAsRead(notification.id);
                                }}
                              >
                                <Check className="w-3 h-3" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="w-7 h-7 text-red-500 hover:text-red-600"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDelete(notification.id);
                              }}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>

                {/* Footer */}
                {notifications.length > 0 && (
                  <div
                    className="p-3 text-center border-t"
                    style={{
                      borderColor: theme === 'light' ? '#E5DDD1' : 'rgba(255,255,255,0.1)',
                    }}
                  >
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-gold hover:text-gold/80"
                      onClick={() => {
                        setIsOpen(false);
                        // Naviguer vers /parametres onglet notifications
                        window.location.href = '/parametres?tab=notifications';
                      }}
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Gérer les préférences
                    </Button>
                  </div>
                )}
              </Card>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * useKeyboardShortcuts - Hook pour les raccourcis clavier
 *
 * UX-004: Raccourcis clavier
 *
 * Ce hook fournit:
 * - Enregistrement de raccourcis locaux au composant
 * - Intégration avec le service global
 * - Nettoyage automatique
 */

import { useEffect, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  keyboardShortcutService,
  KeyboardShortcut,
  ShortcutCategory,
  DEFAULT_SHORTCUTS,
} from '../services/keyboard/KeyboardShortcutService';

interface UseKeyboardShortcutsOptions {
  enabled?: boolean;
}

/**
 * Hook pour utiliser les raccourcis clavier
 */
export const useKeyboardShortcuts = (options: UseKeyboardShortcutsOptions = {}) => {
  const { enabled = true } = options;
  const registeredIds = useRef<string[]>([]);

  // Enregistrer un raccourci
  const register = useCallback(
    (
      id: string,
      keys: string[],
      description: string,
      category: ShortcutCategory,
      action: () => void,
      global = false
    ) => {
      keyboardShortcutService.register({
        id,
        keys,
        description,
        category,
        action,
        enabled: true,
        global,
      });
      registeredIds.current.push(id);
    },
    []
  );

  // Supprimer un raccourci
  const unregister = useCallback((id: string) => {
    keyboardShortcutService.unregister(id);
    registeredIds.current = registeredIds.current.filter((i) => i !== id);
  }, []);

  // Activer/désactiver un raccourci
  const setEnabled = useCallback((id: string, isEnabled: boolean) => {
    keyboardShortcutService.setEnabled(id, isEnabled);
  }, []);

  // Obtenir tous les raccourcis
  const getAll = useCallback(() => {
    return keyboardShortcutService.getAll();
  }, []);

  // Obtenir les raccourcis groupés
  const getGrouped = useCallback(() => {
    return keyboardShortcutService.getGrouped();
  }, []);

  // Formater les touches pour l'affichage
  const formatKeys = useCallback((keys: string[]) => {
    return keyboardShortcutService.formatKeys(keys);
  }, []);

  // Activer/désactiver globalement
  useEffect(() => {
    keyboardShortcutService.setAllEnabled(enabled);
  }, [enabled]);

  // Nettoyage au démontage
  useEffect(() => {
    return () => {
      registeredIds.current.forEach((id) => {
        keyboardShortcutService.unregister(id);
      });
    };
  }, []);

  return {
    register,
    unregister,
    setEnabled,
    getAll,
    getGrouped,
    formatKeys,
  };
};

/**
 * Hook pour enregistrer les raccourcis de navigation par défaut
 */
export const useNavigationShortcuts = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { register } = useKeyboardShortcuts();

  useEffect(() => {
    // Navigation shortcuts
    register('go-dashboard', ['alt', 'd'], 'Aller au tableau de bord', 'navigation', () => {
      if (location.pathname !== '/dashboard') {
        navigate('/dashboard');
      }
    });

    register('go-create', ['alt', 'n'], 'Créer un nouveau post', 'navigation', () => {
      if (location.pathname !== '/creer') {
        navigate('/creer');
      }
    });

    register('go-media', ['alt', 'm'], 'Aller à la médiathèque', 'navigation', () => {
      if (location.pathname !== '/media') {
        navigate('/media');
      }
    });

    register('go-accounts', ['alt', 'a'], 'Aller aux comptes connectés', 'navigation', () => {
      if (location.pathname !== '/comptes') {
        navigate('/comptes');
      }
    });

    register('go-analytics', ['alt', 's'], 'Aller aux statistiques', 'navigation', () => {
      if (location.pathname !== '/analytics') {
        navigate('/analytics');
      }
    });

    register('go-settings', ['alt', ','], 'Aller aux paramètres', 'navigation', () => {
      if (location.pathname !== '/parametres') {
        navigate('/parametres');
      }
    });
  }, [register, navigate, location.pathname]);
};

/**
 * Hook pour un raccourci simple
 */
export const useShortcut = (
  keys: string[],
  callback: () => void,
  options: {
    enabled?: boolean;
    global?: boolean;
  } = {}
) => {
  const { enabled = true, global = false } = options;
  const callbackRef = useRef(callback);

  // Mettre à jour la référence du callback
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) return;

    const id = `shortcut-${keys.join('-')}-${Math.random().toString(36).substr(2, 9)}`;

    keyboardShortcutService.register({
      id,
      keys,
      description: '',
      category: 'actions',
      action: () => callbackRef.current(),
      enabled: true,
      global,
    });

    return () => {
      keyboardShortcutService.unregister(id);
    };
  }, [keys.join(','), enabled, global]);
};

/**
 * Hook pour détecter une combinaison de touches
 */
export const useKeyCombo = (
  keys: string[],
  callback: () => void,
  enabled = true
) => {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const normalizedKeys = keys.map((k) => k.toLowerCase());

      const requiresCtrl = normalizedKeys.includes('ctrl');
      const requiresAlt = normalizedKeys.includes('alt');
      const requiresShift = normalizedKeys.includes('shift');
      const requiresMeta = normalizedKeys.includes('meta');

      if (requiresCtrl !== event.ctrlKey) return;
      if (requiresAlt !== event.altKey) return;
      if (requiresShift !== event.shiftKey) return;
      if (requiresMeta !== event.metaKey) return;

      const mainKeys = normalizedKeys.filter(
        (k) => !['ctrl', 'alt', 'shift', 'meta'].includes(k)
      );

      if (mainKeys.includes(event.key.toLowerCase())) {
        event.preventDefault();
        callback();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [keys, callback, enabled]);
};

export default useKeyboardShortcuts;

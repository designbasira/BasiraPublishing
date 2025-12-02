/**
 * KeyboardShortcutsHelp - Modal d'aide pour les raccourcis clavier
 *
 * UX-004: Raccourcis clavier
 *
 * Ce composant affiche:
 * - Liste de tous les raccourcis disponibles
 * - Groupés par catégorie
 * - Recherche de raccourci
 * - Option pour personnaliser
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Search, Keyboard, Command, Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  keyboardShortcutService,
  ShortcutGroup,
} from '../../services/keyboard/KeyboardShortcutService';
import { useShortcut } from '../../hooks/useKeyboardShortcuts';

interface KeyboardShortcutsHelpProps {
  isOpen: boolean;
  onClose: () => void;
}

export const KeyboardShortcutsHelp: React.FC<KeyboardShortcutsHelpProps> = ({
  isOpen,
  onClose,
}) => {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [groups, setGroups] = useState<ShortcutGroup[]>([]);

  // Charger les raccourcis
  useEffect(() => {
    if (isOpen) {
      setGroups(keyboardShortcutService.getGrouped());
    }
  }, [isOpen]);

  // Filtrer les raccourcis
  const filteredGroups = useMemo(() => {
    if (!searchQuery.trim()) return groups;

    const query = searchQuery.toLowerCase();

    return groups
      .map((group) => ({
        ...group,
        shortcuts: group.shortcuts.filter(
          (s) =>
            s.description.toLowerCase().includes(query) ||
            s.keys.join(' ').toLowerCase().includes(query)
        ),
      }))
      .filter((group) => group.shortcuts.length > 0);
  }, [groups, searchQuery]);

  // Fermer avec Escape
  useShortcut(['escape'], onClose, { enabled: isOpen, global: true });

  // Icône de catégorie
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'navigation':
        return '🧭';
      case 'editing':
        return '✏️';
      case 'actions':
        return '⚡';
      case 'view':
        return '👁️';
      case 'help':
        return '❓';
      default:
        return '⌨️';
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="w-full max-w-2xl max-h-[80vh] bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Keyboard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Raccourcis clavier
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Accélérez votre workflow
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search */}
          <div className="p-4 border-b dark:border-gray-700">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un raccourci..."
                className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-700 border-0 rounded-lg focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 text-gray-900 dark:text-white placeholder-gray-500"
                autoFocus
              />
            </div>
          </div>

          {/* Shortcuts list */}
          <div className="overflow-y-auto max-h-[calc(80vh-180px)] p-4 space-y-6">
            {filteredGroups.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <Info className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Aucun raccourci trouvé</p>
                <p className="text-sm">Essayez une autre recherche</p>
              </div>
            ) : (
              filteredGroups.map((group) => (
                <div key={group.category}>
                  {/* Category header */}
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white mb-3">
                    <span>{getCategoryIcon(group.category)}</span>
                    {group.label}
                  </h3>

                  {/* Shortcuts */}
                  <div className="space-y-2">
                    {group.shortcuts.map((shortcut) => (
                      <div
                        key={shortcut.id}
                        className={`
                          flex items-center justify-between p-3 rounded-lg
                          ${shortcut.enabled
                            ? 'bg-gray-50 dark:bg-gray-700/50'
                            : 'bg-gray-100 dark:bg-gray-800 opacity-50'}
                        `}
                      >
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          {shortcut.description}
                        </span>
                        <kbd className="inline-flex items-center gap-1 px-2 py-1 bg-gray-200 dark:bg-gray-600 rounded text-xs font-mono text-gray-700 dark:text-gray-200">
                          {shortcut.keys.map((key, index) => (
                            <React.Fragment key={key}>
                              {index > 0 && <span className="text-gray-400">+</span>}
                              <span className="px-1 py-0.5 bg-white dark:bg-gray-700 rounded shadow-sm">
                                {keyboardShortcutService.formatKeys([key])}
                              </span>
                            </React.Fragment>
                          ))}
                        </kbd>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="p-4 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
            <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-2">
                <Command className="w-4 h-4" />
                <span>
                  Appuyez sur{' '}
                  <kbd className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-700 rounded text-xs">
                    Ctrl
                  </kbd>{' '}
                  +{' '}
                  <kbd className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-700 rounded text-xs">
                    /
                  </kbd>{' '}
                  pour afficher cette aide
                </span>
              </div>
              <button
                onClick={onClose}
                className="px-3 py-1.5 text-sm text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
              >
                Fermer
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

/**
 * KeyboardShortcutHint - Affiche un hint de raccourci
 */
interface KeyboardShortcutHintProps {
  keys: string[];
  className?: string;
}

export const KeyboardShortcutHint: React.FC<KeyboardShortcutHintProps> = ({
  keys,
  className = '',
}) => {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`}>
      {keys.map((key, index) => (
        <React.Fragment key={key}>
          {index > 0 && <span className="text-gray-400 text-xs">+</span>}
          <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs rounded font-mono">
            {keyboardShortcutService.formatKeys([key])}
          </kbd>
        </React.Fragment>
      ))}
    </span>
  );
};

/**
 * Hook pour afficher/masquer l'aide des raccourcis
 */
export const useKeyboardShortcutsHelp = () => {
  const [isOpen, setIsOpen] = useState(false);

  // Raccourci pour ouvrir l'aide
  useShortcut(['ctrl', '/'], () => setIsOpen(true), { global: true });

  return {
    isOpen,
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
    toggle: () => setIsOpen((prev) => !prev),
    HelpModal: () => (
      <KeyboardShortcutsHelp isOpen={isOpen} onClose={() => setIsOpen(false)} />
    ),
  };
};

export default KeyboardShortcutsHelp;

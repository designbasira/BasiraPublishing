/**
 * KeyboardShortcutService - Service de gestion des raccourcis clavier
 *
 * UX-004: Raccourcis clavier
 *
 * Ce service gère:
 * - Enregistrement des raccourcis
 * - Détection des combinaisons de touches
 * - Préférences utilisateur
 * - Aide et documentation des raccourcis
 */

// Types
export interface KeyboardShortcut {
  id: string;
  keys: string[]; // Ex: ['ctrl', 'shift', 'p']
  description: string;
  category: ShortcutCategory;
  action: () => void;
  enabled?: boolean;
  global?: boolean; // Fonctionne même dans les inputs
}

export type ShortcutCategory =
  | 'navigation'
  | 'editing'
  | 'actions'
  | 'view'
  | 'help';

export interface ShortcutGroup {
  category: ShortcutCategory;
  label: string;
  shortcuts: KeyboardShortcut[];
}

// Mapping des touches spéciales
const KEY_ALIASES: Record<string, string[]> = {
  ctrl: ['Control', 'ctrl'],
  alt: ['Alt', 'alt'],
  shift: ['Shift', 'shift'],
  meta: ['Meta', 'cmd', 'command', 'win'],
  enter: ['Enter'],
  escape: ['Escape', 'Esc'],
  space: [' ', 'Space'],
  tab: ['Tab'],
  backspace: ['Backspace'],
  delete: ['Delete'],
  arrowup: ['ArrowUp', 'Up'],
  arrowdown: ['ArrowDown', 'Down'],
  arrowleft: ['ArrowLeft', 'Left'],
  arrowright: ['ArrowRight', 'Right'],
};

// Labels pour l'affichage
const KEY_LABELS: Record<string, string> = {
  ctrl: 'Ctrl',
  alt: 'Alt',
  shift: 'Shift',
  meta: navigator.platform.includes('Mac') ? '⌘' : 'Win',
  enter: '↵',
  escape: 'Esc',
  space: 'Espace',
  tab: 'Tab',
  backspace: '⌫',
  delete: 'Suppr',
  arrowup: '↑',
  arrowdown: '↓',
  arrowleft: '←',
  arrowright: '→',
};

// Catégories avec labels
const CATEGORY_LABELS: Record<ShortcutCategory, string> = {
  navigation: 'Navigation',
  editing: 'Édition',
  actions: 'Actions',
  view: 'Affichage',
  help: 'Aide',
};

/**
 * Service de raccourcis clavier
 */
class KeyboardShortcutService {
  private shortcuts: Map<string, KeyboardShortcut> = new Map();
  private pressedKeys: Set<string> = new Set();
  private enabled = true;
  private listeners: Array<(event: KeyboardEvent) => void> = [];

  constructor() {
    this.init();
  }

  /**
   * Initialiser le service
   */
  private init(): void {
    // Écouter les événements clavier
    document.addEventListener('keydown', this.handleKeyDown.bind(this));
    document.addEventListener('keyup', this.handleKeyUp.bind(this));

    // Réinitialiser les touches pressées quand la fenêtre perd le focus
    window.addEventListener('blur', () => {
      this.pressedKeys.clear();
    });

    // Charger les préférences
    this.loadPreferences();
  }

  /**
   * Gérer l'appui sur une touche
   */
  private handleKeyDown(event: KeyboardEvent): void {
    if (!this.enabled) return;

    // Ajouter la touche aux touches pressées
    this.pressedKeys.add(event.key.toLowerCase());

    // Vérifier si on est dans un input (sauf si le shortcut est global)
    const isInInput =
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLTextAreaElement ||
      (event.target as HTMLElement).isContentEditable;

    // Parcourir les raccourcis enregistrés
    for (const shortcut of this.shortcuts.values()) {
      if (!shortcut.enabled) continue;
      if (isInInput && !shortcut.global) continue;

      if (this.matchesShortcut(event, shortcut.keys)) {
        event.preventDefault();
        event.stopPropagation();
        shortcut.action();
        return;
      }
    }
  }

  /**
   * Gérer le relâchement d'une touche
   */
  private handleKeyUp(event: KeyboardEvent): void {
    this.pressedKeys.delete(event.key.toLowerCase());
  }

  /**
   * Vérifier si l'événement correspond au raccourci
   */
  private matchesShortcut(event: KeyboardEvent, keys: string[]): boolean {
    const normalizedKeys = keys.map((k) => k.toLowerCase());

    // Vérifier les modificateurs
    const requiresCtrl = normalizedKeys.includes('ctrl');
    const requiresAlt = normalizedKeys.includes('alt');
    const requiresShift = normalizedKeys.includes('shift');
    const requiresMeta = normalizedKeys.includes('meta');

    if (requiresCtrl !== event.ctrlKey) return false;
    if (requiresAlt !== event.altKey) return false;
    if (requiresShift !== event.shiftKey) return false;
    if (requiresMeta !== event.metaKey) return false;

    // Vérifier la touche principale
    const mainKeys = normalizedKeys.filter(
      (k) => !['ctrl', 'alt', 'shift', 'meta'].includes(k)
    );

    if (mainKeys.length === 0) return false;

    const eventKey = event.key.toLowerCase();

    return mainKeys.some((key) => {
      // Vérifier les alias
      const aliases = KEY_ALIASES[key];
      if (aliases) {
        return aliases.some((alias) => alias.toLowerCase() === eventKey);
      }
      return key === eventKey;
    });
  }

  /**
   * Enregistrer un raccourci
   */
  register(shortcut: KeyboardShortcut): void {
    this.shortcuts.set(shortcut.id, {
      ...shortcut,
      enabled: shortcut.enabled !== false,
    });
  }

  /**
   * Enregistrer plusieurs raccourcis
   */
  registerMany(shortcuts: KeyboardShortcut[]): void {
    shortcuts.forEach((shortcut) => this.register(shortcut));
  }

  /**
   * Supprimer un raccourci
   */
  unregister(id: string): void {
    this.shortcuts.delete(id);
  }

  /**
   * Activer/désactiver un raccourci
   */
  setEnabled(id: string, enabled: boolean): void {
    const shortcut = this.shortcuts.get(id);
    if (shortcut) {
      shortcut.enabled = enabled;
    }
  }

  /**
   * Activer/désactiver tous les raccourcis
   */
  setAllEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  /**
   * Obtenir un raccourci par ID
   */
  get(id: string): KeyboardShortcut | undefined {
    return this.shortcuts.get(id);
  }

  /**
   * Obtenir tous les raccourcis
   */
  getAll(): KeyboardShortcut[] {
    return Array.from(this.shortcuts.values());
  }

  /**
   * Obtenir les raccourcis par catégorie
   */
  getByCategory(category: ShortcutCategory): KeyboardShortcut[] {
    return this.getAll().filter((s) => s.category === category);
  }

  /**
   * Obtenir les raccourcis groupés par catégorie
   */
  getGrouped(): ShortcutGroup[] {
    const categories: ShortcutCategory[] = ['navigation', 'editing', 'actions', 'view', 'help'];

    return categories
      .map((category) => ({
        category,
        label: CATEGORY_LABELS[category],
        shortcuts: this.getByCategory(category),
      }))
      .filter((group) => group.shortcuts.length > 0);
  }

  /**
   * Formater les touches pour l'affichage
   */
  formatKeys(keys: string[]): string {
    return keys
      .map((key) => KEY_LABELS[key.toLowerCase()] || key.toUpperCase())
      .join(' + ');
  }

  /**
   * Charger les préférences utilisateur
   */
  private loadPreferences(): void {
    const stored = localStorage.getItem('keyboard-shortcuts');
    if (stored) {
      try {
        const prefs = JSON.parse(stored);
        // Appliquer les préférences (raccourcis désactivés)
        if (prefs.disabled) {
          prefs.disabled.forEach((id: string) => {
            this.setEnabled(id, false);
          });
        }
      } catch {
        // Ignorer les erreurs de parsing
      }
    }
  }

  /**
   * Sauvegarder les préférences
   */
  savePreferences(): void {
    const disabled = this.getAll()
      .filter((s) => !s.enabled)
      .map((s) => s.id);

    localStorage.setItem('keyboard-shortcuts', JSON.stringify({ disabled }));
  }

  /**
   * Réinitialiser les préférences
   */
  resetPreferences(): void {
    localStorage.removeItem('keyboard-shortcuts');
    this.shortcuts.forEach((shortcut) => {
      shortcut.enabled = true;
    });
  }

  /**
   * Simuler un raccourci (pour les tests)
   */
  simulate(keys: string[]): void {
    const event = new KeyboardEvent('keydown', {
      key: keys[keys.length - 1],
      ctrlKey: keys.includes('ctrl'),
      altKey: keys.includes('alt'),
      shiftKey: keys.includes('shift'),
      metaKey: keys.includes('meta'),
      bubbles: true,
    });

    this.handleKeyDown(event);
  }
}

export const keyboardShortcutService = new KeyboardShortcutService();

// Raccourcis par défaut
export const DEFAULT_SHORTCUTS: Omit<KeyboardShortcut, 'action'>[] = [
  // Navigation
  {
    id: 'go-dashboard',
    keys: ['alt', 'd'],
    description: 'Aller au tableau de bord',
    category: 'navigation',
  },
  {
    id: 'go-create',
    keys: ['alt', 'n'],
    description: 'Créer un nouveau post',
    category: 'navigation',
  },
  {
    id: 'go-media',
    keys: ['alt', 'm'],
    description: 'Aller à la médiathèque',
    category: 'navigation',
  },
  {
    id: 'go-accounts',
    keys: ['alt', 'a'],
    description: 'Aller aux comptes connectés',
    category: 'navigation',
  },
  {
    id: 'go-analytics',
    keys: ['alt', 's'],
    description: 'Aller aux statistiques',
    category: 'navigation',
  },
  {
    id: 'go-settings',
    keys: ['alt', ','],
    description: 'Aller aux paramètres',
    category: 'navigation',
  },

  // Édition
  {
    id: 'save-draft',
    keys: ['ctrl', 's'],
    description: 'Sauvegarder le brouillon',
    category: 'editing',
    global: true,
  },
  {
    id: 'publish',
    keys: ['ctrl', 'enter'],
    description: 'Publier le post',
    category: 'editing',
    global: true,
  },
  {
    id: 'schedule',
    keys: ['ctrl', 'shift', 'enter'],
    description: 'Programmer le post',
    category: 'editing',
    global: true,
  },
  {
    id: 'add-media',
    keys: ['ctrl', 'u'],
    description: 'Ajouter un média',
    category: 'editing',
  },
  {
    id: 'add-emoji',
    keys: ['ctrl', 'e'],
    description: 'Insérer un emoji',
    category: 'editing',
  },

  // Actions
  {
    id: 'search',
    keys: ['ctrl', 'k'],
    description: 'Recherche rapide',
    category: 'actions',
    global: true,
  },
  {
    id: 'refresh',
    keys: ['ctrl', 'r'],
    description: 'Actualiser les données',
    category: 'actions',
  },
  {
    id: 'sync',
    keys: ['ctrl', 'shift', 's'],
    description: 'Synchroniser maintenant',
    category: 'actions',
  },

  // Affichage
  {
    id: 'toggle-sidebar',
    keys: ['ctrl', 'b'],
    description: 'Afficher/masquer la barre latérale',
    category: 'view',
  },
  {
    id: 'toggle-theme',
    keys: ['ctrl', 'shift', 't'],
    description: 'Changer de thème (clair/sombre)',
    category: 'view',
  },
  {
    id: 'fullscreen',
    keys: ['f11'],
    description: 'Plein écran',
    category: 'view',
    global: true,
  },

  // Aide
  {
    id: 'show-shortcuts',
    keys: ['ctrl', '/'],
    description: 'Afficher les raccourcis clavier',
    category: 'help',
    global: true,
  },
  {
    id: 'show-help',
    keys: ['f1'],
    description: 'Afficher l\'aide',
    category: 'help',
    global: true,
  },
];

export default keyboardShortcutService;

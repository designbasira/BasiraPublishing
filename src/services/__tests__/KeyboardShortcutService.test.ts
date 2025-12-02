/**
 * Tests pour KeyboardShortcutService
 *
 * TEST-001: Tests pour les services
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  keyboardShortcutService,
  KeyboardShortcut,
} from '../keyboard/KeyboardShortcutService';

describe('KeyboardShortcutService', () => {
  beforeEach(() => {
    // Nettoyer les raccourcis entre les tests
    keyboardShortcutService.getAll().forEach((s) => {
      keyboardShortcutService.unregister(s.id);
    });
  });

  describe('register', () => {
    it('devrait enregistrer un nouveau raccourci', () => {
      const shortcut: KeyboardShortcut = {
        id: 'test-shortcut',
        keys: ['ctrl', 'a'],
        description: 'Test shortcut',
        category: 'actions',
        action: vi.fn(),
        enabled: true,
      };

      keyboardShortcutService.register(shortcut);

      const registered = keyboardShortcutService.get('test-shortcut');
      expect(registered).toBeDefined();
      expect(registered?.keys).toEqual(['ctrl', 'a']);
    });

    it('devrait écraser un raccourci existant avec le même ID', () => {
      const shortcut1: KeyboardShortcut = {
        id: 'test-shortcut',
        keys: ['ctrl', 'a'],
        description: 'First',
        category: 'actions',
        action: vi.fn(),
      };

      const shortcut2: KeyboardShortcut = {
        id: 'test-shortcut',
        keys: ['ctrl', 'b'],
        description: 'Second',
        category: 'actions',
        action: vi.fn(),
      };

      keyboardShortcutService.register(shortcut1);
      keyboardShortcutService.register(shortcut2);

      const registered = keyboardShortcutService.get('test-shortcut');
      expect(registered?.description).toBe('Second');
      expect(registered?.keys).toEqual(['ctrl', 'b']);
    });
  });

  describe('unregister', () => {
    it('devrait supprimer un raccourci', () => {
      const shortcut: KeyboardShortcut = {
        id: 'test-shortcut',
        keys: ['ctrl', 'a'],
        description: 'Test',
        category: 'actions',
        action: vi.fn(),
      };

      keyboardShortcutService.register(shortcut);
      keyboardShortcutService.unregister('test-shortcut');

      expect(keyboardShortcutService.get('test-shortcut')).toBeUndefined();
    });
  });

  describe('setEnabled', () => {
    it('devrait activer/désactiver un raccourci', () => {
      const shortcut: KeyboardShortcut = {
        id: 'test-shortcut',
        keys: ['ctrl', 'a'],
        description: 'Test',
        category: 'actions',
        action: vi.fn(),
        enabled: true,
      };

      keyboardShortcutService.register(shortcut);
      keyboardShortcutService.setEnabled('test-shortcut', false);

      const registered = keyboardShortcutService.get('test-shortcut');
      expect(registered?.enabled).toBe(false);
    });
  });

  describe('getByCategory', () => {
    it('devrait retourner les raccourcis par catégorie', () => {
      keyboardShortcutService.register({
        id: 'nav-1',
        keys: ['alt', 'a'],
        description: 'Nav 1',
        category: 'navigation',
        action: vi.fn(),
      });

      keyboardShortcutService.register({
        id: 'action-1',
        keys: ['ctrl', 'a'],
        description: 'Action 1',
        category: 'actions',
        action: vi.fn(),
      });

      keyboardShortcutService.register({
        id: 'nav-2',
        keys: ['alt', 'b'],
        description: 'Nav 2',
        category: 'navigation',
        action: vi.fn(),
      });

      const navShortcuts = keyboardShortcutService.getByCategory('navigation');
      expect(navShortcuts).toHaveLength(2);
      expect(navShortcuts.map((s) => s.id)).toContain('nav-1');
      expect(navShortcuts.map((s) => s.id)).toContain('nav-2');
    });
  });

  describe('formatKeys', () => {
    it('devrait formater les touches correctement', () => {
      expect(keyboardShortcutService.formatKeys(['ctrl', 'a'])).toBe('Ctrl + A');
      expect(keyboardShortcutService.formatKeys(['shift', 'enter'])).toBe('Shift + ↵');
      expect(keyboardShortcutService.formatKeys(['alt', 'arrowup'])).toBe('Alt + ↑');
    });
  });

  describe('getGrouped', () => {
    it('devrait grouper les raccourcis par catégorie', () => {
      keyboardShortcutService.register({
        id: 'nav-1',
        keys: ['alt', 'a'],
        description: 'Nav',
        category: 'navigation',
        action: vi.fn(),
      });

      keyboardShortcutService.register({
        id: 'action-1',
        keys: ['ctrl', 'a'],
        description: 'Action',
        category: 'actions',
        action: vi.fn(),
      });

      const grouped = keyboardShortcutService.getGrouped();

      expect(grouped.length).toBeGreaterThan(0);

      const navGroup = grouped.find((g) => g.category === 'navigation');
      const actionsGroup = grouped.find((g) => g.category === 'actions');

      expect(navGroup).toBeDefined();
      expect(actionsGroup).toBeDefined();
    });
  });
});

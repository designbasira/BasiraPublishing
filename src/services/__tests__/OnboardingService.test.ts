/**
 * Tests pour OnboardingService
 *
 * TEST-001: Tests pour les services
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { onboardingService, DEFAULT_TOURS } from '../onboarding/OnboardingService';

describe('OnboardingService', () => {
  beforeEach(() => {
    // Réinitialiser le localStorage et la progression
    localStorage.clear();
    onboardingService.resetProgress();
  });

  describe('getTour', () => {
    it('devrait retourner un tour par ID', () => {
      const tour = onboardingService.getTour('welcome');

      expect(tour).toBeDefined();
      expect(tour?.id).toBe('welcome');
      expect(tour?.steps.length).toBeGreaterThan(0);
    });

    it('devrait retourner undefined pour un tour inexistant', () => {
      const tour = onboardingService.getTour('non-existent');

      expect(tour).toBeUndefined();
    });
  });

  describe('getAllTours', () => {
    it('devrait retourner tous les tours', () => {
      const tours = onboardingService.getAllTours();

      expect(tours.length).toBeGreaterThanOrEqual(DEFAULT_TOURS.length);
    });
  });

  describe('startTour', () => {
    it('devrait démarrer un tour existant', () => {
      const tour = onboardingService.startTour('welcome');

      expect(tour).toBeDefined();
      expect(tour?.id).toBe('welcome');

      const progress = onboardingService.getProgress();
      expect(progress.currentTour).toBe('welcome');
      expect(progress.currentStep).toBe(0);
    });

    it('devrait retourner null pour un tour inexistant', () => {
      const tour = onboardingService.startTour('non-existent');

      expect(tour).toBeNull();
    });
  });

  describe('nextStep / prevStep', () => {
    it('devrait naviguer entre les étapes', () => {
      onboardingService.startTour('welcome');

      const step1 = onboardingService.getCurrentStep();
      expect(step1?.id).toBe('welcome-intro');

      const step2 = onboardingService.nextStep();
      expect(step2?.id).toBe('welcome-sidebar');

      const step1Again = onboardingService.prevStep();
      expect(step1Again?.id).toBe('welcome-intro');
    });

    it('devrait terminer le tour à la dernière étape', () => {
      onboardingService.startTour('welcome');
      const tour = onboardingService.getTour('welcome')!;

      // Aller jusqu'à la fin
      for (let i = 0; i < tour.steps.length; i++) {
        onboardingService.nextStep();
      }

      // Le tour devrait être complété
      expect(onboardingService.isTourCompleted('welcome')).toBe(true);
    });

    it('devrait retourner null si au début et prevStep', () => {
      onboardingService.startTour('welcome');

      const result = onboardingService.prevStep();
      expect(result).toBeNull();
    });
  });

  describe('completeTour', () => {
    it('devrait marquer un tour comme complété', () => {
      onboardingService.startTour('welcome');
      onboardingService.completeTour('welcome');

      expect(onboardingService.isTourCompleted('welcome')).toBe(true);

      const progress = onboardingService.getProgress();
      expect(progress.completedTours).toContain('welcome');
      expect(progress.currentTour).toBeUndefined();
    });
  });

  describe('skipTour', () => {
    it('devrait marquer un tour comme sauté', () => {
      onboardingService.startTour('welcome');
      onboardingService.skipTour('welcome');

      expect(onboardingService.isTourSkipped('welcome')).toBe(true);

      const progress = onboardingService.getProgress();
      expect(progress.skippedTours).toContain('welcome');
    });
  });

  describe('getTourForPage', () => {
    it('devrait retourner le bon tour pour une page', () => {
      // Réinitialiser pour avoir firstVisit = true
      onboardingService.resetProgress();

      const tour = onboardingService.getTourForPage('/dashboard');

      // Devrait retourner le tour de bienvenue en première visite
      expect(tour).toBeDefined();
    });

    it('ne devrait pas retourner un tour déjà complété', () => {
      onboardingService.completeTour('welcome');

      const tour = onboardingService.getTourForPage('/dashboard');

      // Le tour welcome est complété, donc autre tour ou null
      expect(tour?.id).not.toBe('welcome');
    });
  });

  describe('resetProgress', () => {
    it('devrait réinitialiser toute la progression', () => {
      onboardingService.startTour('welcome');
      onboardingService.completeTour('welcome');

      onboardingService.resetProgress();

      const progress = onboardingService.getProgress();
      expect(progress.completedTours).toHaveLength(0);
      expect(progress.skippedTours).toHaveLength(0);
      expect(progress.firstVisit).toBe(true);
    });
  });

  describe('resetTour', () => {
    it('devrait réinitialiser un tour spécifique', () => {
      onboardingService.completeTour('welcome');

      onboardingService.resetTour('welcome');

      expect(onboardingService.isTourCompleted('welcome')).toBe(false);
    });
  });

  describe('getStats', () => {
    it('devrait retourner les bonnes statistiques', () => {
      onboardingService.completeTour('welcome');
      onboardingService.skipTour('create-post');

      const stats = onboardingService.getStats();

      expect(stats.completed).toBe(1);
      expect(stats.skipped).toBe(1);
      expect(stats.total).toBeGreaterThan(0);
      expect(stats.percentage).toBeGreaterThan(0);
    });
  });

  describe('isFirstVisit', () => {
    it('devrait indiquer si c\'est la première visite', () => {
      expect(onboardingService.isFirstVisit()).toBe(true);

      onboardingService.completeTour('welcome');

      expect(onboardingService.isFirstVisit()).toBe(false);
    });
  });

  describe('registerTour', () => {
    it('devrait permettre d\'enregistrer un tour personnalisé', () => {
      onboardingService.registerTour({
        id: 'custom-tour',
        name: 'Custom Tour',
        steps: [
          {
            id: 'step-1',
            target: 'body',
            title: 'Step 1',
            content: 'Content',
          },
        ],
      });

      const tour = onboardingService.getTour('custom-tour');
      expect(tour).toBeDefined();
      expect(tour?.name).toBe('Custom Tour');
    });
  });
});

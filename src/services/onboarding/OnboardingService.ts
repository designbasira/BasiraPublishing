/**
 * OnboardingService - Service pour les tutoriels d'onboarding
 *
 * UX-003: Tutoriels interactifs (onboarding)
 *
 * Ce service gère:
 * - Définition des tours guidés
 * - Progression de l'utilisateur
 * - Stockage de l'état d'onboarding
 * - Points focaux et tooltips
 */

// Types
export interface OnboardingStep {
  id: string;
  target: string; // Sélecteur CSS
  title: string;
  content: string;
  placement?: 'top' | 'bottom' | 'left' | 'right' | 'center';
  action?: {
    type: 'click' | 'input' | 'wait' | 'custom';
    value?: string;
  };
  highlightPadding?: number;
  disableInteraction?: boolean;
  showSkip?: boolean;
  showProgress?: boolean;
  nextLabel?: string;
  prevLabel?: string;
}

export interface OnboardingTour {
  id: string;
  name: string;
  description?: string;
  steps: OnboardingStep[];
  triggerPage?: string;
  triggerOnFirstVisit?: boolean;
  priority?: number;
}

export interface OnboardingProgress {
  completedTours: string[];
  currentTour?: string;
  currentStep?: number;
  skippedTours: string[];
  firstVisit: boolean;
  lastSeenAt: string;
}

// Tours d'onboarding par défaut
export const DEFAULT_TOURS: OnboardingTour[] = [
  {
    id: 'welcome',
    name: 'Bienvenue sur BasiraPublishing',
    description: 'Découvrez les fonctionnalités principales',
    triggerOnFirstVisit: true,
    priority: 1,
    steps: [
      {
        id: 'welcome-intro',
        target: 'body',
        title: 'Bienvenue sur BasiraPublishing ! 🎉',
        content: 'Nous allons vous guider à travers les fonctionnalités principales de l\'application. Ce tutoriel ne prendra que quelques minutes.',
        placement: 'center',
        showSkip: true,
        nextLabel: 'Commencer',
      },
      {
        id: 'welcome-sidebar',
        target: '[data-tour="sidebar"]',
        title: 'Navigation',
        content: 'Utilisez la barre latérale pour naviguer entre les différentes sections de l\'application.',
        placement: 'right',
        highlightPadding: 8,
      },
      {
        id: 'welcome-create',
        target: '[data-tour="create-post"]',
        title: 'Créer un post',
        content: 'Cliquez ici pour créer votre premier post. Vous pourrez le publier sur plusieurs réseaux sociaux en même temps.',
        placement: 'bottom',
        highlightPadding: 4,
      },
      {
        id: 'welcome-accounts',
        target: '[data-tour="accounts"]',
        title: 'Connectez vos comptes',
        content: 'Avant de publier, connectez vos comptes de réseaux sociaux. C\'est rapide et sécurisé.',
        placement: 'right',
      },
      {
        id: 'welcome-analytics',
        target: '[data-tour="analytics"]',
        title: 'Suivez vos performances',
        content: 'Analysez les performances de vos publications avec des statistiques détaillées.',
        placement: 'right',
      },
      {
        id: 'welcome-complete',
        target: 'body',
        title: 'Vous êtes prêt ! 🚀',
        content: 'Vous connaissez maintenant les bases de BasiraPublishing. N\'hésitez pas à explorer et à découvrir toutes les fonctionnalités !',
        placement: 'center',
        nextLabel: 'Terminer',
      },
    ],
  },
  {
    id: 'create-post',
    name: 'Créer votre premier post',
    triggerPage: '/creer',
    steps: [
      {
        id: 'create-intro',
        target: '[data-tour="post-editor"]',
        title: 'Éditeur de post',
        content: 'C\'est ici que vous rédigez votre contenu. Vous pouvez ajouter du texte, des emojis et des hashtags.',
        placement: 'bottom',
      },
      {
        id: 'create-media',
        target: '[data-tour="media-upload"]',
        title: 'Ajouter des médias',
        content: 'Glissez-déposez vos images ou vidéos ici. Elles seront automatiquement optimisées pour chaque plateforme.',
        placement: 'bottom',
      },
      {
        id: 'create-platforms',
        target: '[data-tour="platform-select"]',
        title: 'Choisir les plateformes',
        content: 'Sélectionnez les réseaux sociaux sur lesquels vous souhaitez publier. Vous pouvez personnaliser le contenu pour chaque plateforme.',
        placement: 'left',
      },
      {
        id: 'create-schedule',
        target: '[data-tour="schedule"]',
        title: 'Planifier la publication',
        content: 'Publiez immédiatement ou programmez votre post pour plus tard. Nous vous suggérons les meilleurs moments pour publier.',
        placement: 'top',
      },
      {
        id: 'create-preview',
        target: '[data-tour="preview"]',
        title: 'Prévisualiser',
        content: 'Vérifiez à quoi ressemblera votre post sur chaque plateforme avant de le publier.',
        placement: 'left',
      },
    ],
  },
  {
    id: 'connect-accounts',
    name: 'Connecter vos comptes',
    triggerPage: '/comptes',
    steps: [
      {
        id: 'accounts-list',
        target: '[data-tour="accounts-list"]',
        title: 'Vos comptes connectés',
        content: 'Ici s\'affichent tous vos comptes de réseaux sociaux connectés. Vous pouvez en ajouter autant que vous le souhaitez.',
        placement: 'bottom',
      },
      {
        id: 'accounts-add',
        target: '[data-tour="add-account"]',
        title: 'Ajouter un compte',
        content: 'Cliquez sur le réseau social que vous souhaitez connecter. Vous serez redirigé vers leur page de connexion sécurisée.',
        placement: 'bottom',
      },
      {
        id: 'accounts-security',
        target: '[data-tour="security-info"]',
        title: 'Sécurité des données',
        content: 'Vos identifiants sont stockés de manière sécurisée et chiffrée. Nous utilisons OAuth pour une connexion sécurisée.',
        placement: 'top',
      },
    ],
  },
  {
    id: 'analytics',
    name: 'Comprendre vos statistiques',
    triggerPage: '/analytics',
    steps: [
      {
        id: 'analytics-overview',
        target: '[data-tour="stats-overview"]',
        title: 'Vue d\'ensemble',
        content: 'Cette section affiche un résumé de vos performances sur tous vos comptes.',
        placement: 'bottom',
      },
      {
        id: 'analytics-charts',
        target: '[data-tour="charts"]',
        title: 'Graphiques d\'évolution',
        content: 'Suivez l\'évolution de vos statistiques dans le temps. Vous pouvez filtrer par période et par plateforme.',
        placement: 'top',
      },
      {
        id: 'analytics-export',
        target: '[data-tour="export"]',
        title: 'Exporter les données',
        content: 'Téléchargez vos statistiques au format CSV ou PDF pour les analyser plus en détail.',
        placement: 'left',
      },
    ],
  },
  {
    id: 'calendar',
    name: 'Utiliser le calendrier',
    triggerPage: '/dashboard',
    steps: [
      {
        id: 'calendar-view',
        target: '[data-tour="calendar"]',
        title: 'Calendrier de publication',
        content: 'Visualisez toutes vos publications programmées sur ce calendrier. Les couleurs indiquent le statut de chaque post.',
        placement: 'bottom',
      },
      {
        id: 'calendar-dragdrop',
        target: '[data-tour="calendar-events"]',
        title: 'Reprogrammer facilement',
        content: 'Glissez-déposez un post pour changer sa date de publication. C\'est aussi simple que ça !',
        placement: 'right',
      },
      {
        id: 'calendar-optimal',
        target: '[data-tour="optimal-times"]',
        title: 'Moments optimaux',
        content: 'Les créneaux verts indiquent les meilleurs moments pour publier selon les données de chaque plateforme.',
        placement: 'left',
      },
    ],
  },
];

/**
 * Service de gestion de l'onboarding
 */
class OnboardingService {
  private readonly STORAGE_KEY = 'basira-onboarding';
  private tours: Map<string, OnboardingTour> = new Map();
  private progress: OnboardingProgress;

  constructor() {
    this.progress = this.loadProgress();
    this.initializeTours();
  }

  /**
   * Initialiser les tours par défaut
   */
  private initializeTours(): void {
    DEFAULT_TOURS.forEach((tour) => {
      this.tours.set(tour.id, tour);
    });
  }

  /**
   * Charger la progression depuis le localStorage
   */
  private loadProgress(): OnboardingProgress {
    const stored = localStorage.getItem(this.STORAGE_KEY);

    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        // Ignore parsing errors
      }
    }

    return {
      completedTours: [],
      skippedTours: [],
      firstVisit: true,
      lastSeenAt: new Date().toISOString(),
    };
  }

  /**
   * Sauvegarder la progression
   */
  private saveProgress(): void {
    this.progress.lastSeenAt = new Date().toISOString();
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.progress));
  }

  /**
   * Enregistrer un tour personnalisé
   */
  registerTour(tour: OnboardingTour): void {
    this.tours.set(tour.id, tour);
  }

  /**
   * Obtenir un tour par ID
   */
  getTour(tourId: string): OnboardingTour | undefined {
    return this.tours.get(tourId);
  }

  /**
   * Obtenir tous les tours
   */
  getAllTours(): OnboardingTour[] {
    return Array.from(this.tours.values());
  }

  /**
   * Vérifier si un tour est complété
   */
  isTourCompleted(tourId: string): boolean {
    return this.progress.completedTours.includes(tourId);
  }

  /**
   * Vérifier si un tour a été sauté
   */
  isTourSkipped(tourId: string): boolean {
    return this.progress.skippedTours.includes(tourId);
  }

  /**
   * Obtenir le tour à afficher pour une page
   */
  getTourForPage(path: string): OnboardingTour | null {
    // Trouver les tours pour cette page qui ne sont pas complétés ou sautés
    const eligibleTours = Array.from(this.tours.values())
      .filter((tour) => {
        if (this.isTourCompleted(tour.id) || this.isTourSkipped(tour.id)) {
          return false;
        }

        if (tour.triggerPage && path.startsWith(tour.triggerPage)) {
          return true;
        }

        if (tour.triggerOnFirstVisit && this.progress.firstVisit) {
          return true;
        }

        return false;
      })
      .sort((a, b) => (a.priority || 10) - (b.priority || 10));

    return eligibleTours[0] || null;
  }

  /**
   * Démarrer un tour
   */
  startTour(tourId: string): OnboardingTour | null {
    const tour = this.tours.get(tourId);

    if (!tour) {
      console.warn(`[Onboarding] Tour not found: ${tourId}`);
      return null;
    }

    this.progress.currentTour = tourId;
    this.progress.currentStep = 0;
    this.saveProgress();

    return tour;
  }

  /**
   * Passer à l'étape suivante
   */
  nextStep(): OnboardingStep | null {
    if (!this.progress.currentTour || this.progress.currentStep === undefined) {
      return null;
    }

    const tour = this.tours.get(this.progress.currentTour);

    if (!tour) {
      return null;
    }

    const nextStepIndex = this.progress.currentStep + 1;

    if (nextStepIndex >= tour.steps.length) {
      this.completeTour(this.progress.currentTour);
      return null;
    }

    this.progress.currentStep = nextStepIndex;
    this.saveProgress();

    return tour.steps[nextStepIndex];
  }

  /**
   * Revenir à l'étape précédente
   */
  prevStep(): OnboardingStep | null {
    if (!this.progress.currentTour || this.progress.currentStep === undefined) {
      return null;
    }

    if (this.progress.currentStep === 0) {
      return null;
    }

    const tour = this.tours.get(this.progress.currentTour);

    if (!tour) {
      return null;
    }

    this.progress.currentStep -= 1;
    this.saveProgress();

    return tour.steps[this.progress.currentStep];
  }

  /**
   * Obtenir l'étape actuelle
   */
  getCurrentStep(): OnboardingStep | null {
    if (!this.progress.currentTour || this.progress.currentStep === undefined) {
      return null;
    }

    const tour = this.tours.get(this.progress.currentTour);

    if (!tour) {
      return null;
    }

    return tour.steps[this.progress.currentStep] || null;
  }

  /**
   * Marquer un tour comme complété
   */
  completeTour(tourId: string): void {
    if (!this.progress.completedTours.includes(tourId)) {
      this.progress.completedTours.push(tourId);
    }

    if (this.progress.currentTour === tourId) {
      this.progress.currentTour = undefined;
      this.progress.currentStep = undefined;
    }

    // Marquer la première visite comme terminée après le tour de bienvenue
    if (tourId === 'welcome') {
      this.progress.firstVisit = false;
    }

    this.saveProgress();
  }

  /**
   * Sauter un tour
   */
  skipTour(tourId: string): void {
    if (!this.progress.skippedTours.includes(tourId)) {
      this.progress.skippedTours.push(tourId);
    }

    if (this.progress.currentTour === tourId) {
      this.progress.currentTour = undefined;
      this.progress.currentStep = undefined;
    }

    // Marquer la première visite comme terminée même si sauté
    if (tourId === 'welcome') {
      this.progress.firstVisit = false;
    }

    this.saveProgress();
  }

  /**
   * Annuler le tour en cours
   */
  cancelCurrentTour(): void {
    if (this.progress.currentTour) {
      this.skipTour(this.progress.currentTour);
    }
  }

  /**
   * Obtenir la progression
   */
  getProgress(): OnboardingProgress {
    return { ...this.progress };
  }

  /**
   * Réinitialiser toute la progression
   */
  resetProgress(): void {
    this.progress = {
      completedTours: [],
      skippedTours: [],
      firstVisit: true,
      lastSeenAt: new Date().toISOString(),
    };
    this.saveProgress();
  }

  /**
   * Réinitialiser un tour spécifique
   */
  resetTour(tourId: string): void {
    this.progress.completedTours = this.progress.completedTours.filter((id) => id !== tourId);
    this.progress.skippedTours = this.progress.skippedTours.filter((id) => id !== tourId);
    this.saveProgress();
  }

  /**
   * Vérifier si c'est la première visite
   */
  isFirstVisit(): boolean {
    return this.progress.firstVisit;
  }

  /**
   * Statistiques de progression
   */
  getStats(): { total: number; completed: number; skipped: number; percentage: number } {
    const total = this.tours.size;
    const completed = this.progress.completedTours.length;
    const skipped = this.progress.skippedTours.length;

    return {
      total,
      completed,
      skipped,
      percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  }
}

export const onboardingService = new OnboardingService();
export default onboardingService;

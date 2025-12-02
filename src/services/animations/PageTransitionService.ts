/**
 * PageTransitionService - Service pour les animations de transition entre pages
 *
 * UX-001: Animations de transition entre les pages
 *
 * Ce service fournit:
 * - Variantes d'animation pour les transitions de pages
 * - Animations d'entrée/sortie configurables
 * - Préférences utilisateur (réduction des animations)
 * - Animations de composants réutilisables
 */

import { Variants, Transition } from 'motion/react';

// Types de transition disponibles
export type TransitionType =
  | 'fade'
  | 'slide-left'
  | 'slide-right'
  | 'slide-up'
  | 'slide-down'
  | 'scale'
  | 'flip'
  | 'rotate'
  | 'blur';

// Configuration de transition
export interface TransitionConfig {
  type: TransitionType;
  duration?: number;
  delay?: number;
  ease?: string | number[];
}

// Préférences utilisateur pour les animations
export interface AnimationPreferences {
  enabled: boolean;
  reducedMotion: boolean;
  speed: 'slow' | 'normal' | 'fast';
}

// Durées par vitesse
const DURATION_MAP = {
  slow: { enter: 0.6, exit: 0.4 },
  normal: { enter: 0.4, exit: 0.25 },
  fast: { enter: 0.25, exit: 0.15 },
};

// Easing functions
export const EASING = {
  // Standard easing
  default: [0.4, 0, 0.2, 1],
  // Entrées
  easeIn: [0.4, 0, 1, 1],
  // Sorties
  easeOut: [0, 0, 0.2, 1],
  // Entrées et sorties
  easeInOut: [0.4, 0, 0.2, 1],
  // Bounce
  bounce: [0.68, -0.55, 0.265, 1.55],
  // Elastic
  elastic: [0.175, 0.885, 0.32, 1.275],
  // Sharp
  sharp: [0.4, 0, 0.6, 1],
};

/**
 * Récupérer les préférences d'animation de l'utilisateur
 */
export const getAnimationPreferences = (): AnimationPreferences => {
  const stored = localStorage.getItem('animation-preferences');

  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      // Ignore parsing errors
    }
  }

  // Détecter les préférences système pour réduction des mouvements
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return {
    enabled: true,
    reducedMotion: prefersReducedMotion,
    speed: 'normal',
  };
};

/**
 * Sauvegarder les préférences d'animation
 */
export const saveAnimationPreferences = (prefs: AnimationPreferences): void => {
  localStorage.setItem('animation-preferences', JSON.stringify(prefs));
};

/**
 * Obtenir la durée selon les préférences
 */
const getDuration = (type: 'enter' | 'exit', customDuration?: number): number => {
  if (customDuration !== undefined) return customDuration;

  const prefs = getAnimationPreferences();

  if (!prefs.enabled || prefs.reducedMotion) {
    return 0;
  }

  return DURATION_MAP[prefs.speed][type];
};

/**
 * Variantes de page pour les transitions
 */
export const pageVariants: Record<TransitionType, Variants> = {
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },

  'slide-left': {
    initial: { opacity: 0, x: 50 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -50 },
  },

  'slide-right': {
    initial: { opacity: 0, x: -50 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 50 },
  },

  'slide-up': {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -30 },
  },

  'slide-down': {
    initial: { opacity: 0, y: -30 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 30 },
  },

  scale: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 1.1 },
  },

  flip: {
    initial: { opacity: 0, rotateY: -90 },
    animate: { opacity: 1, rotateY: 0 },
    exit: { opacity: 0, rotateY: 90 },
  },

  rotate: {
    initial: { opacity: 0, rotate: -10, scale: 0.95 },
    animate: { opacity: 1, rotate: 0, scale: 1 },
    exit: { opacity: 0, rotate: 10, scale: 0.95 },
  },

  blur: {
    initial: { opacity: 0, filter: 'blur(10px)' },
    animate: { opacity: 1, filter: 'blur(0px)' },
    exit: { opacity: 0, filter: 'blur(10px)' },
  },
};

/**
 * Obtenir les variantes de transition pour une page
 */
export const getPageTransition = (
  type: TransitionType = 'slide-up',
  config?: Partial<TransitionConfig>
): { variants: Variants; transition: Transition } => {
  const prefs = getAnimationPreferences();

  // Si animations désactivées ou réduction demandée
  if (!prefs.enabled || prefs.reducedMotion) {
    return {
      variants: {
        initial: { opacity: 1 },
        animate: { opacity: 1 },
        exit: { opacity: 1 },
      },
      transition: { duration: 0 },
    };
  }

  return {
    variants: pageVariants[type],
    transition: {
      duration: getDuration('enter', config?.duration),
      delay: config?.delay || 0,
      ease: config?.ease || EASING.default,
    },
  };
};

/**
 * Variantes pour les éléments de liste (stagger)
 */
export const listContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      staggerChildren: 0.05,
      staggerDirection: -1,
    },
  },
};

export const listItemVariants: Variants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 24,
    },
  },
  exit: {
    opacity: 0,
    y: -10,
    scale: 0.95,
  },
};

/**
 * Variantes pour les cartes
 */
export const cardVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 260,
      damping: 20,
    },
  },
  hover: {
    y: -5,
    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.15)',
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 25,
    },
  },
  tap: {
    scale: 0.98,
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 25,
    },
  },
};

/**
 * Variantes pour les boutons
 */
export const buttonVariants: Variants = {
  idle: { scale: 1 },
  hover: {
    scale: 1.03,
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 10,
    },
  },
  tap: {
    scale: 0.97,
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 10,
    },
  },
};

/**
 * Variantes pour les modales
 */
export const modalBackdropVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.2 },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.2, delay: 0.1 },
  },
};

export const modalContentVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.9,
    y: 20,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 25,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    y: 10,
    transition: { duration: 0.15 },
  },
};

/**
 * Variantes pour les notifications/toasts
 */
export const toastVariants: Variants = {
  hidden: {
    opacity: 0,
    x: 100,
    scale: 0.9,
  },
  visible: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 25,
    },
  },
  exit: {
    opacity: 0,
    x: 100,
    scale: 0.9,
    transition: { duration: 0.2 },
  },
};

/**
 * Variantes pour les tooltips
 */
export const tooltipVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.8,
    y: 5,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 500,
      damping: 30,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.8,
    y: 5,
    transition: { duration: 0.1 },
  },
};

/**
 * Variantes pour les accordéons/collapse
 */
export const accordionVariants: Variants = {
  collapsed: {
    height: 0,
    opacity: 0,
    transition: {
      height: { duration: 0.3, ease: EASING.easeInOut },
      opacity: { duration: 0.2 },
    },
  },
  expanded: {
    height: 'auto',
    opacity: 1,
    transition: {
      height: { duration: 0.3, ease: EASING.easeInOut },
      opacity: { duration: 0.3, delay: 0.1 },
    },
  },
};

/**
 * Variantes pour les menus déroulants
 */
export const dropdownVariants: Variants = {
  hidden: {
    opacity: 0,
    y: -10,
    scale: 0.95,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 25,
      staggerChildren: 0.05,
    },
  },
  exit: {
    opacity: 0,
    y: -10,
    scale: 0.95,
    transition: { duration: 0.15 },
  },
};

export const dropdownItemVariants: Variants = {
  hidden: { opacity: 0, x: -10 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 24,
    },
  },
};

/**
 * Variantes pour les skeleton loaders
 */
export const skeletonVariants: Variants = {
  loading: {
    opacity: [0.5, 1, 0.5],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

/**
 * Variantes pour les indicateurs de progression
 */
export const progressVariants: Variants = {
  hidden: { width: 0 },
  visible: (progress: number) => ({
    width: `${progress}%`,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 15,
    },
  }),
};

/**
 * Animation de typing (machine à écrire)
 */
export const typingContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.03,
    },
  },
};

export const typingCharacterVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
  },
};

/**
 * Service de transition de page
 */
export class PageTransitionService {
  private static currentTransition: TransitionType = 'slide-up';

  /**
   * Définir le type de transition pour la prochaine navigation
   */
  static setTransition(type: TransitionType): void {
    this.currentTransition = type;
  }

  /**
   * Obtenir le type de transition actuel
   */
  static getTransition(): TransitionType {
    return this.currentTransition;
  }

  /**
   * Réinitialiser au type par défaut
   */
  static resetTransition(): void {
    this.currentTransition = 'slide-up';
  }

  /**
   * Déterminer la transition basée sur la direction de navigation
   */
  static getTransitionForNavigation(
    fromPath: string,
    toPath: string,
    navOrder: string[]
  ): TransitionType {
    const fromIndex = navOrder.indexOf(fromPath);
    const toIndex = navOrder.indexOf(toPath);

    if (fromIndex === -1 || toIndex === -1) {
      return 'fade';
    }

    return toIndex > fromIndex ? 'slide-left' : 'slide-right';
  }
}

export default PageTransitionService;

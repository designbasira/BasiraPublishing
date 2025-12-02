/**
 * Animation Services - Index
 *
 * UX-001: Animations de transition entre les pages
 *
 * Export centralisé des services d'animation
 */

export {
  PageTransitionService,
  getPageTransition,
  getAnimationPreferences,
  saveAnimationPreferences,
  // Variantes
  pageVariants,
  listContainerVariants,
  listItemVariants,
  cardVariants,
  buttonVariants,
  modalBackdropVariants,
  modalContentVariants,
  toastVariants,
  tooltipVariants,
  accordionVariants,
  dropdownVariants,
  dropdownItemVariants,
  skeletonVariants,
  progressVariants,
  typingContainerVariants,
  typingCharacterVariants,
  // Easing
  EASING,
} from './PageTransitionService';

export type {
  TransitionType,
  TransitionConfig,
  AnimationPreferences,
} from './PageTransitionService';

/**
 * AnimatedPage - Wrapper pour les transitions de page
 *
 * UX-001: Animations de transition entre les pages
 *
 * Ce composant enveloppe les pages pour appliquer des animations
 * d'entrée et de sortie configurables.
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLocation } from 'react-router-dom';
import {
  TransitionType,
  getPageTransition,
  getAnimationPreferences,
} from '../../services/animations/PageTransitionService';

interface AnimatedPageProps {
  children: React.ReactNode;
  className?: string;
  transitionType?: TransitionType;
  duration?: number;
  delay?: number;
}

export const AnimatedPage: React.FC<AnimatedPageProps> = ({
  children,
  className = '',
  transitionType = 'slide-up',
  duration,
  delay,
}) => {
  const location = useLocation();
  const { variants, transition } = getPageTransition(transitionType, { duration, delay });

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        variants={variants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={transition}
        className={`w-full h-full ${className}`}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

/**
 * AnimatedSection - Animation pour les sections de page
 */
interface AnimatedSectionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
}

export const AnimatedSection: React.FC<AnimatedSectionProps> = ({
  children,
  className = '',
  delay = 0,
  direction = 'up',
}) => {
  const prefs = getAnimationPreferences();

  if (!prefs.enabled || prefs.reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const directionOffset = {
    up: { y: 30, x: 0 },
    down: { y: -30, x: 0 },
    left: { y: 0, x: 30 },
    right: { y: 0, x: -30 },
  };

  return (
    <motion.div
      initial={{ opacity: 0, ...directionOffset[direction] }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      transition={{
        duration: 0.5,
        delay,
        ease: [0.4, 0, 0.2, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * FadeIn - Simple animation de fondu
 */
interface FadeInProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
}

export const FadeIn: React.FC<FadeInProps> = ({
  children,
  className = '',
  delay = 0,
  duration = 0.4,
}) => {
  const prefs = getAnimationPreferences();

  if (!prefs.enabled || prefs.reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * ScaleIn - Animation de mise à l'échelle
 */
interface ScaleInProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export const ScaleIn: React.FC<ScaleInProps> = ({
  children,
  className = '',
  delay = 0,
}) => {
  const prefs = getAnimationPreferences();

  if (!prefs.enabled || prefs.reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration: 0.4,
        delay,
        type: 'spring',
        stiffness: 260,
        damping: 20,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * StaggerContainer - Container pour animations en cascade
 */
interface StaggerContainerProps {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}

export const StaggerContainer: React.FC<StaggerContainerProps> = ({
  children,
  className = '',
  staggerDelay = 0.08,
}) => {
  const prefs = getAnimationPreferences();

  if (!prefs.enabled || prefs.reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      exit="exit"
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: staggerDelay,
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
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * StaggerItem - Élément enfant du StaggerContainer
 */
interface StaggerItemProps {
  children: React.ReactNode;
  className?: string;
}

export const StaggerItem: React.FC<StaggerItemProps> = ({
  children,
  className = '',
}) => {
  const prefs = getAnimationPreferences();

  if (!prefs.enabled || prefs.reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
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
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * SlideIn - Animation de glissement
 */
interface SlideInProps {
  children: React.ReactNode;
  className?: string;
  direction?: 'left' | 'right' | 'up' | 'down';
  delay?: number;
  duration?: number;
}

export const SlideIn: React.FC<SlideInProps> = ({
  children,
  className = '',
  direction = 'left',
  delay = 0,
  duration = 0.5,
}) => {
  const prefs = getAnimationPreferences();

  if (!prefs.enabled || prefs.reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const offset = {
    left: { x: -50, y: 0 },
    right: { x: 50, y: 0 },
    up: { x: 0, y: -50 },
    down: { x: 0, y: 50 },
  };

  return (
    <motion.div
      initial={{ opacity: 0, ...offset[direction] }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{
        duration,
        delay,
        ease: [0.4, 0, 0.2, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * Pulse - Animation de pulsation pour attirer l'attention
 */
interface PulseProps {
  children: React.ReactNode;
  className?: string;
  intensity?: 'subtle' | 'normal' | 'strong';
}

export const Pulse: React.FC<PulseProps> = ({
  children,
  className = '',
  intensity = 'normal',
}) => {
  const prefs = getAnimationPreferences();

  if (!prefs.enabled || prefs.reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const scales = {
    subtle: [1, 1.02, 1],
    normal: [1, 1.05, 1],
    strong: [1, 1.1, 1],
  };

  return (
    <motion.div
      animate={{
        scale: scales[intensity],
      }}
      transition={{
        duration: 2,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * Bounce - Animation de rebond
 */
interface BounceProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export const Bounce: React.FC<BounceProps> = ({
  children,
  className = '',
  delay = 0,
}) => {
  const prefs = getAnimationPreferences();

  if (!prefs.enabled || prefs.reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 10,
        delay,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * RotateIn - Animation de rotation à l'entrée
 */
interface RotateInProps {
  children: React.ReactNode;
  className?: string;
  degrees?: number;
  delay?: number;
}

export const RotateIn: React.FC<RotateInProps> = ({
  children,
  className = '',
  degrees = 180,
  delay = 0,
}) => {
  const prefs = getAnimationPreferences();

  if (!prefs.enabled || prefs.reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, rotate: degrees, scale: 0.8 }}
      animate={{ opacity: 1, rotate: 0, scale: 1 }}
      transition={{
        type: 'spring',
        stiffness: 200,
        damping: 15,
        delay,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export default AnimatedPage;

/**
 * OnboardingProvider - Contexte React pour l'onboarding
 *
 * UX-003: Tutoriels interactifs (onboarding)
 *
 * Ce composant fournit:
 * - Contexte global pour l'onboarding
 * - Déclenchement automatique des tours
 * - API pour contrôler les tours
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { OnboardingTour } from './OnboardingTour';
import {
  onboardingService,
  OnboardingProgress,
  OnboardingTour as TourType,
} from '../../services/onboarding/OnboardingService';

interface OnboardingContextType {
  // État
  isActive: boolean;
  currentTourId: string | null;
  progress: OnboardingProgress;

  // Actions
  startTour: (tourId: string) => void;
  skipCurrentTour: () => void;
  resetProgress: () => void;
  resetTour: (tourId: string) => void;

  // Queries
  isTourCompleted: (tourId: string) => boolean;
  getAllTours: () => TourType[];
  getStats: () => { total: number; completed: number; skipped: number; percentage: number };
}

const OnboardingContext = createContext<OnboardingContextType | null>(null);

interface OnboardingProviderProps {
  children: React.ReactNode;
  autoTrigger?: boolean;
}

export const OnboardingProvider: React.FC<OnboardingProviderProps> = ({
  children,
  autoTrigger = true,
}) => {
  const location = useLocation();
  const [isActive, setIsActive] = useState(false);
  const [currentTourId, setCurrentTourId] = useState<string | null>(null);
  const [progress, setProgress] = useState<OnboardingProgress>(onboardingService.getProgress());

  // Vérifier si un tour doit être déclenché pour la page actuelle
  useEffect(() => {
    if (!autoTrigger || isActive) return;

    // Petit délai pour laisser la page se charger
    const timeout = setTimeout(() => {
      const tour = onboardingService.getTourForPage(location.pathname);
      if (tour) {
        setCurrentTourId(tour.id);
        setIsActive(true);
      }
    }, 500);

    return () => clearTimeout(timeout);
  }, [location.pathname, autoTrigger, isActive]);

  // Démarrer un tour manuellement
  const startTour = useCallback((tourId: string) => {
    const tour = onboardingService.getTour(tourId);
    if (tour) {
      setCurrentTourId(tourId);
      setIsActive(true);
    }
  }, []);

  // Sauter le tour en cours
  const skipCurrentTour = useCallback(() => {
    if (currentTourId) {
      onboardingService.skipTour(currentTourId);
    }
    setIsActive(false);
    setCurrentTourId(null);
    setProgress(onboardingService.getProgress());
  }, [currentTourId]);

  // Réinitialiser toute la progression
  const resetProgress = useCallback(() => {
    onboardingService.resetProgress();
    setProgress(onboardingService.getProgress());
  }, []);

  // Réinitialiser un tour spécifique
  const resetTour = useCallback((tourId: string) => {
    onboardingService.resetTour(tourId);
    setProgress(onboardingService.getProgress());
  }, []);

  // Vérifier si un tour est complété
  const isTourCompleted = useCallback((tourId: string) => {
    return onboardingService.isTourCompleted(tourId);
  }, []);

  // Obtenir tous les tours
  const getAllTours = useCallback(() => {
    return onboardingService.getAllTours();
  }, []);

  // Obtenir les stats
  const getStats = useCallback(() => {
    return onboardingService.getStats();
  }, []);

  // Gérer la fin d'un tour
  const handleTourComplete = useCallback(() => {
    setIsActive(false);
    setCurrentTourId(null);
    setProgress(onboardingService.getProgress());
  }, []);

  const handleTourSkip = useCallback(() => {
    setIsActive(false);
    setCurrentTourId(null);
    setProgress(onboardingService.getProgress());
  }, []);

  const value: OnboardingContextType = {
    isActive,
    currentTourId,
    progress,
    startTour,
    skipCurrentTour,
    resetProgress,
    resetTour,
    isTourCompleted,
    getAllTours,
    getStats,
  };

  return (
    <OnboardingContext.Provider value={value}>
      {children}
      {isActive && currentTourId && (
        <OnboardingTour
          tourId={currentTourId}
          autoStart={true}
          onComplete={handleTourComplete}
          onSkip={handleTourSkip}
        />
      )}
    </OnboardingContext.Provider>
  );
};

/**
 * Hook pour utiliser le contexte d'onboarding
 */
export const useOnboardingContext = (): OnboardingContextType => {
  const context = useContext(OnboardingContext);

  if (!context) {
    throw new Error('useOnboardingContext must be used within an OnboardingProvider');
  }

  return context;
};

/**
 * Composant pour déclencher un tour sur un élément
 */
interface TourTriggerProps {
  tourId: string;
  children: React.ReactNode;
}

export const TourTrigger: React.FC<TourTriggerProps> = ({ tourId, children }) => {
  const { startTour, isTourCompleted } = useOnboardingContext();

  const handleClick = () => {
    if (!isTourCompleted(tourId)) {
      startTour(tourId);
    }
  };

  return (
    <div onClick={handleClick} style={{ cursor: 'pointer' }}>
      {children}
    </div>
  );
};

/**
 * Composant pour marquer un élément comme cible de tour
 */
interface TourTargetProps {
  id: string;
  children: React.ReactNode;
  className?: string;
}

export const TourTarget: React.FC<TourTargetProps> = ({ id, children, className = '' }) => {
  return (
    <div data-tour={id} className={className}>
      {children}
    </div>
  );
};

export default OnboardingProvider;

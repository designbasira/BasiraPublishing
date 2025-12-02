/**
 * OnboardingTour - Composant de tour guidé interactif
 *
 * UX-003: Tutoriels interactifs (onboarding)
 *
 * Ce composant affiche:
 * - Overlay de highlight sur l'élément cible
 * - Tooltip avec les instructions
 * - Navigation entre les étapes
 * - Progression du tour
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronLeft, ChevronRight, SkipForward } from 'lucide-react';
import {
  onboardingService,
  OnboardingStep,
  OnboardingTour as OnboardingTourType,
} from '../../services/onboarding/OnboardingService';

interface OnboardingTourProps {
  tourId?: string;
  autoStart?: boolean;
  onComplete?: () => void;
  onSkip?: () => void;
}

interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export const OnboardingTour: React.FC<OnboardingTourProps> = ({
  tourId,
  autoStart = false,
  onComplete,
  onSkip,
}) => {
  const [isActive, setIsActive] = useState(false);
  const [currentTour, setCurrentTour] = useState<OnboardingTourType | null>(null);
  const [currentStep, setCurrentStep] = useState<OnboardingStep | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<TargetRect | null>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  // Démarrer le tour
  const startTour = useCallback((id: string) => {
    const tour = onboardingService.startTour(id);
    if (tour && tour.steps.length > 0) {
      setCurrentTour(tour);
      setCurrentStep(tour.steps[0]);
      setStepIndex(0);
      setIsActive(true);
    }
  }, []);

  // Démarrage automatique
  useEffect(() => {
    if (autoStart && tourId) {
      startTour(tourId);
    }
  }, [autoStart, tourId, startTour]);

  // Mettre à jour la position de la cible
  const updateTargetRect = useCallback(() => {
    if (!currentStep) {
      setTargetRect(null);
      return;
    }

    if (currentStep.placement === 'center') {
      setTargetRect(null);
      return;
    }

    const target = document.querySelector(currentStep.target);
    if (target) {
      const rect = target.getBoundingClientRect();
      const padding = currentStep.highlightPadding || 4;
      setTargetRect({
        top: rect.top - padding + window.scrollY,
        left: rect.left - padding,
        width: rect.width + padding * 2,
        height: rect.height + padding * 2,
      });

      // Scroll vers l'élément si nécessaire
      if (rect.top < 0 || rect.bottom > window.innerHeight) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } else {
      setTargetRect(null);
    }
  }, [currentStep]);

  // Observer les changements de taille
  useEffect(() => {
    if (!isActive) return;

    updateTargetRect();
    window.addEventListener('resize', updateTargetRect);
    window.addEventListener('scroll', updateTargetRect);

    const observer = new MutationObserver(updateTargetRect);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener('resize', updateTargetRect);
      window.removeEventListener('scroll', updateTargetRect);
      observer.disconnect();
    };
  }, [isActive, updateTargetRect]);

  // Aller à l'étape suivante
  const nextStep = () => {
    if (!currentTour) return;

    if (stepIndex < currentTour.steps.length - 1) {
      const newIndex = stepIndex + 1;
      setStepIndex(newIndex);
      setCurrentStep(currentTour.steps[newIndex]);
      onboardingService.nextStep();
    } else {
      completeTour();
    }
  };

  // Aller à l'étape précédente
  const prevStep = () => {
    if (!currentTour || stepIndex === 0) return;

    const newIndex = stepIndex - 1;
    setStepIndex(newIndex);
    setCurrentStep(currentTour.steps[newIndex]);
    onboardingService.prevStep();
  };

  // Terminer le tour
  const completeTour = () => {
    if (currentTour) {
      onboardingService.completeTour(currentTour.id);
    }
    setIsActive(false);
    setCurrentTour(null);
    setCurrentStep(null);
    onComplete?.();
  };

  // Sauter le tour
  const skipTour = () => {
    if (currentTour) {
      onboardingService.skipTour(currentTour.id);
    }
    setIsActive(false);
    setCurrentTour(null);
    setCurrentStep(null);
    onSkip?.();
  };

  // Calculer la position du tooltip
  const getTooltipStyle = (): React.CSSProperties => {
    if (!targetRect || currentStep?.placement === 'center') {
      return {
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
      };
    }

    const padding = 16;
    const tooltipWidth = 320;

    switch (currentStep?.placement) {
      case 'top':
        return {
          position: 'absolute',
          bottom: `calc(100% - ${targetRect.top}px + ${padding}px)`,
          left: `${targetRect.left + targetRect.width / 2}px`,
          transform: 'translateX(-50%)',
          maxWidth: tooltipWidth,
        };
      case 'bottom':
        return {
          position: 'absolute',
          top: `${targetRect.top + targetRect.height + padding}px`,
          left: `${targetRect.left + targetRect.width / 2}px`,
          transform: 'translateX(-50%)',
          maxWidth: tooltipWidth,
        };
      case 'left':
        return {
          position: 'absolute',
          top: `${targetRect.top + targetRect.height / 2}px`,
          right: `calc(100% - ${targetRect.left}px + ${padding}px)`,
          transform: 'translateY(-50%)',
          maxWidth: tooltipWidth,
        };
      case 'right':
      default:
        return {
          position: 'absolute',
          top: `${targetRect.top + targetRect.height / 2}px`,
          left: `${targetRect.left + targetRect.width + padding}px`,
          transform: 'translateY(-50%)',
          maxWidth: tooltipWidth,
        };
    }
  };

  if (!isActive || !currentStep) {
    return null;
  }

  const overlay = (
    <div className="fixed inset-0 z-[9999] pointer-events-none">
      {/* Overlay sombre avec trou pour l'élément cible */}
      <svg className="absolute inset-0 w-full h-full">
        <defs>
          <mask id="spotlight-mask">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {targetRect && (
              <rect
                x={targetRect.left}
                y={targetRect.top}
                width={targetRect.width}
                height={targetRect.height}
                rx="8"
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(0, 0, 0, 0.7)"
          mask="url(#spotlight-mask)"
          className="pointer-events-auto"
          onClick={(e) => {
            if (!currentStep.disableInteraction) {
              e.stopPropagation();
            }
          }}
        />
      </svg>

      {/* Bordure de highlight */}
      {targetRect && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="absolute border-2 border-blue-500 rounded-lg shadow-lg pointer-events-none"
          style={{
            top: targetRect.top,
            left: targetRect.left,
            width: targetRect.width,
            height: targetRect.height,
            boxShadow: '0 0 0 4px rgba(59, 130, 246, 0.3)',
          }}
        />
      )}

      {/* Tooltip */}
      <motion.div
        ref={tooltipRef}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.2 }}
        style={getTooltipStyle()}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-5 pointer-events-auto z-10"
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white pr-8">
            {currentStep.title}
          </h3>
          <button
            onClick={skipTour}
            className="absolute top-3 right-3 p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
          {currentStep.content}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between">
          {/* Progress */}
          {currentStep.showProgress !== false && currentTour && (
            <div className="flex items-center gap-1.5">
              {currentTour.steps.map((_, index) => (
                <div
                  key={index}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    index === stepIndex
                      ? 'bg-blue-500'
                      : index < stepIndex
                      ? 'bg-blue-300'
                      : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                />
              ))}
              <span className="text-xs text-gray-500 ml-2">
                {stepIndex + 1}/{currentTour.steps.length}
              </span>
            </div>
          )}

          {/* Navigation buttons */}
          <div className="flex items-center gap-2">
            {currentStep.showSkip && (
              <button
                onClick={skipTour}
                className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
              >
                <SkipForward className="w-4 h-4" />
                Passer
              </button>
            )}

            {stepIndex > 0 && (
              <button
                onClick={prevStep}
                className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                {currentStep.prevLabel || 'Précédent'}
              </button>
            )}

            <button
              onClick={nextStep}
              className="flex items-center gap-1 px-4 py-1.5 text-sm bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
            >
              {currentStep.nextLabel ||
                (stepIndex === (currentTour?.steps.length || 1) - 1 ? 'Terminer' : 'Suivant')}
              {stepIndex < (currentTour?.steps.length || 1) - 1 && (
                <ChevronRight className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );

  return createPortal(overlay, document.body);
};

/**
 * Hook pour utiliser le système d'onboarding
 */
export const useOnboarding = () => {
  const [activeTour, setActiveTour] = useState<string | null>(null);

  const startTour = (tourId: string) => {
    setActiveTour(tourId);
  };

  const endTour = () => {
    setActiveTour(null);
  };

  const checkPageTour = (path: string) => {
    const tour = onboardingService.getTourForPage(path);
    if (tour) {
      setActiveTour(tour.id);
    }
  };

  return {
    activeTour,
    startTour,
    endTour,
    checkPageTour,
    isFirstVisit: onboardingService.isFirstVisit(),
    getProgress: () => onboardingService.getProgress(),
    resetProgress: () => onboardingService.resetProgress(),
  };
};

export default OnboardingTour;

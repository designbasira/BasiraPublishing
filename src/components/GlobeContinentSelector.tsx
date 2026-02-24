/**
 * GlobeContinentSelector - Globe 3D interactif avec sélection de continent
 *
 * Utilise la bibliothèque cobe pour afficher un globe WebGL léger (5kB).
 * L'utilisateur clique sur un continent pour voir les plateformes associées.
 */

import React, { useRef, useEffect, useState, useCallback } from 'react';
import createGlobe from 'cobe';
import { CONTINENTS, ContinentId } from '../constants/continentPlatforms';
import { useTheme } from '../contexts/ThemeContext';

interface GlobeContinentSelectorProps {
  onContinentSelect: (continent: ContinentId) => void;
  selectedContinent?: ContinentId;
}

export function GlobeContinentSelector({ onContinentSelect, selectedContinent }: GlobeContinentSelectorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerInteracting = useRef<number | null>(null);
  const pointerInteractionMovement = useRef(0);
  const phiRef = useRef(0);
  const thetaRef = useRef(0);
  const targetPhiRef = useRef(0);
  const targetThetaRef = useRef(0);
  const widthRef = useRef(0);
  const { theme } = useTheme();

  // Auto-rotate toward selected continent
  useEffect(() => {
    if (selectedContinent) {
      const continent = CONTINENTS.find(c => c.id === selectedContinent);
      if (continent) {
        targetPhiRef.current = continent.phi;
        targetThetaRef.current = continent.theta;
      }
    }
  }, [selectedContinent]);

  // Initialize cobe globe
  useEffect(() => {
    let globe: ReturnType<typeof createGlobe> | undefined;

    const onResize = () => {
      if (canvasRef.current) {
        widthRef.current = canvasRef.current.offsetWidth;
      }
    };
    window.addEventListener('resize', onResize);
    onResize();

    if (canvasRef.current) {
      const isDark = theme === 'dark';

      globe = createGlobe(canvasRef.current, {
        devicePixelRatio: 2,
        width: widthRef.current * 2,
        height: widthRef.current * 2,
        phi: 0,
        theta: 0.3,
        dark: isDark ? 1 : 0,
        diffuse: 1.2,
        mapSamples: 16000,
        mapBrightness: isDark ? 1.8 : 6,
        baseColor: isDark ? [0.15, 0.12, 0.08] : [0.92, 0.88, 0.82],
        markerColor: [0.82, 0.61, 0.15], // Gold #D19C05
        glowColor: isDark ? [0.15, 0.12, 0.08] : [0.92, 0.88, 0.82],
        markers: CONTINENTS.map(c => ({
          location: [c.phi * (180 / Math.PI) * 0.5, c.theta * (180 / Math.PI) * 0.5] as [number, number],
          size: 0.06,
        })),
        onRender: (state) => {
          // Auto rotation when not interacting
          if (!pointerInteracting.current) {
            // Smooth interpolation toward target
            const phiDiff = targetPhiRef.current - phiRef.current;
            const thetaDiff = targetThetaRef.current - thetaRef.current;
            phiRef.current += phiDiff * 0.05;
            thetaRef.current += thetaDiff * 0.05;

            // Slow auto-rotation when no target
            if (!selectedContinent) {
              targetPhiRef.current += 0.002;
            }
          }
          state.phi = phiRef.current;
          state.theta = thetaRef.current;
          state.width = widthRef.current * 2;
          state.height = widthRef.current * 2;
        },
      });
    }

    return () => {
      globe?.destroy();
      window.removeEventListener('resize', onResize);
    };
  }, [theme]);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    pointerInteracting.current = e.clientX - pointerInteractionMovement.current;
    if (canvasRef.current) {
      canvasRef.current.style.cursor = 'grabbing';
    }
  }, []);

  const handlePointerUp = useCallback(() => {
    pointerInteracting.current = null;
    if (canvasRef.current) {
      canvasRef.current.style.cursor = 'grab';
    }
  }, []);

  const handlePointerOut = useCallback(() => {
    pointerInteracting.current = null;
    if (canvasRef.current) {
      canvasRef.current.style.cursor = 'grab';
    }
  }, []);

  const handleMouseMove = useCallback((e: React.PointerEvent) => {
    if (pointerInteracting.current !== null) {
      const delta = e.clientX - pointerInteracting.current;
      pointerInteractionMovement.current = delta;
      targetPhiRef.current = phiRef.current + delta / 200;
    }
  }, []);

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Globe Canvas */}
      <div className="relative w-full max-w-[320px] sm:max-w-[400px] aspect-square mx-auto">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerOut={handlePointerOut}
          onPointerMove={handleMouseMove}
          style={{
            width: '100%',
            height: '100%',
            cursor: 'grab',
            contain: 'layout paint size',
          }}
        />
        {/* Subtle glow effect behind globe */}
        <div
          className="absolute inset-0 -z-10 rounded-full blur-3xl opacity-20"
          style={{ backgroundColor: 'var(--accent-primary)' }}
        />
      </div>

      {/* Continent Buttons */}
      <div className="flex flex-wrap justify-center gap-2 max-w-lg">
        {CONTINENTS.map((continent) => {
          const isSelected = selectedContinent === continent.id;
          return (
            <button
              key={continent.id}
              onClick={() => onContinentSelect(continent.id)}
              className={`
                px-3 py-1.5 rounded-full text-sm font-medium
                transition-all duration-300 border
                ${isSelected
                  ? 'shadow-lg scale-105'
                  : 'hover:scale-102 opacity-80 hover:opacity-100'
                }
              `}
              style={{
                backgroundColor: isSelected ? 'var(--accent-primary)' : 'var(--bg-secondary)',
                color: isSelected ? 'var(--bg-primary)' : 'var(--text-primary)',
                borderColor: isSelected ? 'var(--accent-primary)' : 'var(--border-primary)',
                boxShadow: isSelected ? '0 0 20px rgba(209, 156, 5, 0.4)' : 'none',
              }}
            >
              {continent.emoji} {continent.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * AnimatedList - Liste avec animations en cascade
 *
 * UX-001: Animations de transition entre les pages
 *
 * Ce composant fournit des listes animées avec:
 * - Animation d'entrée en cascade (stagger)
 * - Animation de sortie
 * - Réordonnancement animé
 * - Support du drag and drop
 */

import React from 'react';
import { motion, AnimatePresence, Reorder } from 'motion/react';
import {
  listContainerVariants,
  listItemVariants,
  getAnimationPreferences,
} from '../../services/animations/PageTransitionService';

interface AnimatedListProps<T> {
  items: T[];
  keyExtractor: (item: T) => string;
  renderItem: (item: T, index: number) => React.ReactNode;
  className?: string;
  itemClassName?: string;
  staggerDelay?: number;
  onReorder?: (items: T[]) => void;
}

export function AnimatedList<T>({
  items,
  keyExtractor,
  renderItem,
  className = '',
  itemClassName = '',
  staggerDelay = 0.08,
  onReorder,
}: AnimatedListProps<T>): React.ReactElement {
  const prefs = getAnimationPreferences();

  // Version avec réordonnancement
  if (onReorder) {
    return (
      <Reorder.Group
        axis="y"
        values={items}
        onReorder={onReorder}
        className={className}
      >
        <AnimatePresence mode="popLayout">
          {items.map((item, index) => (
            <Reorder.Item
              key={keyExtractor(item)}
              value={item}
              initial={prefs.enabled && !prefs.reducedMotion ? { opacity: 0, y: 20 } : false}
              animate={{ opacity: 1, y: 0 }}
              exit={prefs.enabled && !prefs.reducedMotion ? { opacity: 0, scale: 0.9 } : undefined}
              transition={{
                type: 'spring',
                stiffness: 300,
                damping: 24,
                delay: prefs.enabled && !prefs.reducedMotion ? index * staggerDelay : 0,
              }}
              whileDrag={{
                scale: 1.02,
                boxShadow: '0 10px 40px rgba(0, 0, 0, 0.15)',
                cursor: 'grabbing',
              }}
              className={`${itemClassName} cursor-grab active:cursor-grabbing`}
            >
              {renderItem(item, index)}
            </Reorder.Item>
          ))}
        </AnimatePresence>
      </Reorder.Group>
    );
  }

  // Version standard sans réordonnancement
  if (!prefs.enabled || prefs.reducedMotion) {
    return (
      <div className={className}>
        {items.map((item, index) => (
          <div key={keyExtractor(item)} className={itemClassName}>
            {renderItem(item, index)}
          </div>
        ))}
      </div>
    );
  }

  return (
    <motion.div
      className={className}
      variants={{
        ...listContainerVariants,
        visible: {
          ...listContainerVariants.visible,
          transition: {
            staggerChildren: staggerDelay,
            delayChildren: 0.1,
          },
        },
      }}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      <AnimatePresence mode="popLayout">
        {items.map((item, index) => (
          <motion.div
            key={keyExtractor(item)}
            variants={listItemVariants}
            layout
            className={itemClassName}
          >
            {renderItem(item, index)}
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}

/**
 * AnimatedGrid - Grille avec animations
 */
interface AnimatedGridProps<T> {
  items: T[];
  keyExtractor: (item: T) => string;
  renderItem: (item: T, index: number) => React.ReactNode;
  columns?: number;
  gap?: number;
  className?: string;
  itemClassName?: string;
}

export function AnimatedGrid<T>({
  items,
  keyExtractor,
  renderItem,
  columns = 3,
  gap = 4,
  className = '',
  itemClassName = '',
}: AnimatedGridProps<T>): React.ReactElement {
  const prefs = getAnimationPreferences();

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
    gap: `${gap * 0.25}rem`,
  };

  if (!prefs.enabled || prefs.reducedMotion) {
    return (
      <div style={gridStyle} className={className}>
        {items.map((item, index) => (
          <div key={keyExtractor(item)} className={itemClassName}>
            {renderItem(item, index)}
          </div>
        ))}
      </div>
    );
  }

  return (
    <motion.div
      style={gridStyle}
      className={className}
      initial="hidden"
      animate="visible"
      exit="exit"
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: 0.05,
            delayChildren: 0.1,
          },
        },
        exit: {
          opacity: 0,
          transition: {
            staggerChildren: 0.03,
            staggerDirection: -1,
          },
        },
      }}
    >
      <AnimatePresence mode="popLayout">
        {items.map((item, index) => (
          <motion.div
            key={keyExtractor(item)}
            layout
            variants={{
              hidden: { opacity: 0, scale: 0.8 },
              visible: {
                opacity: 1,
                scale: 1,
                transition: {
                  type: 'spring',
                  stiffness: 300,
                  damping: 24,
                },
              },
              exit: {
                opacity: 0,
                scale: 0.8,
                transition: { duration: 0.2 },
              },
            }}
            className={itemClassName}
          >
            {renderItem(item, index)}
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}

/**
 * AnimatedTable - Tableau avec animations de lignes
 */
interface AnimatedTableRowProps {
  children: React.ReactNode;
  index?: number;
  className?: string;
}

export const AnimatedTableRow: React.FC<AnimatedTableRowProps> = ({
  children,
  index = 0,
  className = '',
}) => {
  const prefs = getAnimationPreferences();

  if (!prefs.enabled || prefs.reducedMotion) {
    return <tr className={className}>{children}</tr>;
  }

  return (
    <motion.tr
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{
        duration: 0.3,
        delay: index * 0.05,
        ease: [0.4, 0, 0.2, 1],
      }}
      className={className}
    >
      {children}
    </motion.tr>
  );
};

/**
 * AnimatedAccordion - Accordéon animé
 */
interface AnimatedAccordionProps {
  isOpen: boolean;
  children: React.ReactNode;
  className?: string;
}

export const AnimatedAccordion: React.FC<AnimatedAccordionProps> = ({
  isOpen,
  children,
  className = '',
}) => {
  const prefs = getAnimationPreferences();

  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          initial={prefs.enabled && !prefs.reducedMotion ? { height: 0, opacity: 0 } : false}
          animate={{ height: 'auto', opacity: 1 }}
          exit={prefs.enabled && !prefs.reducedMotion ? { height: 0, opacity: 0 } : undefined}
          transition={{
            height: { duration: 0.3, ease: [0.4, 0, 0.2, 1] },
            opacity: { duration: 0.2 },
          }}
          className={`overflow-hidden ${className}`}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/**
 * AnimatedCounter - Compteur animé
 */
interface AnimatedCounterProps {
  value: number;
  className?: string;
  duration?: number;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  className = '',
  duration = 0.5,
}) => {
  const prefs = getAnimationPreferences();

  if (!prefs.enabled || prefs.reducedMotion) {
    return <span className={className}>{value}</span>;
  }

  return (
    <motion.span
      key={value}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration }}
      className={className}
    >
      {value}
    </motion.span>
  );
};

/**
 * AnimatedProgress - Barre de progression animée
 */
interface AnimatedProgressProps {
  value: number;
  max?: number;
  className?: string;
  barClassName?: string;
  showLabel?: boolean;
}

export const AnimatedProgress: React.FC<AnimatedProgressProps> = ({
  value,
  max = 100,
  className = '',
  barClassName = '',
  showLabel = false,
}) => {
  const prefs = getAnimationPreferences();
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className={`relative ${className}`}>
      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <motion.div
          initial={prefs.enabled && !prefs.reducedMotion ? { width: 0 } : false}
          animate={{ width: `${percentage}%` }}
          transition={
            prefs.enabled && !prefs.reducedMotion
              ? {
                  type: 'spring',
                  stiffness: 100,
                  damping: 15,
                }
              : { duration: 0 }
          }
          className={`h-full bg-blue-500 rounded-full ${barClassName}`}
        />
      </div>
      {showLabel && (
        <motion.span
          key={percentage}
          initial={prefs.enabled && !prefs.reducedMotion ? { opacity: 0 } : false}
          animate={{ opacity: 1 }}
          className="absolute right-0 top-3 text-sm text-gray-600 dark:text-gray-400"
        >
          {Math.round(percentage)}%
        </motion.span>
      )}
    </div>
  );
};

/**
 * AnimatedBadge - Badge avec animation d'apparition
 */
interface AnimatedBadgeProps {
  children: React.ReactNode;
  className?: string;
  show?: boolean;
}

export const AnimatedBadge: React.FC<AnimatedBadgeProps> = ({
  children,
  className = '',
  show = true,
}) => {
  const prefs = getAnimationPreferences();

  return (
    <AnimatePresence>
      {show && (
        <motion.span
          initial={
            prefs.enabled && !prefs.reducedMotion
              ? { opacity: 0, scale: 0.5 }
              : false
          }
          animate={{ opacity: 1, scale: 1 }}
          exit={
            prefs.enabled && !prefs.reducedMotion
              ? { opacity: 0, scale: 0.5 }
              : undefined
          }
          transition={{
            type: 'spring',
            stiffness: 500,
            damping: 25,
          }}
          className={className}
        >
          {children}
        </motion.span>
      )}
    </AnimatePresence>
  );
};

/**
 * AnimatedTabs - Onglets avec indicateur animé
 */
interface AnimatedTabsProps {
  tabs: { id: string; label: string }[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  className?: string;
}

export const AnimatedTabs: React.FC<AnimatedTabsProps> = ({
  tabs,
  activeTab,
  onTabChange,
  className = '',
}) => {
  const prefs = getAnimationPreferences();

  return (
    <div className={`relative flex border-b dark:border-gray-700 ${className}`}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`
            relative px-4 py-2 text-sm font-medium transition-colors
            ${
              activeTab === tab.id
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }
          `}
        >
          {tab.label}
          {activeTab === tab.id && (
            <motion.div
              layoutId="activeTab"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400"
              transition={
                prefs.enabled && !prefs.reducedMotion
                  ? {
                      type: 'spring',
                      stiffness: 500,
                      damping: 30,
                    }
                  : { duration: 0 }
              }
            />
          )}
        </button>
      ))}
    </div>
  );
};

export default AnimatedList;

/**
 * LazySection - Lazy loads components when they become visible in viewport
 * Uses Intersection Observer for efficient scroll-based loading
 */

import { useEffect, useRef, useState, Suspense, lazy, ComponentType } from 'react';

interface LazySectionProps {
  /** Factory function that returns the dynamic import */
  importFn: () => Promise<{ default: ComponentType<any> }>;
  /** Props to pass to the lazy-loaded component */
  componentProps?: Record<string, unknown>;
  /** Fallback UI while loading */
  fallback?: React.ReactNode;
  /** Root margin for intersection observer (e.g., "100px" to preload 100px before visible) */
  rootMargin?: string;
  /** Minimum height placeholder to prevent layout shift */
  minHeight?: string;
}

const DefaultFallback = ({ minHeight }: { minHeight?: string }) => (
  <div
    className="flex items-center justify-center animate-pulse"
    style={{
      minHeight: minHeight || '200px',
      backgroundColor: 'var(--bg-secondary)',
    }}
  >
    <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin"
         style={{ borderColor: 'var(--accent-primary)', borderTopColor: 'transparent' }} />
  </div>
);

export function LazySection({
  importFn,
  componentProps = {},
  fallback,
  rootMargin = '200px',
  minHeight = '200px'
}: LazySectionProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [Component, setComponent] = useState<ComponentType<any> | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, [rootMargin]);

  // Load component when visible
  useEffect(() => {
    if (isVisible && !Component) {
      const LazyComponent = lazy(importFn);
      setComponent(() => LazyComponent);
    }
  }, [isVisible, importFn, Component]);

  if (!isVisible) {
    return (
      <div ref={ref} style={{ minHeight }}>
        {fallback || <DefaultFallback minHeight={minHeight} />}
      </div>
    );
  }

  if (!Component) {
    return fallback || <DefaultFallback minHeight={minHeight} />;
  }

  return (
    <div ref={ref}>
      <Suspense fallback={fallback || <DefaultFallback minHeight={minHeight} />}>
        <Component {...componentProps} />
      </Suspense>
    </div>
  );
}

export default LazySection;

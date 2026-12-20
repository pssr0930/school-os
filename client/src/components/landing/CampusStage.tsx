import React, { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { CampusPosterFallback } from './CampusPosterFallback';
import type { AnchorScreenMap, CampusZone } from '../../scene/chapters';

const LazyCampusSceneCanvas = lazy(() => import('./CampusSceneCanvas'));

interface ErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface CampusStageProps {
  progressRef: React.MutableRefObject<number>;
  activeChapterIdx: number;
  inStage: boolean;
  zonesLit?: boolean;
  accountantBridge?: boolean;
  principalExpanded?: boolean;
  anchorScreenRef?: React.MutableRefObject<AnchorScreenMap>;
  focusZone?: CampusZone | null;
  roleLabel?: string;
  className?: string;
}

export const CampusStage: React.FC<CampusStageProps> = ({
  progressRef,
  activeChapterIdx,
  inStage,
  zonesLit = false,
  accountantBridge = false,
  principalExpanded = false,
  anchorScreenRef,
  focusZone = null,
  roleLabel = 'THE PROBLEM',
  className = 'fixed inset-0 z-0 pointer-events-none'
}) => {
  const [useFallback, setUseFallback] = useState(false);
  const [canMountCanvas, setCanMountCanvas] = useState(false);
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const saveData =
      typeof navigator !== 'undefined' &&
      Boolean((navigator as any).connection?.saveData);

    if (reducedMotion || saveData) {
      setUseFallback(true);
      return;
    }

    if (canMountCanvas || typeof window === 'undefined') return;

    const activateCanvas = () => {
      setCanMountCanvas(true);
      cleanup();
    };

    let observer: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window && hostRef.current) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            activateCanvas();
          }
        },
        { rootMargin: '250px 0px' }
      );
      observer.observe(hostRef.current);
    }

    const cleanup = () => {
      observer?.disconnect();
      window.removeEventListener('scroll', activateCanvas);
      window.removeEventListener('pointerdown', activateCanvas);
      window.removeEventListener('keydown', activateCanvas);
    };

    window.addEventListener('scroll', activateCanvas, { passive: true, once: true });
    window.addEventListener('pointerdown', activateCanvas, { passive: true, once: true });
    window.addEventListener('keydown', activateCanvas, { passive: true, once: true });

    return cleanup;
  }, [canMountCanvas]);

  const fallback = <CampusPosterFallback roleLabel={roleLabel} className="w-full h-full" />;

  return (
    <div ref={hostRef} className={className} aria-hidden="true">
      {useFallback || !canMountCanvas ? (
        fallback
      ) : (
        <SceneErrorBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <LazyCampusSceneCanvas
              progressRef={progressRef}
              activeChapterIdx={activeChapterIdx}
              inStage={inStage}
              zonesLit={zonesLit}
              accountantBridge={accountantBridge}
              principalExpanded={principalExpanded}
              anchorScreenRef={anchorScreenRef}
              focusZone={focusZone}
              className="w-full h-full"
            />
          </Suspense>
        </SceneErrorBoundary>
      )}
    </div>
  );
};

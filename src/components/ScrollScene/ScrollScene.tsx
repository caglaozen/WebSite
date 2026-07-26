import { useGSAP } from '@gsap/react';
import { ReactNode, useEffect, useRef } from 'react';

import { createSceneTimeline, OverlayTimelineEntry } from '../../animation/sceneTimeline';
import { useFrameSequence } from '../../hooks/useFrameSequence';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { SceneConfig } from '../../model/SceneConfig';
import { FrameCanvas, FrameCanvasHandle } from '../FrameCanvas/FrameCanvas';
import { SpecOverlay } from '../SpecOverlay/SpecOverlay';

import styles from './ScrollScene.module.css';

export interface ScrollSceneProps {
  config: SceneConfig;
  /** Extra content (headings, CTAs) rendered above the canvas inside the pinned viewport. */
  children?: ReactNode;
  /** Observer for frame preload progress (0..1), e.g. to drive a loading screen. */
  onLoadProgress?: (progress: number) => void;
}

/**
 * Deep module for one scroll-scrubbed scene: preloads the frame sequence, pins a
 * full-viewport canvas for the scene's scroll length, and drives frames + overlays
 * from scroll position. Callers only supply a SceneConfig — no GSAP leaks out.
 *
 * With prefers-reduced-motion the scene degrades to a static poster frame with
 * overlays permanently visible.
 */
export function ScrollScene({ config, children, onLoadProgress }: ScrollSceneProps): JSX.Element {
  const sectionRef = useRef<HTMLElement>(null);
  const pinnedRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<FrameCanvasHandle>(null);
  const overlayElementsRef = useRef(new Map<string, HTMLElement>());
  const prefersReducedMotion = usePrefersReducedMotion();
  const { store, isFirstFrameReady, isReady, progress } = useFrameSequence(config);

  useEffect(() => {
    onLoadProgress?.(progress);
  }, [progress, onLoadProgress]);

  const setOverlayElement = (overlayId: string) => (element: HTMLDivElement | null) => {
    if (element === null) {
      overlayElementsRef.current.delete(overlayId);
    } else {
      overlayElementsRef.current.set(overlayId, element);
    }
  };

  useEffect(() => {
    if (isFirstFrameReady) {
      const initialFrame = prefersReducedMotion ? config.posterFrameIndex : 0;

      canvasRef.current?.drawFrame(initialFrame);
    }
  }, [isFirstFrameReady, prefersReducedMotion, config.posterFrameIndex]);

  useGSAP(
    () => {
      const sectionElement = sectionRef.current;
      const pinnedElement = pinnedRef.current;
      const isScrubbable = isReady && !prefersReducedMotion;

      if (!isScrubbable || sectionElement === null || pinnedElement === null) {
        return;
      }
      const overlays: OverlayTimelineEntry[] = config.overlays.flatMap((spec) => {
        const element = overlayElementsRef.current.get(spec.id);

        return element === undefined ? [] : [{ spec, element }];
      });

      createSceneTimeline({
        triggerElement: sectionElement,
        pinnedElement,
        frameCount: config.frameCount,
        onFrameChange: (frameIndex) => canvasRef.current?.drawFrame(frameIndex),
        overlays,
      });
    },
    { scope: sectionRef, dependencies: [isReady, prefersReducedMotion, config], revertOnUpdate: true },
  );

  const sectionHeight = prefersReducedMotion ? '100vh' : `${config.scrollLengthVh}vh`;

  return (
    <section ref={sectionRef} className={styles.section} style={{ height: sectionHeight }}>
      <div ref={pinnedRef} className={styles.pinned}>
        <FrameCanvas ref={canvasRef} store={store} />
        {config.overlays.map((spec) => (
          <SpecOverlay key={spec.id} ref={setOverlayElement(spec.id)} spec={spec} isStatic={prefersReducedMotion} />
        ))}
        {children}
      </div>
    </section>
  );
}

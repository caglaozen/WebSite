import { useEffect, useRef, useState } from 'react';

import { domImageLoader, FrameStore, preloadFrames } from '../core/frameLoader';
import { frameUrl, SceneConfig } from '../model/SceneConfig';

export interface FrameSequence {
  /** Access to loaded frames; frames still in flight return undefined. */
  store: FrameStore;
  /** True once the first (poster-capable) frame is drawable. */
  isFirstFrameReady: boolean;
  /** True once every frame is loaded and the scene may become scrubbable. */
  isReady: boolean;
  /** Fraction of frames loaded so far (0..1). */
  progress: number;
}

const EMPTY_STORE: FrameStore = { frameCount: 0, getFrame: () => undefined };

/**
 * Preloads a scene's frame sequence (first frame prioritized) and reports readiness.
 *
 * :param scene: Scene whose frames to load.
 * :return: Frame store plus readiness flags.
 */
export function useFrameSequence(scene: SceneConfig): FrameSequence {
  const [isFirstFrameReady, setIsFirstFrameReady] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const storeRef = useRef<FrameStore>(EMPTY_STORE);

  useEffect(() => {
    let isActive = true;
    const urls = Array.from({ length: scene.frameCount }, (_, frameIndex) => frameUrl(scene, frameIndex));
    const { store, whenFirstFrameReady, whenAllFramesReady } = preloadFrames(urls, {
      loadImage: domImageLoader,
      onProgress: (loadedCount, frameCount) => {
        if (isActive) {
          setProgress(frameCount === 0 ? 1 : loadedCount / frameCount);
        }
      },
    });

    storeRef.current = store;

    whenFirstFrameReady
      .then(() => {
        if (isActive) {
          setIsFirstFrameReady(true);
        }
      })
      .catch(() => undefined);
    whenAllFramesReady
      .then(() => {
        if (isActive) {
          setIsReady(true);
        }
      })
      .catch(() => undefined);

    return () => {
      isActive = false;
      storeRef.current = EMPTY_STORE;
      setIsFirstFrameReady(false);
      setIsReady(false);
      setProgress(0);
    };
  }, [scene]);

  return { store: storeRef.current, isFirstFrameReady, isReady, progress };
}

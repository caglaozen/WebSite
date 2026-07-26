import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

import { computeCoverFitRect } from '../../core/coverFit';
import { FrameStore } from '../../core/frameLoader';

import styles from './FrameCanvas.module.css';

export interface FrameCanvasHandle {
  /** Draws the given frame (0-based) cover-fitted onto the canvas. */
  drawFrame: (frameIndex: number) => void;
}

export interface FrameCanvasProps {
  store: FrameStore;
}

/**
 * A full-bleed canvas that renders single frames of a sequence. Owns DPR scaling and
 * resize handling; redraws the last frame after a resize so scrubbing never blanks.
 */
export const FrameCanvas = forwardRef<FrameCanvasHandle, FrameCanvasProps>(function FrameCanvas({ store }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastFrameIndexRef = useRef(0);
  const storeRef = useRef(store);

  storeRef.current = store;

  const drawFrame = (frameIndex: number): void => {
    const canvas = canvasRef.current;
    const image = storeRef.current.getFrame(frameIndex);

    if (canvas === null || image === undefined) {
      return;
    }
    const context = canvas.getContext('2d');

    if (context === null) {
      return;
    }
    lastFrameIndexRef.current = frameIndex;
    const { dx, dy, dw, dh } = computeCoverFitRect(
      image.naturalWidth,
      image.naturalHeight,
      canvas.width,
      canvas.height,
    );

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, dx, dy, dw, dh);
  };

  useImperativeHandle(ref, () => ({ drawFrame }));

  useEffect(() => {
    const canvas = canvasRef.current;

    if (canvas === null) {
      return;
    }
    const resizeToDisplaySize = (): void => {
      const devicePixelRatio = window.devicePixelRatio || 1;

      canvas.width = Math.round(canvas.clientWidth * devicePixelRatio);
      canvas.height = Math.round(canvas.clientHeight * devicePixelRatio);
      drawFrame(lastFrameIndexRef.current);
    };
    const observer = new ResizeObserver(resizeToDisplaySize);

    resizeToDisplaySize();
    observer.observe(canvas);

    return () => observer.disconnect();
    // drawFrame reads everything through refs, so mount-only wiring is safe.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />;
});
